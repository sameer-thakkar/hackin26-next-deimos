/**
 * Usage:
 * yarn jscodeshift src/assets/svg --extensions=js,jsx,ts,tsx --parser=tsx --transform codemod/immutable/removeFromJS.js
 *
 * This transformer removes fromJS property from codebase
 **/

const objectProps = [
	{name: 'fromJS', defaultType: 'Object'},
	{name: 'Map', defaultType: 'Object'},
	{name: 'List', defaultType: 'Array'},
	{name: 'OrderedMap', defaultType: 'Object'},
]

export default function transformer(file, api) {
	const j = api.jscodeshift;
	const root = j(file.source);

	const replacePropExpressionPath = (path, defaultType) => {
		const {
			node: {
				arguments: argumentNodePath
			},
		} = path;
		let argumentNodePathWithDefaultValue = argumentNodePath
		if(argumentNodePath && argumentNodePath.length === 0){
			switch (defaultType){
				case 'Object':
					argumentNodePathWithDefaultValue = j.objectExpression(
						[]
					);
					break;
				case 'Array':
					argumentNodePathWithDefaultValue = j.arrayExpression(
						[]
					);
					break;
				default:
					argumentNodePathWithDefaultValue = j.objectExpression(
						[]
					);
					break;
			}
		}
		return j(path).replaceWith(argumentNodePathWithDefaultValue);
	}

	objectProps.forEach(propData => {
		const {name: propName, defaultType} = propData;
		root.find(j.CallExpression, {
			callee: {
				name: propName,
			},
		}).forEach(path => replacePropExpressionPath(path, defaultType));
		root.find(j.NewExpression, {
			callee: {
				name: propName,
			},
		}).forEach(path => replacePropExpressionPath(path, defaultType));

	});

	return root.toSource({ quote: 'single', tabWidth: 4, useTabs: true });
}
