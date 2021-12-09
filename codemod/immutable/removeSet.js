/**
 * Usage:
 * yarn jscodeshift pages/ --extensions=js,jsx,ts,tsx --parser=tsx --transform codemod/immutable/removeGetIn.js
 *
 * This transformer removes the getIn method and replace the arguments with bracket notation
 *
 * setIn([x, y], x) x,y can be string, variable, functionCall
 *
 **/

export default function transformer(file, api) {
	const j = api.jscodeshift;
	const root = j(file.source);

	const buildObjectExpressionForSet = (
		existingMemberExpression,
		argumentNodes,
		setValueArgument,
	) => {
		const transformedExpressionNode = j.property(
			'init',
			argumentNodes[0],
			setValueArgument,
		);
		return j.objectExpression([
			j.spreadElement(existingMemberExpression),
			transformedExpressionNode,
		]);
	};

	root.find(j.CallExpression, {
		callee: {
			property: {
				name: 'set',
			},
		},
	}).forEach(path =>
		j(path).replaceWith(path => {
			const {
				node: {
					arguments: argumentNodePath,
					callee: { object: existingMemberExpression },
				},
			} = path;
			if (
				existingMemberExpression &&
				existingMemberExpression.callee &&
				(existingMemberExpression.callee.property.name === 'set' ||
					existingMemberExpression.callee.property.name ===
						'mergeIn' ||
					existingMemberExpression.callee.property.name ===
						'mergeDeepIn' ||
					existingMemberExpression.callee.property.name === 'merge')
			) {
				return path.node;
			}
			const argumentNodes = argumentNodePath;
			const setValueArgument =
				argumentNodePath.length === 2 ? argumentNodePath[1] : null;
			return buildObjectExpressionForSet(
				existingMemberExpression,
				argumentNodes,
				setValueArgument,
			);
		}),
	);
	return root.toSource({ quote: 'single', tabWidth: 4, useTabs: true });
}
