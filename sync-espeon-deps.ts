/* eslint-disable no-console */

import { execSync } from 'child_process';
import { satisfies } from 'compare-versions';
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

const packagesToUpgrade: string[] = [];

if (!isEeveeOk) {
	packagesToUpgrade.push(`@headout/eevee@${eevee}`);
}
if (!isOnixOk) {
	packagesToUpgrade.push(`@headout/onix@${onix}`);
}
if (!isPixieOk) {
	packagesToUpgrade.push(`@headout/pixie@${pixie}`);
}
if (!isPandacssDevOk) {
	packagesToUpgrade.push(`@pandacss/dev@${pandacssDev}`);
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
