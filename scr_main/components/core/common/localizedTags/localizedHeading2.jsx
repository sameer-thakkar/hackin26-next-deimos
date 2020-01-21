import React from 'react';
import PropTypes from 'prop-types';

/**
 * Localized h2 component
 * Disable google-translate by default
 */
const LH2 = ({ id, className, onClick, children }) => (
	<h2 id={id} className={`${className || ''} notranslate`} onClick={onClick}>
		{children}
	</h2>
);

LH2.propTypes = {
	id: PropTypes.string,
	className: PropTypes.string,
	onClick: PropTypes.func,
	children: PropTypes.node,
};

export default LH2;
