import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import styled from 'styled-components';

import DangerousHTML from 'Components/common/dangerousHTML';
import LazyImage from 'Components/common/lazyImage';

import { PAGE_TYPE } from 'Constants/constants';
import { getBannerDimensions } from 'Utils/gen';

const BannerImage = styled.div`
	&.banner-image {
		display: inline-block;
		position: relative;
		width: 100%;
		height: calc(100vw / 1.42);
		background-size: cover;
		background-position: 50%;
		opacity: 0;
		top: 0;
		transition: transform 0.5s;

		${props => props.isVisible && `opacity: 1;`}
		${props =>
			props.heightOverride && `height: calc(100vw / 1.6);`}

        img {
			position: absolute;
			top: 0;
			left: 0;
			width: 100%;
			height: 100%;
			object-fit: cover;
		}
	}

	.banner-content {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		color: white;

		.banner-head-1,
		.banner-head-2 {
			color: white;
			margin: 0;
			padding: 4em 0.8em 0;
			font-weight: 600;
			white-space: normal;
		}

		.banner-head-2 {
			padding: 3.6em 0.8em 0;
		}

		.banner-text-1,
		.banner-text-2 {
			font-size: 1.6em;
			padding: 0.5em 1.6em;
			margin: 0;
			white-space: normal;
		}

		.banner-text-2 {
			font-size: 1.4em;
		}
	}
`;

const getImageHtml = imageHtml =>
	imageHtml ? (
		<DangerousHTML className='banner-content' html={imageHtml} />
	) : null;

const getBannerHtml = ({ banner, pageType, style, swipeOnly, isMobile }) => {
	const { imageUrl, imageHtml, alt } = banner;

	const height = getBannerDimensions(pageType, isMobile).height;
	const width = getBannerDimensions(pageType, isMobile).width;

	return (
		<BannerImage
			className='banner-image'
			heightOverride={pageType === PAGE_TYPE.EXPERIENCE}
			isVisible={swipeOnly}
			style={style}
		>
			<LazyImage
				url={imageUrl}
				alt={alt || imageUrl}
				width={width}
				height={height}
				render={false}
				role='presentation'
			/>
			{getImageHtml(imageHtml)}
		</BannerImage>
	);
};

const Banner = ({ banner, swipeOnly, style, pageType, isMobile }) => {
	const { redirectUrl } = banner;

	return redirectUrl ? (
		<Link prefetch={false} href={redirectUrl}>
			<a>
				{getBannerHtml({
					banner,
					pageType,
					swipeOnly,
					style,
					isMobile,
				})}
			</a>
		</Link>
	) : (
		getBannerHtml({ banner, pageType, swipeOnly, style, isMobile })
	);
};

Banner.propTypes = {
	banner: PropTypes.object,
	swipeOnly: PropTypes.bool,
	style: PropTypes.object,
	pageType: PropTypes.string,
};

export default Banner;
