/**
 * Usage:
 * pnpm jscodeshift pages/ --extensions=js,jsx,ts,tsx --parser=tsx --transform codemod/immutable/removeGet.js
 *
 * This transformer removes the getIn method and replace the arguments with bracket notation
 * Covering all the cases:
 * 1. get(x) x can be string, variable, functionCall
 * 2. get(x, z) // with default value as z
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
		const transformedGetInExpression = j.optionalMemberExpression(
			existingMemberExpression,
			constructValuePair(argumentNodes[0]),
			constructComputedValue(argumentNodes[0]),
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
				name: 'get',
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
			const { name: memberName } = existingMemberExpression;
			if (memberName === 'cookie' || !argumentNodePath[0])
				return path.node;
			const defaultValueGetInArgument =
				argumentNodePath.length === 2 ? argumentNodePath[1] : null;
			return buildDotAndBracketNotationWithOptionalChaining(
				existingMemberExpression,
				argumentNodePath,
				defaultValueGetInArgument,
			);
		}),
	);

	return root.toSource({ quote: 'single', tabWidth: 4, useTabs: true });
}
