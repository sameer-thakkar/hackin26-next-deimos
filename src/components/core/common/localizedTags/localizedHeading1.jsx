import React from 'react';
import PropTypes from 'prop-types';

/**
 * Localized h1 component
 * Disable google-translate by default
 */
const LH1 = ({ id, className, onClick, children }) => (
	<h1 id={id} className={`${className || ''} notranslate`} onClick={onClick}>
		{children}
	</h1>
);

LH1.propTypes = {
	id: PropTypes.string,
	className: PropTypes.string,
	onClick: PropTypes.func,
	children: PropTypes.node,
};

export default LH1;
