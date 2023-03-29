import React, { ComponentPropsWithoutRef } from 'react';
import PropTypes from 'prop-types';

/**
 * Localized h4 component
 * Disable google-translate by default
 */
const LH4 = ({
	id,
	className,
	onClick,
	children,
}: ComponentPropsWithoutRef<'h4'>) => (
	<h4 id={id} className={`notranslate ${className || ''}`} onClick={onClick}>
		{children}
	</h4>
);

export default LH4;
