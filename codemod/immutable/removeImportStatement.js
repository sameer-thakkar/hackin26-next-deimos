/**
 * Usage:
 * yarn jscodeshift src/assets/svg --extensions=js,jsx,ts,tsx --parser=tsx --transform codemod/immutable/removeImportStatement.js
 *
 * This transformer removes the import statement from immutable
 **/

export default function transformer(file, api) {
	const j = api.jscodeshift;
	const root = j(file.source);

	root.find(j.ImportDeclaration, {
		source: {
			value: 'immutable',
		},
	}).forEach(path => j(path).remove());

	return root.toSource({ quote: 'single', tabWidth: 4, useTabs: true });
}
