import React from 'react';
import PropTypes from 'prop-types';

const Variant = () => {
	if (
		// @ts-expect-error TS(2532): Object is possibly 'undefined'.
		React.Children.count(this.props.children) === 1 &&
		// @ts-expect-error TS(2532): Object is possibly 'undefined'.
		React.isValidElement(this.props.children)
	) {
		// @ts-expect-error TS(2532): Object is possibly 'undefined'.
		return this.props.children;
	}

	// Mostly not needed. But in case you just want to test
	// @ts-expect-error TS(2532): Object is possibly 'undefined'.
	return React.createElement('div', null, this.props.children);
};

Variant.propTypes = {
	name: PropTypes.string,
	children: PropTypes.node,
};

Variant.displayName = 'Variant';

export default Variant;
