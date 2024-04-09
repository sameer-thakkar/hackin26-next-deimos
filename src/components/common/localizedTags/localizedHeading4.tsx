import React, { ComponentPropsWithoutRef } from 'react';

interface Props extends ComponentPropsWithoutRef<'h4'> {
	id?: string;
	className?: string;
	onClick?: (...args: any[]) => any;
	children?: React.ReactNode;
	testId?: string;
}

/**
 * Localized h4 component
 * Disable google-translate by default
 */
const LH4 = ({ id, className, onClick, children, testId }: Props) => (
	<h4
		{...(testId && { 'data-testid': testId })}
		id={id}
		className={`notranslate ${className || ''}`}
		onClick={onClick}
	>
		{children}
	</h4>
);

export default LH4;
