/**
 * @fileoverview Require `{ shallow: true }` when router navigates with the same
 * dynamic pathname (`pathname: router.pathname`), so GSSP does not re-run for
 * query-only updates.
 */

'use strict';

const isRouterPathname = node =>
	node &&
	node.type === 'MemberExpression' &&
	!node.computed &&
	node.property.type === 'Identifier' &&
	node.property.name === 'pathname' &&
	node.object.type === 'Identifier' &&
	(node.object.name === 'router' || node.object.name === 'Router');

const isShallowTrueThirdArg = args => {
	const third = args[2];
	if (!third || third.type !== 'ObjectExpression') return false;
	return third.properties.some(prop => {
		if (prop.type !== 'Property' || prop.kind !== 'init' || prop.computed) {
			return false;
		}
		const key =
			prop.key.type === 'Identifier'
				? prop.key.name
				: prop.key.type === 'Literal'
				? prop.key.value
				: null;
		if (key !== 'shallow') return false;
		return prop.value.type === 'Literal' && prop.value.value === true;
	});
};

const getPathnameProperty = objExpr => {
	if (!objExpr || objExpr.type !== 'ObjectExpression') return null;
	for (const prop of objExpr.properties) {
		if (prop.type !== 'Property' || prop.kind !== 'init') continue;
		if (prop.computed) continue;
		const key =
			prop.key.type === 'Identifier'
				? prop.key.name
				: prop.key.type === 'Literal'
				? prop.key.value
				: null;
		if (key === 'pathname') return prop.value;
	}
	return null;
};

module.exports = {
	meta: {
		type: 'problem',
		docs: {
			description:
				'Require shallow routing for same-pathname query updates via next/router.',
		},
		schema: [],
		messages: {
			missingShallow:
				'Same-path navigation (`pathname: router.pathname`) must pass `{ shallow: true }` as the third argument to avoid re-running getServerSideProps for query-only changes. See AGENTS.md § Shallow routing.',
		},
	},

	create(context) {
		return {
			CallExpression(node) {
				const { callee, arguments: args } = node;
				if (
					callee.type !== 'MemberExpression' ||
					callee.computed ||
					callee.property.type !== 'Identifier' ||
					!['push', 'replace'].includes(callee.property.name)
				) {
					return;
				}

				if (
					callee.object.type !== 'Identifier' ||
					!['router', 'Router'].includes(callee.object.name)
				) {
					return;
				}

				const pathnameValue = getPathnameProperty(args[0]);
				if (!pathnameValue || !isRouterPathname(pathnameValue)) {
					return;
				}

				if (!isShallowTrueThirdArg(args)) {
					context.report({ node, messageId: 'missingShallow' });
				}
			},
		};
	},
};
