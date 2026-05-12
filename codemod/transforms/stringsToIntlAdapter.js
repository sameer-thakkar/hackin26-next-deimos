/**
 * Codemod: migrate simple `strings` usages to `useIntlAdapter`.
 *
 * Handles:
 * 1) `strings.KEY` / `strings.NESTED.KEY` -> `intl.t('KEY')` / `intl.t('NESTED.KEY')`
 * 2) `strings.formatString(strings.KEY, ...args)` -> `intl.formatString(intl.t('KEY'), ...args)`
 *
 * Scope:
 * - Only transforms usages inside function scopes with block bodies.
 * - Leaves complex/non-literal key patterns untouched.
 *
 * Usage:
 * pnpm jscodeshift src/components/common --extensions=js,jsx,ts,tsx --parser=tsx --transform codemod/transforms/stringsToIntlAdapter.js
 *
 * Class `render()` (no hooks): codemod injects `createIntlAdapter(getBundledMessagesForLang('en'))`.
 * For real locale, wire `lang` from Redux and use `getBundledMessagesForLang(lang)` from
 * `src/i18n/loadMessages` — see `selectorModal.tsx`. Ensure the message cache is warm (SSR /
 * `loadMessages`, client `_app` prime, or Jest `tests/setup.ts`).
 */

function getPropertyName(node) {
	if (!node) return null;
	if (node.type === 'Identifier') return node.name;
	if (node.type === 'Literal' && typeof node.value === 'string')
		return node.value;
	if (node.type === 'StringLiteral') return node.value;
	return null;
}

function collectKeySegments(node, stringsLocalName) {
	const segments = [];
	let current = node;

	while (
		current &&
		(current.type === 'MemberExpression' ||
			current.type === 'OptionalMemberExpression')
	) {
		const propertyName = getPropertyName(current.property);
		if (!propertyName) return null;
		segments.unshift(propertyName);
		current = current.object;
	}

	if (
		current &&
		current.type === 'Identifier' &&
		current.name === stringsLocalName
	) {
		return segments;
	}

	return null;
}

function isParentMemberObject(path) {
	const parent = path.parent && path.parent.value;
	if (!parent) return false;
	const parentIsMember =
		parent.type === 'MemberExpression' ||
		parent.type === 'OptionalMemberExpression';
	return parentIsMember && parent.object === path.value;
}

function getFunctionPath(j, path) {
	return j(path).closest(j.Function).paths()[0] || null;
}

function getNearestClassMethodPath(j, path) {
	const babelClass = j(path).closest(j.ClassMethod).paths()[0];
	if (babelClass) return babelClass;
	return j(path).closest(j.MethodDefinition).paths()[0] || null;
}

/**
 * `render()` on a class: Babel uses `ClassMethod` (parent is `ClassBody`);
 * ESTree uses `MethodDefinition` wrapping a `FunctionExpression`.
 */
function isClassRenderMethodFunction(functionPath) {
	const node = functionPath && functionPath.value;
	if (!node) return false;

	if (node.type === 'ClassMethod') {
		const key = node.key;
		if (!key) return false;
		if (key.type === 'Identifier') return key.name === 'render';
		if (
			(key.type === 'Literal' || key.type === 'StringLiteral') &&
			typeof key.value === 'string'
		) {
			return key.value === 'render';
		}
		return false;
	}

	const parent = functionPath.parent && functionPath.parent.value;
	if (!parent || parent.type !== 'MethodDefinition') return false;
	const key = parent.key;
	if (!key) return false;
	if (key.type === 'Identifier') return key.name === 'render';
	if (key.type === 'Literal' && typeof key.value === 'string')
		return key.value === 'render';
	return false;
}

function shouldSkipNonRenderClassMethod(j, path) {
	const m = getNearestClassMethodPath(j, path);
	if (!m) return false;
	const key = m.value.key;
	const name =
		key &&
		(key.type === 'Identifier'
			? key.name
			: key.type === 'Literal'
			? key.value
			: null);
	return name !== 'render';
}

function hasCreateIntlAdapterBinding(j, functionPath, intlName) {
	let found = false;
	j(functionPath)
		.find(j.VariableDeclarator)
		.forEach(p => {
			if (
				p.value.id.type === 'Identifier' &&
				p.value.id.name === intlName &&
				p.value.init &&
				p.value.init.type === 'CallExpression' &&
				p.value.init.callee.type === 'Identifier' &&
				p.value.init.callee.name === 'createIntlAdapter'
			) {
				found = true;
			}
		});
	return found;
}

