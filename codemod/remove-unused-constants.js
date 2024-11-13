/* usage: 
   npm run remove-unused-constants
*/
const fs = require('fs-extra');
const jscodeshift = require('jscodeshift');

function processAST(fileInfo, api, usedConstants, dynamicConstants) {
	const jsTransform = api.jscodeshift;
	const root = jsTransform(fileInfo.source);

	const constantsToIgnore = [
		'TOP_100',
		'ASIA',
		'AFRICA',
		'EUROPE',
		'NORTH_AMERICA',
		'SOUTH_AMERICA',
		'OCEANIA',
		'CP_PICKED_FOR_YOU',
		'CP_SORT_POPULARITY',
		'CP_PRICE_LOW_HIGH',
		'CP_PRICE_HIGH_LOW',
	];

	const isConstantUsed = (obj, path) => {
		if (path.length === 0) return true;
		const [head, ...rest] = path;
		if (!(head in obj)) return false;
		if (obj[head] === null) return true;
		return isConstantUsed(obj[head], rest);
	};

	const cleanProperties = (objectExpression, parentPath = []) => {
		for (let i = objectExpression.properties.length - 1; i >= 0; i--) {
			const property = objectExpression.properties[i];
			if (property.type === 'SpreadElement') {
				continue;
			}
			const constantName = property.key.name || property.key.value;
			const currentPath = [...parentPath, constantName];

			if (
				constantsToIgnore.includes(constantName) ||
				(dynamicConstants.includes(constantName) &&
					parentPath.length === 0)
			) {
				continue;
			}

			if (!isConstantUsed(usedConstants, currentPath)) {
				objectExpression.properties.splice(i, 1);
			} else if (property.value.type === 'ObjectExpression') {
				cleanProperties(property.value, currentPath);
				if (property.value.properties.length === 0) {
					objectExpression.properties.splice(i, 1);
				}
			}
		}
	};

	root.find(jsTransform.ExportNamedDeclaration)
		.find(jsTransform.VariableDeclarator)
		.filter(
			path =>
				path.node.init && path.node.init.type === 'ObjectExpression',
		)
		.forEach(path => cleanProperties(path.node.init));

	return root.toSource({ quote: 'single' });
}

module.exports = function (fileInfo, api) {
	const usedConstantsData = fs.readJsonSync('./codemod/usedConstants.json');
	const { constants: usedConstants, dynamicConstants } = usedConstantsData;
	return processAST(fileInfo, api, usedConstants, dynamicConstants);
};
