import React from 'react';
import PropTypes from 'prop-types';

/**
 * Localized span component
 * Disable google-translate by default
 */
const LSpan = ({ id, className, onClick, children, style }) => (
	<span
		id={id}
		className={`notranslate ${className || ''}`}
		onClick={onClick}
		style={style}
	>
		{children}
	</span>
);

LSpan.propTypes = {
	id: PropTypes.string,
	className: PropTypes.string,
	onClick: PropTypes.func,
	children: PropTypes.node,
	style: PropTypes.object,
};

export default LSpan;
