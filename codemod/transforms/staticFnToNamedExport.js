/**
 * Sample usage:
 *  yarn jscodeshift src/utils/cardUtils --transform codemod/transforms/staticFnToNamedExport.js
 *
 *  * 	1. support replacing self ref Classnames within Utility classes
 * 			2. replace the class only if it contains static methods only and nothing else
 */

export default function transformer(file, api) {
	const j = api.jscodeshift;
	let staticMethodsClassname;
	let isStaticMethodsClassRemoved;

	const root = j(file.source);

	root.find(j.ClassDeclaration).replaceWith(path => {
		// console.log(path.value);
		staticMethodsClassname = path.value.id.name;
		// const body = path.value.body.body;
		// console.log(body);
		// console.log(JSON.stringify(body, null, 2));
		const newNodes = [];
		const staticFnToNamedExport = node => {
			// console.log(node.value.type);
			const exportStatement = j.exportDeclaration(
				false,
				j.variableDeclaration('const', [
					j.variableDeclarator(
						j.identifier(node.value.key.name),
						j.arrowFunctionExpression(
							node.value.value.params,
							node.value.value.body,
							false,
						),
					),
				]),
			);

			if (node.value.leadingComments) {
				exportStatement.comments = node.value.leadingComments;
			}

			newNodes.push(exportStatement);
		};

		const methodDefs = j(path).find(j.MethodDefinition);
		const staticMethodDefs = methodDefs.filter(node => node.value.static);

		const arrowFnDefs = j(path)
			.find(j.ClassProperty)
			.filter(
				node => node.value.value.type === 'ArrowFunctionExpression',
			);

		const staticArrowFnDefs = arrowFnDefs.filter(node => node.value.static);

		// each property in classbody is an item in an array of `ClassBody`
		const classHasOnlyStaticMethods =
			staticMethodDefs.length + staticArrowFnDefs.length ===
			path.value.body.body.length;

		if (!classHasOnlyStaticMethods) {
			return path.value;
		}

		isStaticMethodsClassRemoved = true;

		methodDefs.forEach(staticFnToNamedExport);
		arrowFnDefs.forEach(staticFnToNamedExport);

		// find all instances of ClassName.staticMethod calls and replace them with staticMethod names

		root.find(j.MemberExpression, {
			object: {
				type: 'Identifier',
				name: staticMethodsClassname,
			},
		}).forEach(classMethodRefPath => {
			classMethodRefPath.replace(
				j.identifier(classMethodRefPath.value.property.name),
			);
		});

		root.find(j.MemberExpression, {
			object: {
				type: 'ThisExpression',
			},
		}).forEach(classMethodRefPath => {
			classMethodRefPath.replace(
				j.identifier(classMethodRefPath.value.property.name),
			);
		});

		return newNodes;
	});

	if (isStaticMethodsClassRemoved) {
		root.find(j.ExportDefaultDeclaration).replaceWith(path => {
			if (path.value.declaration.name === staticMethodsClassname) {
				return '';
			}
			return path.value;
		});
	}

	return root.toSource({ quote: 'single', tabWidth: 4, useTabs: true });
}
