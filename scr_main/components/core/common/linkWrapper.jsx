import React from 'react';
import PropTypes from 'prop-types';
import Link  from 'next/link';

const LinkWrapper = ({ url, isExternalLink, children, className, linkProps }) =>
	isExternalLink ? (
		<a
			rel='noopener noreferrer'
			className={className}
			href={url}
			{...linkProps}
		>
			{children}
		</a>
	) : (
		<div className={className}>
			<Link className={className} href={url} {...linkProps}>
				{children}
			</Link>
		</div>
	);

LinkWrapper.propTypes = {
	url: PropTypes.string.isRequired,
	isExternalLink: PropTypes.bool,
	children: PropTypes.node,
	className: PropTypes.string,
	linkProps: PropTypes.object,
};

export default LinkWrapper;