function ensureCreateIntlAdapterImports(j, root) {
	const sources = {
		createIntlAdapter: 'src/i18n/createIntlAdapter',
		getBundledMessagesForLang: 'src/i18n/loadMessages',
	};

	const hasImport = sourceValue =>
		root.find(j.ImportDeclaration, { source: { value: sourceValue } })
			.length > 0;

	if (!hasImport(sources.createIntlAdapter)) {
		const decl = j.importDeclaration(
			[
				j.importSpecifier(
					j.identifier('createIntlAdapter'),
					j.identifier('createIntlAdapter'),
				),
			],
			j.literal(sources.createIntlAdapter),
		);
		const firstImport = root.find(j.ImportDeclaration).at(0);
		if (firstImport.length) firstImport.insertBefore(decl);
		else root.get().node.program.body.unshift(decl);
	}

	if (!hasImport(sources.getBundledMessagesForLang)) {
		const decl = j.importDeclaration(
			[
				j.importSpecifier(
					j.identifier('getBundledMessagesForLang'),
					j.identifier('getBundledMessagesForLang'),
				),
			],
			j.literal(sources.getBundledMessagesForLang),
		);
		const firstImport = root.find(j.ImportDeclaration).at(0);
		if (firstImport.length) firstImport.insertBefore(decl);
		else root.get().node.program.body.unshift(decl);
	}
}

function isTopLevelFunctionPath(functionPath) {
	if (!functionPath || !functionPath.parent) return false;
	const parent = functionPath.parent;
	const parentNode = parent.value;
	if (!parentNode) return false;

	// export default function Foo() {} / export default () => {}
	if (parentNode.type === 'ExportDefaultDeclaration') {
		const gp = parent.parent && parent.parent.value;
		return !!(gp && gp.type === 'Program');
	}

	// function Foo() {} (top-level)
	if (parentNode.type === 'Program') return true;

	// const Foo = () => {}  OR  export const Foo = () => {}
	if (parentNode.type === 'VariableDeclarator') {
		const varDeclPath = parent.parent;
		if (
			!varDeclPath ||
			!varDeclPath.value ||
			varDeclPath.value.type !== 'VariableDeclaration'
		) {
			return false;
		}
		const container = varDeclPath.parent;
		if (!container || !container.value) return false;
		const ct = container.value.type;
		if (ct === 'Program') return true;
		if (ct === 'ExportNamedDeclaration') {
			const prog = container.parent && container.parent.value;
			return !!(prog && prog.type === 'Program');
		}
		return false;
	}

	return false;
}

function getFunctionName(functionPath) {
	const node = functionPath && functionPath.value;
	if (!node) return null;

	if (node.type === 'FunctionDeclaration' && node.id) {
		return node.id.name;
	}

	if (
		(node.type === 'FunctionExpression' ||
			node.type === 'ArrowFunctionExpression') &&
		functionPath.parent &&
		functionPath.parent.value &&
		functionPath.parent.value.type === 'VariableDeclarator' &&
		functionPath.parent.value.id &&
		functionPath.parent.value.id.type === 'Identifier'
	) {
		return functionPath.parent.value.id.name;
	}

	return null;
}

function functionContainsJsx(j, functionPath) {
	if (!functionPath || !functionPath.value || !functionPath.value.body) {
		return false;
	}

	const fnBody = functionPath.value.body;
	const bodyRoot = j(fnBody);
	return (
		bodyRoot.find(j.JSXElement).length > 0 ||
		bodyRoot.find(j.JSXFragment).length > 0
	);
}

function isEligibleFunctionForIntl(j, functionPath) {
	if (isClassRenderMethodFunction(functionPath)) return true;

	if (!isTopLevelFunctionPath(functionPath)) return false;

	const fnName = getFunctionName(functionPath);
	const hasJsx = functionContainsJsx(j, functionPath);

	if (hasJsx) return true;
	if (!fnName) return false;
	if (/^[A-Z]/.test(fnName)) return true;
	if (fnName.startsWith('use')) return true;

	return false;
}

function hasIntlBindingInFunction(j, functionPath, intlName, hookName) {
	let found = false;
	j(functionPath)
		.find(j.VariableDeclarator, {
			id: { type: 'Identifier', name: intlName },
			init: {
				type: 'CallExpression',
				callee: { type: 'Identifier', name: hookName },
			},
		})
		.forEach(() => {
			found = true;
		});
	return found;
}

