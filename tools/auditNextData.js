#!/usr/bin/env node

/* eslint-disable no-console */

const fs = require('fs');
const http = require('http');
const https = require('https');

const MOBILE_UA =
	'Mozilla/5.0 (Linux; Android 11; Pixel 5) AppleWebKit/537.36 ' +
	'(KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36';

const args = process.argv.slice(2);

if (!args.length) {
	console.error('Usage: pnpm audit:next-data <url-or-html-file> [...]');
	process.exit(1);
}

const byteSize = value =>
	Buffer.byteLength(
		JSON.stringify(value ?? {}, (_, item) =>
			typeof item === 'undefined' ? null : item,
		),
	);

const readUrl = url =>
	new Promise((resolve, reject) => {
		const client = url.startsWith('https:') ? https : http;
		const req = client.get(
			url,
			{
				headers: {
					'accept-encoding': 'identity',
					'user-agent': MOBILE_UA,
				},
			},
			res => {
				if (
					res.statusCode >= 300 &&
					res.statusCode < 400 &&
					res.headers.location
				) {
					const redirectUrl = new URL(res.headers.location, url);
					res.resume();
					readUrl(redirectUrl.toString()).then(resolve, reject);
					return;
				}

				if (res.statusCode < 200 || res.statusCode >= 300) {
					reject(
						new Error(
							`${url} returned HTTP ${
								res.statusCode || 'unknown'
							}`,
						),
					);
					res.resume();
					return;
				}

				const chunks = [];
				res.on('data', chunk => chunks.push(chunk));
				res.on('end', () =>
					resolve(Buffer.concat(chunks).toString('utf8')),
				);
			},
		);

		req.on('error', reject);
		req.setTimeout(30000, () => {
			req.destroy(new Error(`${url} timed out`));
		});
	});

const readInput = input =>
	/^https?:\/\//.test(input)
		? readUrl(input)
		: Promise.resolve(fs.readFileSync(input, 'utf8'));

const getNextData = html => {
	const match = html.match(
		/<script id="__NEXT_DATA__" type="application\/json">(.*?)<\/script>/s,
	);
	if (!match) return null;
	return {
		raw: match[1],
		json: JSON.parse(match[1]),
	};
};

const printTopEntries = (label, value, limit = 12) => {
	const entries =
		value && typeof value === 'object' && !Array.isArray(value)
			? Object.entries(value)
			: [];

	if (!entries.length) return;

	console.log(`${label}:`);
	entries
		.map(([key, entryValue]) => [key, byteSize(entryValue)])
		.sort((a, b) => b[1] - a[1])
		.slice(0, limit)
		.forEach(([key, size]) => {
			console.log(`  ${key}: ${size.toLocaleString()} B`);
		});
};

const audit = async input => {
	const html = await readInput(input);
	const nextData = getNextData(html);

	console.log(`\n=== ${input} ===`);
	console.log(`HTML: ${Buffer.byteLength(html).toLocaleString()} B`);

	if (!nextData) {
		console.log('__NEXT_DATA__: not found');
		return;
	}

	const { raw, json } = nextData;
	const props = json.props ?? {};
	const initialProps = props.initialProps ?? {};
	const pageProps = initialProps.pageProps ?? {};
	const reduxState = props.initialState ?? {};
	const zStore = initialProps.zStore ?? pageProps.zStore ?? {};

	console.log(`__NEXT_DATA__: ${Buffer.byteLength(raw).toLocaleString()} B`);
	console.log(
		`Redux initialState: ${byteSize(reduxState).toLocaleString()} B`,
	);
	console.log(`initialProps: ${byteSize(initialProps).toLocaleString()} B`);
	console.log(`pageProps: ${byteSize(pageProps).toLocaleString()} B`);
	console.log(`zStore: ${byteSize(zStore).toLocaleString()} B`);

	printTopEntries('Top initialProps', initialProps);
	printTopEntries('Top pageProps', pageProps);
	printTopEntries('Top Redux slices', reduxState);
	printTopEntries('Top zStore slices', zStore);
};

(async () => {
	for (const input of args) {
		try {
			await audit(input);
		} catch (error) {
			console.error(`\n=== ${input} ===`);
			console.error(error.message);
			process.exitCode = 1;
		}
	}
})();
