/**
 * Usage:
 * yarn jscodeshift pages/ --extensions=js,jsx,ts,tsx --parser=tsx --transform codemod/immutable/removeHasIn.js
 *
 * This transformer removes the getIn method and replace the arguments with bracket notation
 * Covering all the cases:
 * 1. hasIn([x, y]) x,y can be string, variable, functionCall
 * 2. hasIn([x, y], z) // with default value as z
 **/

export default function transformer(file, api) {
	const j = api.jscodeshift;
	const root = j(file.source);

	const constructValuePair = argumentNode => {
		const { type: argumentType } = argumentNode;
		switch (argumentType) {
			case 'Identifier': {
				const { name: argumentName } = argumentNode;
				return j.identifier(argumentName);
			}
			case 'StringLiteral': {
				const { value: argumentValue } = argumentNode;
				return argumentValue
					? j.identifier(argumentValue)
					: j.stringLiteral(argumentValue, `'${argumentValue}'`);
			}
			case 'TemplateLiteral': {
				return argumentNode;
			}
			// case 'CallExpression': {
			// 	const {
			// 		callee: { name: callName },
			// 		arguments: functionArguments,
			// 	} = argumentNode;
			// 	return j.callExpression(
			// 		j.identifier(callName),
			// 		functionArguments,
			// 	);
			// }
			default:
				return argumentNode;
		}
	};

	const constructComputedValue = argumentNode => {
		const {
			type: argumentType,
			value: argumentValue,
			name: argumentName,
		} = argumentNode;
		if (typeof argumentValue === 'number') {
			return true;
		}
		return (
			argumentType === 'Identifier' ||
			argumentType === 'CallExpression' ||
			argumentType === 'TemplateLiteral' ||
			argumentType === 'LogicalExpression' ||
			(argumentType === 'StringLiteral' && argumentValue === '') ||
			(argumentType === 'Identifier' && !argumentName)
		);
	};

	const buildDotAndBracketNotationWithOptionalChaining = (
		existingMemberExpression,
		argumentNodes,
	) => {
		const transformedExpressionNode = j.optionalMemberExpression(
			existingMemberExpression,
			constructValuePair(argumentNodes[0]),
			constructComputedValue(argumentNodes[0]),
		);
		return argumentNodes
			.slice(1)
			.reduce(
				(accTransformedExpressionNode, argumentNode) =>
					j.optionalMemberExpression(
						accTransformedExpressionNode,
						constructValuePair(argumentNode),
						constructComputedValue(argumentNode),
					),
				transformedExpressionNode,
			);
	};

	root.find(j.CallExpression, {
		callee: {
			property: {
				name: 'hasIn',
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
			const argumentNodes = argumentNodePath[0].elements;
			return buildDotAndBracketNotationWithOptionalChaining(
				existingMemberExpression,
				argumentNodes,
			);
		}),
	);

	return root.toSource({ quote: 'single', tabWidth: 4, useTabs: true });
}
