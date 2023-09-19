const fs = require('fs');
const path = require('path');

const replacements = {
	'www.test-headout.com': `${process.env.DEPLOY_NAMESPACE}.deimos.test-headout.com`,
	'api.test-headout.com': `${process.env.DEPLOY_NAMESPACE}.api.test-headout.com`,
	'calipso.test-headout.internal': `${process.env.DEPLOY_NAMESPACE}.api.test-headout.com`,
};

const targetDirectory = path.join(__dirname, '../../.next/');

function performFindAndReplace(dirPath) {
	const entries = fs.readdirSync(dirPath, { withFileTypes: true });

	entries.forEach(entry => {
		const fullPath = path.join(dirPath, entry.name);

		if (entry.isFile()) {
			if (!fullPath.includes('.js')) return;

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
		} else if (entry.isDirectory()) {
			performFindAndReplace(fullPath); // Recursive call for subdirectories
		}
	});
}

performFindAndReplace(targetDirectory);

// eslint-disable-next-line no-console
console.log('Replacements complete.');
