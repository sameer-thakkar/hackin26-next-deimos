import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';

const LinkWrapper = ({
	url,
	isExternalLink,
	noLinkCondition,
	children,
	className,
	href,
	...linkProps
}) => {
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

LinkWrapper.propTypes = {
	url: PropTypes.string.isRequired,
	isExternalLink: PropTypes.bool,
	noLinkCondition: PropTypes.any,
	children: PropTypes.node,
	className: PropTypes.string,
	linkProps: PropTypes.object,
};

export default LinkWrapper;
