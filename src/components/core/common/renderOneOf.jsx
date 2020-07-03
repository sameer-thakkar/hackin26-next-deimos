/**
 * Renders first truthy child component based on the @positionalCondition parameter.
 * (default) renders the last child if all @positionalConditions are falsy.
 * @example
 *  <RenderOneOf positionalCondition={[
 *      false,
 *      true,
 *      0
 *  ]}>
 *    <NotRendered />
 *    <Rendered/>
 *    <NotRendered />
 *  </RenderOneOf>
 */

const RenderOneOf = ({ children, positionalConditions }) => {
	const indexOfFirstTrueChild = positionalConditions
		.map((condition) => !!condition)
		.indexOf(true);
	return (
		children[indexOfFirstTrueChild] || children[children.length - 1] || null
	);
};

export default RenderOneOf;
