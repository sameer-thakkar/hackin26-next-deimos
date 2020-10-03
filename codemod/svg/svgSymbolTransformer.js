/**
 * Usage:
 * 1. Check svgrConfig.js to convert .svg to react components
 * 2. yarn jscodeshift src/assets/svg --extensions=js,jsx,ts,tsx --parser=tsx --transform codemod/svg/svgSymbolTransformer.js
 *
 * This transformer exports all child symbols to react function components
 */

const getCamelCase = str => {
	return (str.slice(0, 1).toLowerCase() + str.slice(1))
		.replace(/([-_ ]){1,}/g, ' ')
		.split(/[-_ ]/)
		.reduce((cur, acc) => {
			return cur + acc[0].toUpperCase() + acc.substring(1);
		});
};

const getCamelCaseId = str => `${getCamelCase(str)}Svg`;

export default function transformer(file, api) {
	const j = api.jscodeshift;
	const root = j(file.source);

	const createArrowFunction = (exportFunctionName, jsxBody) => {
		if (exportFunctionName && jsxBody) {
			const pascalCaseExportName =
				exportFunctionName[0].toUpperCase() +
				exportFunctionName.slice(1);
			return j.exportNamedDeclaration(
				j.variableDeclaration('const', [
					j.variableDeclarator(
						j.identifier(pascalCaseExportName),
						j.arrowFunctionExpression(
							[j.identifier('props')],
							j.blockStatement([j.returnStatement(jsxBody)]),
						),
					),
				]),
			);
		} else {
			// eslint-disable-next-line no-console
			console.log('Did not recieve createArrowFunction args');
		}
	};

	root.find(j.JSXElement)
		.filter(path => {
			// Filter is the jsx element's parent's parent is body
			const isParentBody = path.parent.name === 'body';
			const elementName = path.value.openingElement.name.name;
			return (
				isParentBody &&
				(elementName === 'svg' || elementName === 'symbol')
			);
		})
		.forEach(path => {
			// 1. Convert symbols to svgs
			// 2. Add {...props}
			const isSymbol = path.value.openingElement.name.name === 'symbol';

			j(path).replaceWith(p => {
				const openingElementSymbol = p.value.openingElement;
				const closingElementSymbol = p.value.closingElement;

				if (isSymbol) {
					openingElementSymbol.name.name = 'svg';
					closingElementSymbol.name.name = 'svg';
				}
				const spreadPropsAttribute = j.jsxSpreadAttribute(
					j.identifier('props'),
				);
				let isSpreadAttributeAlreadyAdded = false;
				openingElementSymbol.attributes.forEach(el => {
					if (el.type === 'JSXSpreadAttribute') {
						isSpreadAttributeAlreadyAdded = true;
					}
				});
				if (!isSpreadAttributeAlreadyAdded) {
					openingElementSymbol.attributes.push(spreadPropsAttribute);
				}

				return p.value;
			});

			// 1. Remove svg id attribute
			// 2. Append an exported function with the svg id in camelCase
			const openingElement = path.value.openingElement;
			const attributes = openingElement.attributes;
			let exportFunctionName;
			let idAttributeIndex;
			attributes.forEach((attr, index) => {
				if (attr.type === 'JSXAttribute' && attr.name.name === 'id') {
					exportFunctionName = getCamelCaseId(attr.value.value);
					idAttributeIndex = index;
				}
			});

			j(path).replaceWith(p => {
				const openingElementSvg = p.value.openingElement;
				openingElementSvg.attributes.splice(idAttributeIndex, 1);
				return p.value;
			});

			const ourRoot = createArrowFunction(exportFunctionName, path.value);
			root.get().value.program.body.push(ourRoot);
		})
		.forEach(p => {
			root.find(j.ExportDefaultDeclaration, p => {
				const removeName = p.declaration.name;
				root.find(j.VariableDeclaration, p => {
					return p.declarations[0].id.name === removeName;
				}).remove();
				return true;
			}).remove();
		})
		.remove();

	root.find(j.VariableDeclaration)
		.filter(path => {
			const parentPathName = path.parentPath.name;
			const isStartingWithSvg = path.value.declarations[0].id.name.startsWith(
				'Svg',
			);
			return parentPathName && isStartingWithSvg;
		})
		.forEach(path => {
			const body = path.value.declarations[0].init.body;
			const exportFunctionName = getCamelCaseId(
				path.value.declarations[0].id.name.replace('Svg', ''),
			);
			const ourRoot = createArrowFunction(exportFunctionName, body);
			root.get().value.program.body.push(ourRoot);

			root.find(j.ExportDefaultDeclaration).remove();
		})
		.remove();

	return root.toSource({ quote: 'single', tabWidth: 4, useTabs: true });
}
