import React, { ComponentPropsWithoutRef } from 'react';

interface Props extends ComponentPropsWithoutRef<'h4'> {
	id?: string;
	className?: string;
	onClick?: (...args: any[]) => any;
	children?: React.ReactNode;
}

/**
 * Localized h4 component
 * Disable google-translate by default
 */
const LH4 = ({ id, className, onClick, children }: Props) => (
	<h4 id={id} className={`notranslate ${className || ''}`} onClick={onClick}>
		{children}
	</h4>
);

export default LH4;
