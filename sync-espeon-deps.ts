/* eslint-disable no-console */

import { execSync } from 'child_process';
import { compareVersions, satisfies, validate } from 'compare-versions';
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

/** First x.y.z in a version string (handles prefixes like ^, ~, alpha). */
const firstCoreSemver = (v: string): string | null => {
	const m = v.match(/(\d+\.\d+\.\d+)/);
	return m ? m[1] : null;
};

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
