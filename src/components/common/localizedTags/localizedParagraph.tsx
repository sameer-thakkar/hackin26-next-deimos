import React, { ComponentPropsWithoutRef } from 'react';
import PropTypes from 'prop-types';

/**
 * Localized paragraph component
 * Disable google-translate by default
 */
const LP = ({
	id,
	className,
	onClick,
	children,
}: ComponentPropsWithoutRef<'p'>) => (
	<p id={id} className={`notranslate ${className || ''}`} onClick={onClick}>
		{children}
	</p>
);

export default LP;
