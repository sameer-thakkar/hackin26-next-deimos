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

	const constructSpreadOperator = (
		existingMemberExpression,
		argumentNodes,
		length,
	) =>
		argumentNodes
			.slice(0, length)
			.reduce(
				(accTransformedExpressionNode, argumentNode) =>
					j.memberExpression(
						accTransformedExpressionNode,
						argumentNode,
						true,
					),
				existingMemberExpression,
			);

	const buildObjectExpressionForSetIn = (
		existingMemberExpression,
		argumentNodes,
		setValueArgument,
	) => {
		if (argumentNodes.length === 1) {
			const transformedExpressionNode = j.property(
				'init',
				argumentNodes[argumentNodes.length - 1],
				setValueArgument,
			);

			return j.objectExpression([
				j.spreadElement(existingMemberExpression),
				transformedExpressionNode,
			]);
		} else {
			const transformedExpressionNode = j.property(
				'init',
				argumentNodes[argumentNodes.length - 1],
				setValueArgument,
			);
			const getSpreadElementTillLength = length =>
				j.spreadElement(
					constructSpreadOperator(
						existingMemberExpression,
						argumentNodes,
						length,
					),
				);
			const defaultTransformExpression = j.property(
				'init',
				argumentNodes[argumentNodes.length - 2],
				j.objectExpression([
					getSpreadElementTillLength(argumentNodes.length - 1),
					transformedExpressionNode,
				]),
			);
			const chainedObjectProperty = argumentNodes
				.slice(0, argumentNodes.length - 2)
				.reverse()
				.reduce(
					(
						accTransformedExpressionNode,
						argumentNode,
						currentIndex,
					) =>
						j.property(
							'init',
							argumentNode,
							j.objectExpression([
								getSpreadElementTillLength(
									argumentNodes.length - currentIndex - 2,
								),
								accTransformedExpressionNode,
							]),
						),
					defaultTransformExpression,
				);
			return j.objectExpression([
				j.spreadElement(existingMemberExpression),
				chainedObjectProperty,
			]);
		}
	};

	root.find(j.CallExpression, {
		callee: {
			property: {
				name: 'setIn',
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
				(existingMemberExpression.callee.property.name === 'setIn' ||
					existingMemberExpression.callee.property.name ===
						'mergeIn' ||
					existingMemberExpression.callee.property.name ===
						'mergeDeepIn' ||
					existingMemberExpression.callee.property.name === 'merge')
			) {
				return path.node;
			}
			const argumentNodes = argumentNodePath[0].elements;
			const setValueArgument =
				argumentNodePath.length === 2 ? argumentNodePath[1] : null;
			return buildObjectExpressionForSetIn(
				existingMemberExpression,
				argumentNodes,
				setValueArgument,
			);
		}),
	);
	return root.toSource({ quote: 'single', tabWidth: 4, useTabs: true });
}
