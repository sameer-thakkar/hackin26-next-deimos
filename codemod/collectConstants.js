const fs = require('fs-extra');
const glob = require('glob');
const { exec } = require('child_process');

async function getAllUsedConstants() {
	const CONSTANTS_PATTERN =
		/(\(strings as [a-zA-Z]+\)|strings|EN|DE|ES|FR|ID|IT|JA|KO|NL|PL|PT|ZH_HANS|ZH_HANT)\s*\.\s*([a-zA-Z0-9_]+(?:\s*\.\s*[a-zA-Z0-9_\[\]]+)*)/g;

	const files = await new Promise((resolve, reject) => {
		glob('{pages,src}/**/*.{ts,tsx}', (err, files) => {
			if (err) return reject(err);
			resolve(files);
		});
	});

	const usedConstants = {};
	const dynamicConstants = new Set();

	for (const file of files) {
		if (fs.lstatSync(file).isDirectory()) continue;

		const content = await fs.readFile(file, 'utf-8');
		let match;
		while ((match = CONSTANTS_PATTERN.exec(content)) !== null) {
			const parts = match[2].split('.').map(part => part.trim());
			let current = usedConstants;
			let isDynamic = false;

			for (let i = 0; i < parts.length; i++) {
				const part = parts[i];
				if (part.includes('[')) {
					isDynamic = true;
					break;
				}
				if (i === parts.length - 1) {
					current[part] = null;
				} else {
					current[part] = current[part] || {};
					current = current[part];
				}
			}

			if (isDynamic) {
				dynamicConstants.add(parts[0]);
			}
		}
	}

	await fs.writeJson(
		'./codemod/usedConstants.json',
		{
			constants: usedConstants,
			dynamicConstants: Array.from(dynamicConstants),
		},
		{ spaces: 2 },
	);
}

async function runCommand(command) {
	return new Promise((resolve, reject) => {
		const process = exec(command, (error, stdout, stderr) => {
			if (error) {
				reject(`error: ${error.message}`);
			} else if (stderr) {
				reject(`stderr: ${stderr}`);
			} else {
				resolve(stdout);
			}
		});
	});
}

(async function () {
	// Run the collectConstants function
	await getAllUsedConstants();

	// Run the jscodeshift codemod
	await runCommand(
		'yarn jscodeshift -t codemod/remove-unused-constants.js public/static/labels/*.ts',
	);

	// Delete the files after all tasks are done
	await fs.remove('./codemod/usedConstants.json');
})();
