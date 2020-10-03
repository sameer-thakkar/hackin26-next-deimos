/* eslint-disable no-console */

/**
 * Usage:
 * 1. Check svgSymbolTransformer.js for instructions
 * 2. yarn jscodeshift src/components --extensions=js,jsx --transform codemod/svg/embedSvgTransformer.js
 * 3. yarn jscodeshift src/components --extensions=ts,tsx --parser=tsx --transform codemod/svg/embedSvgTransformer.js
 *
 * This transformer replaces EmbedSvg components with their corresponding svg react elements
 */

const getCamelCase = str => {
	return (str.slice(0, 1).toLowerCase() + str.slice(1))
		.replace(/([-_ ]){1,}/g, ' ')
		.split(/[-_ ]/)
		.reduce((cur, acc) => {
			return cur + acc[0].toUpperCase() + acc.substring(1);
		});
};

const getSvgImportFileName = literalValue => {
	const svgRegex = new RegExp(`/svg\/((.+)\.svg)`, 'g');
	const svgName = svgRegex.exec(literalValue);

	if (svgName.length === 3) {
		// ['/svg/something.svg', 'something.svg', 'something']
		return `Assets/svg/${getCamelCase(svgName[2])}`;
	}
	return null;
};

const getSvgImportName = value => {
	return `${getPascalCaseFromCamelCase(getCamelCase(value))}Svg`;
};

const getPascalCaseFromCamelCase = value => {
	return value[0].toUpperCase() + value.slice(1);
};

