/**
 * Sample usage:
 * yarn jscodeshift pages/_document.js --transform codemod/transforms/defaultToNamedImport.js --i=StateUtils --i=PlatformUtils --i=KeyUtils
 */

/**
 *
 *  1. ✔️ Prevent collision of imported function names by attaching Utility filename at the end
 *  2. ✔️ Prevent named imports colliding with variable declarations
 */

export default function transformer(file, api, options) {
	const globalImportNamesInput = options.i || options.importedName;
	const globalImportNames = Array.isArray(globalImportNamesInput)
		? globalImportNamesInput
		: [globalImportNamesInput];

	const j = api.jscodeshift;
	const root = j(file.source);

	const getMethodNamesUsed = globalImportName => {
		let methods = [];

		// Step 1: find all methods that are called on the `globalImportName`
		/**
		 * Here it's running on a single `globalImportName`
		 * we should find out if there are colliding method names from different `globalImportName`
		 * and if yes, flag the relevant methods in `globalImportName` to be imported with `as`
		 */
		root.find(j.MemberExpression, {
			object: {
				type: 'Identifier',
				name: globalImportName,
			},
		}).forEach(path => {
			const methodName = path.value.property.name;
			if (!methods.includes(methodName)) methods.push(methodName);
		});

		return methods;
	};

	const methodNamesUsed = globalImportNames.map(name => ({
		globalImportName: name,
		methods: getMethodNamesUsed(name),
	}));

	const allMethodNamesInUse = methodNamesUsed.reduce(
		(accum, item) => [...accum, ...item.methods],
		[],
	);

	const methodNameUsage = methodNamesUsed.reduce((accum, props) => {
		// returns an object with key being methodName and value being array of `globalImportName`s
		props.methods.forEach(methodName => {
			if (!Array.isArray(accum[methodName])) {
				accum[methodName] = [];
			}
			if (!accum[methodName].includes(props.globalImportName)) {
				accum[methodName].push(props.globalImportName);
			}
		});

		return accum;
	}, {});

	const methodNamesCollidingWithVariableDeclarations = allMethodNamesInUse.filter(
		methodNameInUse => {
			const paths = root.find(j.VariableDeclarator, {
				id: {
					type: 'Identifier',
					name: methodNameInUse,
				},
			});

			return !!paths.length;
		},
	);

	const collidingMethodNames = Object.keys(methodNameUsage)
		.filter(
			methodName =>
				methodNameUsage[methodName].length > 1 ||
				methodNamesCollidingWithVariableDeclarations.includes(
					methodName,
				),
		)
		.reduce(
			(accum, methodName) => ({
				...accum,
				[methodName]: methodNameUsage[methodName],
			}),
			{},
		);

	// console.log(collidingMethodNames);

	//--------------------------------------------------------------------------//

	const transform = globalImportName => {
		let methods = [];

		// Step 1: find all methods that are called on the `globalImportName`
		/**
		 * Here it's running on a single `globalImportName`
		 * we should find out if there are colliding method names from different `globalImportName`
		 * and if yes, flag the relevant methods in `globalImportName` to be imported with `as`
		 */
		root.find(j.MemberExpression, {
			object: {
				type: 'Identifier',
				name: globalImportName,
			},
		}).forEach(path => {
			const parentPath = path.parent;
			const parentValue = parentPath.value;
			const methodArgs = parentValue.arguments;
			const methodName = path.value.property.name;
			const methodType = path.value.property.type;
			// because the same method can be called twice or more; include it for reference only once
			if (!methods.includes(methodName)) methods.push(methodName);
			// optimistically replacing the method call on object to named method import

			if (methodType === 'Identifier') {
				path.replace(
					collidingMethodNames[methodName]
						? j.identifier(`${methodName}from${globalImportName}`)
						: j.identifier(methodName),
				);
			} else {
				parentPath.replace(
					collidingMethodNames[methodName]
						? j.callExpression(
								j.identifier(
									`${methodName}from${globalImportName}`,
								),
								methodArgs,
						  )
						: j.callExpression(
								j.identifier(methodName),
								methodArgs,
						  ),
				);
			}
		});

		/**
		 * Step 2: update the import statement with named imports containing
		 *  1. all methods found in step 1
		 *  2. pre-existing named imports
		 */
		//

		root.find(j.ImportDefaultSpecifier, {
			local: {
				type: 'Identifier',
				name: globalImportName,
			},
		}).forEach(path => {
			const parentPath = path.parent;
			const parentValue = parentPath.value;

			const existingNamedImports =
				j(parentPath.node).find(j.ImportSpecifier) || [];

			parentValue.specifiers = methods.map(methodName =>
				collidingMethodNames[methodName]
					? j.importSpecifier(
							j.identifier(methodName),
							j.identifier(
								`${methodName}from${globalImportName}`,
							),
					  )
					: j.importSpecifier(j.identifier(methodName)),
			);

			if (existingNamedImports.length) {
				existingNamedImports.forEach(existingNamedImport =>
					parentValue.specifiers.push(existingNamedImport.value),
				);
			}
		});
	};

	if (Array.isArray(globalImportNames)) {
		globalImportNames.forEach(transform);
	} else {
		if (!globalImportNames) {
			return new Error(
				'supply a valid globally imported module name using --i or --importedName',
			);
		}
		transform(options.i || options.importedName);
	}

	return root.toSource({ quote: 'single', tabWidth: 4, useTabs: true });
}
