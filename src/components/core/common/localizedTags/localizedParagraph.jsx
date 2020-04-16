import React from 'react';
import PropTypes from 'prop-types';

/**
 * Localized paragraph component
 * Disable google-translate by default
 */
const LP = ({ id, className, onClick, children }) => (
	<p id={id} className={`notranslate ${className || ''}`} onClick={onClick}>
		{children}
	</p>
);

LP.propTypes = {
	id: PropTypes.string,
	className: PropTypes.string,
	onClick: PropTypes.func,
	children: PropTypes.node,
};

export default LP;