export default function transformer(file, api) {
	const j = api.jscodeshift;
	const root = j(file.source);

	const appendImportStatement = (symbolName, fileName) => {
		const lastImportIndex = root.find(j.ImportDeclaration).size() - 1;
		const svgImportName = getSvgImportName(symbolName);
		const svgImportFileName = getSvgImportFileName(fileName);

		let isFileAlreadyImported = false;
		let dontImport = false;

		root.find(j.ImportDeclaration, p => {
			if (p.source.value === svgImportFileName) {
				isFileAlreadyImported = true;
				return true;
			}
			return false;
		}).find(j.ImportSpecifier, p => {
			if (p.local.name === svgImportName) {
				dontImport = true;
			}
		});

		if (!dontImport) {
			if (!isFileAlreadyImported) {
				const importName = j.importDeclaration(
					[
						j.importSpecifier(
							j.identifier(svgImportName),
							j.identifier(svgImportName),
						),
					],
					j.stringLiteral(svgImportFileName),
				);

				root.find(j.ImportDeclaration)
					.at(lastImportIndex)
					.insertAfter(importName);
			} else {
				root.find(j.ImportDeclaration, p => {
					return p.source.value === svgImportFileName;
				}).replaceWith(p => {
					p.value.specifiers.push(
						j.importSpecifier(
							j.identifier(svgImportName),
							j.identifier(svgImportName),
						),
					);
					return p.value;
				});
			}
		}
	};

	const buildEmbedSvgReplacement = (symbolName, props) => {
		return j.jsxElement(
			j.jsxOpeningElement(
				j.jsxIdentifier(getSvgImportName(symbolName)),
				props,
				true,
			),
			null,
			[],
			false,
		);
	};

	/*
 	const componentInfo = {
    	symbolInfo: [
          {
          	svgPathToImportFrom: 'Static/something.svg',
            symbolToImport: 'something',
            isReplacable: true
          }
        ]
    }
    */
	const componentInfo = {
		symbolInfo: [],
	};

	// find all embedsvgs
	root.find(j.JSXElement, p => {
		return (
			p.openingElement.name.name === 'EmbedSvg' ||
			p.openingElement.name.name === 'EmbedSVG'
		);
	}).forEach(p => {
		// get embedSvgAttributes
		const embedSvgAttributes = p.value.openingElement.attributes;
		const symbolToPush = {
			isReplacable: true,
			svgAttributes: [],
		};

		embedSvgAttributes.forEach(attribute => {
			const attributeVal = attribute.value;

			if (attribute.name.name === 'path') {
				// get svg path
				if (attributeVal.expression.type === 'Identifier') {
					symbolToPush.pathAttribute = attributeVal.expression.name;
					// for requires
					root.find(j.VariableDeclaration, p => {
						return (
							p.declarations[0].id.name ===
							attributeVal.expression.name
						);
					}).forEach(p => {
						const requireDeclaration = p.value.declarations[0].init;
						if (
							requireDeclaration.type === 'ConditionalExpression'
						) {
							// if p is in ternary -> ignore
							console.log(
								'require is conditional, pls fix manually',
							);
							symbolToPush.isReplacable = false;
						} else if (
							requireDeclaration.type === 'CallExpression'
						) {
							// if p is normal
							if (
								requireDeclaration.arguments[0].type ===
								'Literal'
							) {
								symbolToPush.svgPathToImportFrom =
									requireDeclaration.arguments[0].value;
								j(p).remove();
							} else {
								console.log('require error, pls fix manually');
								symbolToPush.isReplacable = false;
							}
						} else {
							// if p is anything else -> ignore
							console.log(
								'require is somethinng else, fix manually',
							);
							symbolToPush.isReplacable = false;
						}
					});

					// for imports
					root.find(j.ImportDeclaration, p => {
						if (
							p.specifiers &&
							p.specifiers[0] &&
							p.specifiers[0].local
						) {
							return (
								p.specifiers[0].local.name ===
								attributeVal.expression.name
							);
						}
						return false;
					})
						.forEach(p => {
							symbolToPush.svgPathToImportFrom =
								p.value.source.value;
						})
						.remove();
				} else if (
					attributeVal.expression.type === 'MemberExpression'
				) {
					symbolToPush.pathAttribute =
						attributeVal.expression.property.name;
					// class properties
					root.find(j.ClassProperty, p => {
						if (p.key.type === 'Identifier') {
							return (
								p.key.name ===
								attributeVal.expression.property.name
							);
						}
						return false;
					})
						.forEach(p => {
							symbolToPush.svgPathToImportFrom =
								p.value.value.arguments[0].value;
						})
						.remove();

					// expression statements

					root.find(j.AssignmentExpression, p => {
						if (
							p.left &&
							p.left.property &&
							p.left.property.type === 'Identifier'
						) {
							return (
								p.left.property.name ===
								attributeVal.expression.property.name
							);
						}
						return false;
					})
						.forEach(p => {
							symbolToPush.svgPathToImportFrom =
								p.value.right.arguments[0].value;
						})
						.remove();

					// imports
					root.find(j.ImportDeclaration, p => {
						if (
							p.specifiers &&
							p.specifiers[0] &&
							p.specifiers[0].local
						) {
							return (
								p.specifiers[0].local.name ===
								attributeVal.expression.property.name
							);
						}
						return false;
					})
						.forEach(p => {
							symbolToPush.svgPathToImportFrom =
								p.value.source.value;
						})
						.remove();
				} else {
					symbolToPush.isReplacable = false;
				}
			} else if (attribute.name.name === 'symbolID') {
				// get Svg Symbolid for import name
				if (
					attributeVal.expression &&
					attributeVal.expression.type === 'ConditionalExpression'
				) {
					console.log(
						'embedsvg symbolID is conditional, pls fix manually',
					);
					symbolToPush.isReplacable = false;
					symbolToPush.symbolToImport = undefined;
				} else if (
					attributeVal.expression &&
					attributeVal.expression.type === 'Literal'
				) {
					symbolToPush.symbolToImport = getCamelCase(
						attributeVal.expression.value,
					);
				} else if (
					attributeVal.type === 'Literal' &&
					attributeVal.value
				) {
					symbolToPush.symbolToImport = getCamelCase(
						attributeVal.value,
					);
				}
			} else {
				symbolToPush.svgAttributes.push(attribute);
			}
		});

		if (!symbolToPush.svgPathToImportFrom) {
			componentInfo.symbolInfo.every(v => {
				if (v.pathAttribute === symbolToPush.pathAttribute) {
					symbolToPush.svgPathToImportFrom = v.svgPathToImportFrom;
					symbolToPush.svgPathToImportFrom = v.svgPathToImportFrom;
					return false;
				}
				return true;
			});
		}

		componentInfo.symbolInfo.push(symbolToPush);
		if (
			symbolToPush.isReplacable &&
			symbolToPush.symbolToImport &&
			symbolToPush.svgPathToImportFrom
		) {
			appendImportStatement(
				symbolToPush.symbolToImport,
				symbolToPush.svgPathToImportFrom,
			);
			j(p).replaceWith(
				buildEmbedSvgReplacement(
					symbolToPush.symbolToImport,
					symbolToPush.svgAttributes,
				),
			);
			root.find(j.ImportDeclaration, p => {
				if (p.specifiers && p.specifiers[0] && p.specifiers[0].local) {
					return (
						p.specifiers[0].local.name === 'EmbedSvg' ||
						p.specifiers[0].local.name === 'EmbedSVG'
					);
				}
				return false;
			}).remove();
		}
	});

	return root.toSource({ quote: 'single', tabWidth: 4, useTabs: true });
}
