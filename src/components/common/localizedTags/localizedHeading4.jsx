import React from 'react';
import PropTypes from 'prop-types';

/**
 * Localized h4 component
 * Disable google-translate by default
 */
const LH4 = ({ id, className, onClick, children }) => (
	<h4 id={id} className={`notranslate ${className || ''}`} onClick={onClick}>
		{children}
	</h4>
);

LH4.propTypes = {
	id: PropTypes.string,
	className: PropTypes.string,
	onClick: PropTypes.func,
	children: PropTypes.node,
};

export default LH4;
