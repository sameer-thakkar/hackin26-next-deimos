import React from 'react';
import Link from 'next/link';
import PropTypes from 'prop-types';

type Props = {
    url?: string;
    isExternalLink?: boolean;
    noLinkCondition?: any;
    children?: React.ReactNode;
    className?: string;
    linkProps?: any;
};

// @ts-expect-error TS(2339): Property 'href' does not exist on type 'Props'.
const LinkWrapper = ({ url, isExternalLink, noLinkCondition, children, className, href, linkProps, }: Props) => {
	switch (true) {
		case noLinkCondition:
			return <>{children}</>;
		case isExternalLink:
			return (
				<a
					rel='noopener noreferrer'
					target='_blank'
					className={className}
					href={url}
					{...linkProps}
				>
					{children}
				</a>
			);
		default:
			return (
				<Link prefetch={false} href={href} as={url}>
					<a className={className} {...linkProps}>
						{children}
					</a>
				</Link>
			);
	}
};

export default LinkWrapper;
