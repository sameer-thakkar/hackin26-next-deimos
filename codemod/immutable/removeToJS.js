/**
 * Usage:
 * pnpm jscodeshift src/assets/svg --extensions=js,jsx,ts,tsx --parser=tsx --transform codemod/immutable/removeToJS.js
 *
 * This transformer removes the import statement from immutable
 **/

export default function transformer(file, api) {
	const j = api.jscodeshift;
	const root = j(file.source);

	root.find(j.CallExpression, {
		callee: {
			property: {
				name: 'toJS',
			},
		},
	}).forEach(path => j(path).replaceWith(path.node.callee.object));

	return root.toSource({ quote: 'single', tabWidth: 4, useTabs: true });
}
