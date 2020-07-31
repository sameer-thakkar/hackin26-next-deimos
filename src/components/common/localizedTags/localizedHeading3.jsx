import React from 'react';
import PropTypes from 'prop-types';

/**
 * Localized h3 component
 * Disable google-translate by default
 */
const LH3 = ({ id, className, onClick, children }) => (
	<h3 id={id} className={`notranslate ${className || ''}`} onClick={onClick}>
		{children}
	</h3>
);

LH3.propTypes = {
	id: PropTypes.string,
	className: PropTypes.string,
	onClick: PropTypes.func,
	children: PropTypes.node,
};

export default LH3;
