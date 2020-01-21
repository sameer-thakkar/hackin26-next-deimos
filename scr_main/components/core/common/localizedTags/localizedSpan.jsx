import React from 'react';
import PropTypes from 'prop-types';

/**
 * Localized span component
 * Disable google-translate by default
 */
const LSpan = ({ id, className, onClick, children }) => (
	<span
		id={id}
		className={`${className || ''} notranslate`}
		onClick={onClick}
	>
		{children}
	</span>
);

LSpan.propTypes = {
	id: PropTypes.string,
	className: PropTypes.string,
	onClick: PropTypes.func,
	children: PropTypes.node,
};

export default LSpan;