function getFunctionBindingNames(j, functionPath) {
	const names = new Set();
	const fn = functionPath.value;

	(fn.params || []).forEach(param => {
		if (param && param.type === 'Identifier') {
			names.add(param.name);
		}
	});

	j(functionPath)
		.find(j.Identifier)
		.forEach(idPath => {
			const parent = idPath.parent && idPath.parent.value;
			if (!parent) return;

			if (
				(parent.type === 'VariableDeclarator' &&
					parent.id === idPath.value) ||
				(parent.type === 'FunctionDeclaration' &&
					parent.id === idPath.value) ||
				(parent.type === 'FunctionExpression' &&
					parent.id === idPath.value) ||
				(parent.type === 'ClassDeclaration' &&
					parent.id === idPath.value) ||
				(parent.type === 'ImportSpecifier' &&
					parent.local === idPath.value) ||
				(parent.type === 'ImportDefaultSpecifier' &&
					parent.local === idPath.value) ||
				(parent.type === 'ImportNamespaceSpecifier' &&
					parent.local === idPath.value)
			) {
				names.add(idPath.value.name);
			}
		});

	return names;
}

function getOrCreateIntlName(j, functionPath, hookName, intlNamesByFn, root) {
	const fnNode = functionPath.value;
	if (!fnNode.body || fnNode.body.type !== 'BlockStatement') return null;
	if (!isEligibleFunctionForIntl(j, functionPath)) return null;

	if (intlNamesByFn.has(fnNode)) return intlNamesByFn.get(fnNode);

	const preferredNames = ['intl', 'intlAdapter', 'intlRef'];
	const takenNames = getFunctionBindingNames(j, functionPath);

	let chosenName = preferredNames.find(name => !takenNames.has(name));
	if (!chosenName) {
		let i = 1;
		while (takenNames.has(`intl${i}`)) i += 1;
		chosenName = `intl${i}`;
	}

	const isClassRender = isClassRenderMethodFunction(functionPath);

	if (isClassRender) {
		if (!hasCreateIntlAdapterBinding(j, functionPath, chosenName)) {
			ensureCreateIntlAdapterImports(j, root);
			const intlDeclaration = j.variableDeclaration('const', [
				j.variableDeclarator(
					j.identifier(chosenName),
					j.callExpression(j.identifier('createIntlAdapter'), [
						j.callExpression(
							j.identifier('getBundledMessagesForLang'),
							[j.literal('en')],
						),
					]),
				),
			]);
			fnNode.body.body.unshift(intlDeclaration);
		}
		intlNamesByFn.set(fnNode, chosenName);
		return chosenName;
	}

	if (!hasIntlBindingInFunction(j, functionPath, chosenName, hookName)) {
		const intlDeclaration = j.variableDeclaration('const', [
			j.variableDeclarator(
				j.identifier(chosenName),
				j.callExpression(j.identifier(hookName), []),
			),
		]);

		fnNode.body.body.unshift(intlDeclaration);
	}

	intlNamesByFn.set(fnNode, chosenName);
	return chosenName;
}

