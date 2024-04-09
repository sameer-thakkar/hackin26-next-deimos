import React from 'react';

type Props = {
	id?: string;
	className?: string;
	onClick?: (...args: any[]) => any;
	children?: React.ReactNode;
	testId?: string;
};

/**
 * Localized h3 component
 * Disable google-translate by default
 */
const LH3 = ({ id, className, onClick, children, testId }: Props) => (
	<h3
		{...(testId && { 'data-testid': testId })}
		id={id}
		className={`notranslate ${className || ''}`}
		onClick={onClick}
	>
		{children}
	</h3>
);

export default LH3;
