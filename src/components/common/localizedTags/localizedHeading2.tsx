import React from 'react';

type Props = {
    id?: string;
    className?: string;
    onClick?: (...args: any[]) => any;
    children?: React.ReactNode;
};

/**
 * Localized h2 component
 * Disable google-translate by default
 */
const LH2 = ({ id, className, onClick, children }: Props) => (
	<h2 id={id} className={`notranslate ${className || ''}`} onClick={onClick}>
		{children}
	</h2>
);

export default LH2;
