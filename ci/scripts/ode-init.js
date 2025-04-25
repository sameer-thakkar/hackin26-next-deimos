const fs = require('fs');
const path = require('path');

function JS_REPLACEMENTS() {
	let endpoint = 'test-headout.com';
	if (process.env['NEXT_PUBLIC_ODE_DOMAIN']) {
		endpoint = process.env['NEXT_PUBLIC_ODE_DOMAIN'];
	}
	return {
		'www.test-headout.com': `${process.env.NEXT_PUBLIC_ODE_NAMESPACE}.deimos.${endpoint}`,
		'api.test-headout.com': `${process.env.NEXT_PUBLIC_ODE_NAMESPACE}.api.${endpoint}`,
		'api-ho.test-headout.com': `${process.env.NEXT_PUBLIC_ODE_NAMESPACE}.api.${endpoint}`,
		'search.test-headout.com': `${process.env.NEXT_PUBLIC_ODE_NAMESPACE}.api.${endpoint}`,
		'headout-calipso.headout-calipso.svc.cluster.local': `calipso.${process.env.NEXT_PUBLIC_ODE_NAMESPACE}.svc.cluster.local`,
		'creators.test-headout.com': `${process.env.NEXT_PUBLIC_ODE_NAMESPACE}.creators.${endpoint}`,
		'"test"': '"ondemand"',
		'"odeadyen"': '"test"',
	};
}

const targetDirectory = path.join(__dirname, '../../.next/');

function performReplaceOnFile(fullPath, replacements) {
	const fileContent = fs.readFileSync(fullPath, 'utf8');
	const modifiedContent = Object.entries(replacements).reduce(
		(content, [findString, replaceString]) => {
			const escapedFindString = findString.replace(/\./g, '\\.');
			return content.replace(
				new RegExp(escapedFindString, 'g'),
				replaceString,
			);
		},
		fileContent,
	);

	fs.writeFileSync(fullPath, modifiedContent, 'utf8');
}

function performFindAndReplace(dirPath) {
	const entries = fs.readdirSync(dirPath, { withFileTypes: true });

	entries.forEach(entry => {
		const fullPath = path.join(dirPath, entry.name);

		if (entry.isFile()) {
			if (!fullPath.includes('.js')) return;
			performReplaceOnFile(fullPath, JS_REPLACEMENTS());
		} else if (entry.isDirectory()) {
			performFindAndReplace(fullPath); // Recursive call for subdirectories
		}
	});
}

performFindAndReplace(targetDirectory);
// Update .env.local File
performReplaceOnFile(path.join(__dirname, '../../.env.local'), {
	...JS_REPLACEMENTS(),
	"'test'": "'ondemand'",
});
// eslint-disable-next-line no-console
console.log('Replacements complete.');