export default function transformer(file, api) {
	const j = api.jscodeshift;
	const root = j(file.source);
	const filePath = file.path || '';

	// Utils/helpers should use non-hook adapter patterns (createIntlAdapter/passed adapter),
	// not React hooks.
	if (/(^|\/)utils\.(t|j)sx?$/.test(filePath)) {
		return file.source;
	}

	const stringsImports = root.find(j.ImportDeclaration, {
		source: { value: 'Constants/strings' },
	});

	if (!stringsImports.length) {
		return file.source;
	}

	let stringsLocalName = null;
	stringsImports.forEach(path => {
		(path.value.specifiers || []).forEach(specifier => {
			if (
				specifier.type === 'ImportSpecifier' &&
				specifier.imported &&
				specifier.imported.name === 'strings'
			) {
				stringsLocalName = specifier.local
					? specifier.local.name
					: 'strings';
			}
		});
	});

	if (!stringsLocalName) {
		return file.source;
	}

	let hookImportLocalName = 'useIntlAdapter';
	const existingHookImport = root.find(j.ImportDeclaration, {
		source: { value: 'src/i18n/useIntlAdapter' },
	});

	if (existingHookImport.length) {
		existingHookImport.forEach(path => {
			(path.value.specifiers || []).forEach(specifier => {
				if (
					specifier.type === 'ImportSpecifier' &&
					specifier.imported &&
					specifier.imported.name === 'useIntlAdapter'
				) {
					hookImportLocalName = specifier.local
						? specifier.local.name
						: 'useIntlAdapter';
				}
			});
		});
	} else {
		const newImport = j.importDeclaration(
			[
				j.importSpecifier(
					j.identifier('useIntlAdapter'),
					j.identifier('useIntlAdapter'),
				),
			],
			j.literal('src/i18n/useIntlAdapter'),
		);

		const firstImport = root.find(j.ImportDeclaration).at(0);
		if (firstImport.length) {
			firstImport.insertBefore(newImport);
		} else {
			root.get().node.program.body.unshift(newImport);
		}
	}

	const intlNamesByFn = new WeakMap();
	let hasChanges = false;

	// Transform `strings.formatString(strings.KEY, ...args)`
	root.find(j.CallExpression).forEach(path => {
		const { callee, arguments: args } = path.value;
		if (
			!callee ||
			callee.type !== 'MemberExpression' ||
			!callee.object ||
			callee.object.type !== 'Identifier' ||
			callee.object.name !== stringsLocalName
		) {
			return;
		}

		const methodName = getPropertyName(callee.property);
		if (methodName !== 'formatString' || !args || args.length === 0) {
			return;
		}

		const keySegments = collectKeySegments(args[0], stringsLocalName);
		if (!keySegments || keySegments.length === 0) return;
		const key = keySegments.join('.');

		const functionPath = getFunctionPath(j, path);
		if (!functionPath) return;
		if (shouldSkipNonRenderClassMethod(j, path)) return;
		const intlName = getOrCreateIntlName(
			j,
			functionPath,
			hookImportLocalName,
			intlNamesByFn,
			root,
		);
		if (!intlName) return;

		const translatedFirstArg = j.callExpression(
			j.memberExpression(j.identifier(intlName), j.identifier('t')),
			[j.literal(key)],
		);

		path.replace(
			j.callExpression(
				j.memberExpression(
					j.identifier(intlName),
					j.identifier('formatString'),
				),
				[translatedFirstArg, ...args.slice(1)],
			),
		);
		hasChanges = true;
	});

	// Transform remaining `strings.KEY` usages (skip nested member objects and `strings.formatString` callee member).
	root.find(j.MemberExpression).forEach(path => {
		const node = path.value;

		if (isParentMemberObject(path)) return;

		const segments = collectKeySegments(node, stringsLocalName);
		if (!segments || segments.length === 0) return;

		if (segments.length === 1 && segments[0] === 'formatString') return;

		// `react-localization` API: `strings.setContent(...)`, not a message key.
		if (segments.length === 1 && segments[0] === 'setContent') return;

		const parent = path.parent && path.parent.value;
		if (
			parent &&
			parent.type === 'CallExpression' &&
			parent.callee === node &&
			segments[segments.length - 1] === 'formatString'
		) {
			return;
		}

		const functionPath = getFunctionPath(j, path);
		if (!functionPath) return;
		if (shouldSkipNonRenderClassMethod(j, path)) return;
		const intlName = getOrCreateIntlName(
			j,
			functionPath,
			hookImportLocalName,
			intlNamesByFn,
			root,
		);
		if (!intlName) return;

		path.replace(
			j.callExpression(
				j.memberExpression(j.identifier(intlName), j.identifier('t')),
				[j.literal(segments.join('.'))],
			),
		);
		hasChanges = true;
	});

	root.find(j.OptionalMemberExpression).forEach(path => {
		const node = path.value;

		if (isParentMemberObject(path)) return;

		const segments = collectKeySegments(node, stringsLocalName);
		if (!segments || segments.length === 0) return;

		if (segments.length === 1 && segments[0] === 'formatString') return;

		if (segments.length === 1 && segments[0] === 'setContent') return;

		const functionPath = getFunctionPath(j, path);
		if (!functionPath) return;
		if (shouldSkipNonRenderClassMethod(j, path)) return;
		const intlName = getOrCreateIntlName(
			j,
			functionPath,
			hookImportLocalName,
			intlNamesByFn,
			root,
		);
		if (!intlName) return;

		path.replace(
			j.callExpression(
				j.memberExpression(j.identifier(intlName), j.identifier('t')),
				[j.literal(segments.join('.'))],
			),
		);
		hasChanges = true;
	});

	// Remove `strings` specifier import when unused by transform target.
	stringsImports.forEach(path => {
		const specifiers = path.value.specifiers || [];
		const filtered = specifiers.filter(specifier => {
			if (
				specifier.type === 'ImportSpecifier' &&
				specifier.imported &&
				specifier.imported.name === 'strings'
			) {
				return false;
			}
			return true;
		});

		if (filtered.length === 0) {
			j(path).remove();
		} else {
			path.value.specifiers = filtered;
		}
	});

	if (!hasChanges) {
		return file.source;
	}

	return root.toSource({ quote: 'single', tabWidth: 4, useTabs: true });
}
