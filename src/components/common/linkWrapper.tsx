import React from 'react';
import Link from 'next/link';

type Props = {
	url?: string;
	isExternalLink?: boolean;
	noLinkCondition?: any;
	children?: React.ReactNode;
	className?: string;
	linkProps?: any;
	href?: any;
	prefetch?: boolean;
	openExternalLinkInNewTab?: boolean;
};

const LinkWrapper = ({
	url,
	isExternalLink,
	noLinkCondition,
	children,
	className,
	linkProps,
	prefetch = false,
	openExternalLinkInNewTab = true,
}: Props) => {
	switch (true) {
		case noLinkCondition:
			return <>{children}</>;
		case isExternalLink:
			return (
				<a
					rel='noopener noreferrer'
					target={openExternalLinkInNewTab ? '_blank' : '_self'}
					className={className}
					href={url}
					{...linkProps}
				>
					{children}
				</a>
			);
		default:
			return (
				<Link
					prefetch={prefetch}
					href={url}
					className={className}
					{...linkProps}
				>
					{children}
				</Link>
			);
	}
};

export default LinkWrapper;
