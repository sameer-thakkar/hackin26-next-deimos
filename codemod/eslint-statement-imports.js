// usage: yarn jscodeshift src --extensions=js,jsx,ts,tsx --parser=tsx --transform codemod/eslint-statement-imports.js

module.exports = function (file, api) {
	const j = api.jscodeshift;
	const root = j(file.source);

	const styledComponentsImports = root
		.find(j.ImportDeclaration)
		.filter(path => path.node.source.value === 'styled-components');

	if (!styledComponentsImports.length) {
		return root.toSource({ quote: 'single', tabWidth: 4, useTabs: true });
	}

	styledComponentsImports.forEach(path => {
		path.insertBefore(
			'/* eslint-disable-next-line no-restricted-imports */',
		);
	});

	return root.toSource({ quote: 'single', tabWidth: 4, useTabs: true });
};
