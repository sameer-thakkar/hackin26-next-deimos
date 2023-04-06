import React from 'react';

type Props = {
    id?: string;
    className?: string;
    onClick?: (...args: any[]) => any;
    children?: React.ReactNode;
};

/**
 * Localized h3 component
 * Disable google-translate by default
 */
const LH3 = ({ id, className, onClick, children }: Props) => (
	<h3 id={id} className={`notranslate ${className || ''}`} onClick={onClick}>
		{children}
	</h3>
);

export default LH3;
