import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import Image from 'Components/core/common/lazyImage';

const CircularCategory = ({
	moreText,
	title,
	clickUrl,
	className,
	imageURL,
	renderImageInServer,
	hrefPage,
}) => (
	<Link prefetch={false} as={clickUrl} href={hrefPage}>
		<a className='circular-category-link'>
			<div className={`circular-category-wrapper ${className || ''}`}>
				<Image
					className='category-image'
					url={imageURL}
					width={60}
					height={60}
					alt={moreText || title}
					render={renderImageInServer}
				/>
				<div className='category-title'>
					<span>{moreText || title}</span>
				</div>
			</div>
		</a>
	</Link>
);

CircularCategory.propTypes = {
	title: PropTypes.string.isRequired,
	imageURL: PropTypes.string.isRequired,
	className: PropTypes.string,
	clickUrl: PropTypes.string,
	moreText: PropTypes.string,
	renderImageInServer: PropTypes.bool,
};

CircularCategory.defaultProps = {
	showCityName: true,
};

export default CircularCategory;
