import React from 'react';
import PropTypes from 'prop-types';

const Variant = () => {
	if (
		React.Children.count(this.props.children) === 1 &&
		React.isValidElement(this.props.children)
	) {
		return this.props.children;
	}

	// Mostly not needed. But in case you just want to test
	return React.createElement('div', null, this.props.children);
};

Variant.propTypes = {
	name: PropTypes.string.isRequired,
	children: PropTypes.node,
};

Variant.displayName = 'Variant';

export default Variant;
