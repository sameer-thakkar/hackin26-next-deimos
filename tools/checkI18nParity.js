#!/usr/bin/env node

/* eslint-disable no-console */

/**
 * Verifies that every locale JSON under src/i18n/messages/ contains every leaf
 * key path present in en.json. Exits non-zero when any locale is missing paths.
 *
 * Replaces the Jest-based parity test so the check can run as a fast,
 * standalone step in CI without spinning up the test runner.
 *
 * Usage: pnpm i18n:check-parity
 */

const fs = require('fs');
const path = require('path');

const MESSAGES_DIR = path.join(__dirname, '..', 'src', 'i18n', 'messages');
const SOURCE_LOCALE = 'en';

const isPlainObject = value =>
	value !== null && typeof value === 'object' && !Array.isArray(value);

const collectLeafPaths = (value, prefix = '') => {
	if (!isPlainObject(value)) {
		return prefix ? [prefix] : [];
	}
	const paths = [];
	for (const key of Object.keys(value).sort()) {
		const next = prefix ? `${prefix}.${key}` : key;
		const child = value[key];
		if (isPlainObject(child)) {
			paths.push(...collectLeafPaths(child, next));
		} else {
			paths.push(next);
		}
	}
	return paths;
};

const getByPath = (obj, dottedPath) =>
	dottedPath.split('.').reduce((acc, part) => {
		if (!isPlainObject(acc)) return undefined;
		return acc[part];
	}, obj);

const missingLeafPaths = (sourcePaths, target) =>
	sourcePaths.filter(leafPath => getByPath(target, leafPath) === undefined);

const loadJson = filePath => JSON.parse(fs.readFileSync(filePath, 'utf8'));

const sourcePath = path.join(MESSAGES_DIR, `${SOURCE_LOCALE}.json`);
if (!fs.existsSync(sourcePath)) {
	console.error(`✗ source locale file not found: ${sourcePath}`);
	process.exit(1);
}

const sourceCatalog = loadJson(sourcePath);
const sourcePaths = collectLeafPaths(sourceCatalog);

const localeFiles = fs
	.readdirSync(MESSAGES_DIR)
	.filter(file => file.endsWith('.json') && file !== `${SOURCE_LOCALE}.json`)
	.sort();

const failures = [];

for (const file of localeFiles) {
	const localeCode = file.replace(/\.json$/, '');
	const catalog = loadJson(path.join(MESSAGES_DIR, file));
	const missing = missingLeafPaths(sourcePaths, catalog);
	if (missing.length > 0) {
		failures.push({ localeCode, missing });
	}
}

if (failures.length === 0) {
	console.log(
		`✓ all ${localeFiles.length} locales include every leaf path from ${SOURCE_LOCALE}.json (${sourcePaths.length} paths)`,
	);
	process.exit(0);
}

console.error(
	`✗ ${failures.length}/${localeFiles.length} locale(s) missing keys vs ${SOURCE_LOCALE}.json:\n`,
);
for (const { localeCode, missing } of failures) {
	console.error(`  ${localeCode}.json — ${missing.length} missing path(s):`);
	for (const leafPath of missing) {
		console.error(`    - ${leafPath}`);
	}
	console.error('');
}
process.exit(1);
