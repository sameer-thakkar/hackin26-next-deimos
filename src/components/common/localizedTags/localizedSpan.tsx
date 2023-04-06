import React from 'react';

type Props = {
    id?: string;
    className?: string;
    onClick?: (...args: any[]) => any;
    children?: React.ReactNode;
    style?: any;
};

/**
 * Localized span component
 * Disable google-translate by default
 */
const LSpan = ({ id, className, onClick, children, style }: Props) => (
	<span
		id={id}
		className={`notranslate ${className || ''}`}
		onClick={onClick}
		style={style}
	>
		{children}
	</span>
);

export default LSpan;
