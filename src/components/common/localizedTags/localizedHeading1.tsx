import React from 'react';

type Props = {
	id?: string;
	className?: string;
	onClick?: (...args: any[]) => any;
	children?: React.ReactNode;
	testId?: string;
};

/**
 * Localized h1 component
 * Disable google-translate by default
 */
const LH1 = ({ id, className, onClick, children, testId }: Props) => (
	<h1
		id={id}
		className={`notranslate ${className || ''}`}
		onClick={onClick}
		{...(testId && { 'data-testid': testId })}
	>
		{children}
	</h1>
);

export default LH1;
