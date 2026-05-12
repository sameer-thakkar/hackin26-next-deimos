/* eslint-disable no-console */

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

// Types for package.json and espeon package.json
type TDeps = Record<string, string>;
interface IPackageJson {
	dependencies?: TDeps;
	devDependencies?: TDeps;
}
interface IEspeonPackageJson {
	peerDependencies?: TDeps;
}

const firstCoreSemver = (version: string): string | null => {
	const match = version.match(/(\d+)\.(\d+)\.(\d+)/);
	return match ? match[0] : null;
};

const validate = (version: string) => /^\d+\.\d+\.\d+$/.test(version);

const compareVersions = (left: string, right: string) => {
	const leftParts = left.split('.').map(Number);
	const rightParts = right.split('.').map(Number);

	for (let index = 0; index < 3; index += 1) {
		const delta = (leftParts[index] ?? 0) - (rightParts[index] ?? 0);
		if (delta !== 0) return delta > 0 ? 1 : -1;
	}

	return 0;
};

const satisfies = (current: string, range: string) => {
	const currentCore = firstCoreSemver(current);
	const rangeCore = firstCoreSemver(range);

	if (
		!currentCore ||
		!rangeCore ||
		!validate(currentCore) ||
		!validate(rangeCore)
	) {
		return false;
	}

	if (range.startsWith('^')) {
		return (
			currentCore.split('.')[0] === rangeCore.split('.')[0] &&
			compareVersions(currentCore, rangeCore) >= 0
		);
	}

	if (range.startsWith('~')) {
		const [currentMajor, currentMinor] = currentCore.split('.');
		const [rangeMajor, rangeMinor] = rangeCore.split('.');
		return (
			currentMajor === rangeMajor &&
			currentMinor === rangeMinor &&
			compareVersions(currentCore, rangeCore) >= 0
		);
	}

	if (range.startsWith('>=')) {
		return compareVersions(currentCore, rangeCore) >= 0;
	}

	return currentCore === rangeCore;
};

// 0. If already done, exit
if (process.env.SYNC_ESPEON_DEPS_RUNNING === '1') {
	process.exit(0);
}

// 1. Get espeon version from package.json
const pkgJsonPath = path.resolve('package.json');
const pkgJson = JSON.parse(
	fs.readFileSync(pkgJsonPath, 'utf8'),
) as IPackageJson;
const espeonVersion: string | undefined =
	(pkgJson.dependencies && pkgJson.dependencies['@headout/espeon']) ||
	(pkgJson.devDependencies && pkgJson.devDependencies['@headout/espeon']);

if (!espeonVersion) {
	console.error('Could not find @headout/espeon in package.json');
	process.exit(1);
}

console.log(`Detected @headout/espeon version: ${espeonVersion}`);

// 2. Get espeon peer deps from node_modules
const espeonPkgPath = path.join(
	'node_modules',
	'@headout',
	'espeon',
	'package.json',
);
if (!fs.existsSync(espeonPkgPath)) {
	console.error(
		`Could not find ${espeonPkgPath}. Please run pnpm install first.`,
	);
	process.exit(1);
}

const espeonPkg = JSON.parse(
	fs.readFileSync(espeonPkgPath, 'utf8'),
) as IEspeonPackageJson;
const peers: Record<string, string> = espeonPkg.peerDependencies || {};

const eevee = peers['@headout/eevee'];
const onix = peers['@headout/onix'];
const pixie = peers['@headout/pixie'];
const pandacssDev = peers['@pandacss/dev'];

if (!eevee || !onix || !pixie || !pandacssDev) {
	console.error(
		'Could not find all required peer dependencies in espeon package.json',
	);
	process.exit(1);
}

// 3. Check if current package.json already has the correct versions
const currentEevee =
	pkgJson.dependencies && pkgJson.dependencies['@headout/eevee'];
const currentOnix =
	pkgJson.dependencies && pkgJson.dependencies['@headout/onix'];
const currentPixie =
	pkgJson.dependencies && pkgJson.dependencies['@headout/pixie'];
const currentPandacssDev =
	pkgJson.devDependencies && pkgJson.devDependencies['@pandacss/dev'];

const isEeveeOk = currentEevee && eevee && satisfies(currentEevee, eevee);
const isOnixOk = currentOnix && onix && satisfies(currentOnix, onix);
const isPixieOk = currentPixie && pixie && satisfies(currentPixie, pixie);
const isPandacssDevOk =
	currentPandacssDev &&
	pandacssDev &&
	satisfies(currentPandacssDev, pandacssDev);

/** True when the root package pins a *newer* core semver than espeon's peer (never downgrade). */
const wouldDowngrade = (
	current: string | undefined,
	peerPin: string,
): boolean => {
	if (!current) return false;
	const cur = firstCoreSemver(current);
	const peer = firstCoreSemver(peerPin);
	if (!cur || !peer || !validate(cur) || !validate(peer)) return false;
	return compareVersions(cur, peer) > 0;
};

const packagesToUpgrade: string[] = [];

if (!isEeveeOk) {
	if (wouldDowngrade(currentEevee, eevee)) {
		console.log(
			`Keeping @headout/eevee@${currentEevee} (newer than espeon peer ${eevee}).`,
		);
	} else {
		packagesToUpgrade.push(`@headout/eevee@${eevee}`);
	}
}
if (!isOnixOk) {
	if (wouldDowngrade(currentOnix, onix)) {
		console.log(
			`Keeping @headout/onix@${currentOnix} (newer than espeon peer ${onix}).`,
		);
	} else {
		packagesToUpgrade.push(`@headout/onix@${onix}`);
	}
}
if (!isPixieOk) {
	if (wouldDowngrade(currentPixie, pixie)) {
		console.log(
			`Keeping @headout/pixie@${currentPixie} (newer than espeon peer ${pixie}).`,
		);
	} else {
		packagesToUpgrade.push(`@headout/pixie@${pixie}`);
	}
}
if (!isPandacssDevOk) {
	if (wouldDowngrade(currentPandacssDev, pandacssDev)) {
		console.log(
			`Keeping @pandacss/dev@${currentPandacssDev} (newer than espeon peer ${pandacssDev}).`,
		);
	} else {
		packagesToUpgrade.push(`@pandacss/dev@${pandacssDev}`);
	}
}

if (packagesToUpgrade.length === 0) {
	console.log(
		'All peer dependencies are already at the correct versions. Nothing to do.',
	);
	process.exit(0);
}

// 4. Install only if needed
console.log('Installing or upgrading peer deps with pnpm:');
packagesToUpgrade.forEach(pkg => console.log(`  ${pkg}`));

// Separate regular dependencies from dev dependencies
const regularDeps = packagesToUpgrade.filter(
	pkg => !pkg.startsWith('@pandacss/dev'),
);
const devDeps = packagesToUpgrade.filter(pkg =>
	pkg.startsWith('@pandacss/dev'),
);

let installCmd = '';
if (regularDeps.length > 0) {
	installCmd += `SYNC_ESPEON_DEPS_RUNNING=1 pnpm add ${regularDeps.join(
		' ',
	)}`;
}
if (devDeps.length > 0) {
	if (installCmd) installCmd += ' && ';
	installCmd += `SYNC_ESPEON_DEPS_RUNNING=1 pnpm add --save-dev ${devDeps.join(
		' ',
	)}`;
}

try {
	execSync(installCmd, { stdio: 'inherit' });
} catch (err) {
	console.error('Failed to install peer dependencies:', err);
	process.exit(1);
}
