/**
 * Usage:
 * yarn jscodeshift pages/ --extensions=js,jsx,ts,tsx --parser=tsx --transform codemod/immutable/removeGetIn.js
 *
 * This transformer removes the getIn method and replace the arguments with bracket notation
 * Covering all the cases:
 * 1. getIn([x, y]) x,y can be string, variable, functionCall
 * 2. getIn([x, y], z) // with default value as z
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
		defaultValueGetInArgument,
	) => {
		const transformedExpressionNode = j.optionalMemberExpression(
			existingMemberExpression,
			constructValuePair(argumentNodes[0]),
			constructComputedValue(argumentNodes[0]),
		);
		const transformedGetInExpression = argumentNodes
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

		if (defaultValueGetInArgument) {
			return j.logicalExpression(
				'||',
				transformedGetInExpression,
				defaultValueGetInArgument,
			);
		}
		return transformedGetInExpression;
	};

	root.find(j.CallExpression, {
		callee: {
			property: {
				name: 'getIn',
			},
		},
	}).forEach(path =>
		j(path).replaceWith(path => {
			const {
				node: {
					arguments: argumentNodePath,
					callee: { object: existingMemberExpression },
					a,
				},
			} = path;
			const { name: memberName } = existingMemberExpression;
			const argumentNodes = argumentNodePath[0].elements;
			const defaultValueGetInArgument =
				argumentNodePath.length === 2 ? argumentNodePath[1] : null;
			return buildDotAndBracketNotationWithOptionalChaining(
				existingMemberExpression,
				argumentNodes,
				defaultValueGetInArgument,
			);
		}),
	);

	return root.toSource({ quote: 'single', tabWidth: 4, useTabs: true });
}
