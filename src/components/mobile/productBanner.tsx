import React from 'react';
import Link from 'next/link';
import PropTypes from 'prop-types';
import styled from 'styled-components';

import DangerousHTML from 'Components/common/dangerousHTML';
import Image from 'Components/common/image';

import { getBannerDimensions } from 'Utils/gen';

import { PAGE_TYPE } from 'Constants/constants';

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

		${props => (props as any).isVisible && `opacity: 1;`}
		${props =>
			(props as any).heightOverride && `height: calc(100vw / 1.6);`}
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

const getImageHtml = (imageHtml: any) =>
	imageHtml ? (
		<DangerousHTML className='banner-content' html={imageHtml} />
	) : null;

const getBannerHtml = ({
	banner,
	pageType,
	style,
	swipeOnly,
	isMobile,
	priority,
}: any) => {
	const { imageUrl, imageHtml, alt } = banner;

	const height = getBannerDimensions(pageType, isMobile).height;
	const width = getBannerDimensions(pageType, isMobile).width;

	return (
		<BannerImage
			className='banner-image'
			// @ts-expect-error TS(2769): No overload matches this call.
			heightOverride={pageType === PAGE_TYPE.EXPERIENCE}
			isVisible={swipeOnly}
			style={style}
		>
			<Image
				src={imageUrl}
				alt={alt || imageUrl}
				width={width}
				height={height}
				role='presentation'
				priority={priority}
			/>
			{getImageHtml(imageHtml)}
		</BannerImage>
	);
};

type ProductBannerProps = {
	banner?: any;
	swipeOnly?: boolean;
	style?: any;
	pageType?: string;
	isMobile?: boolean;
	priority?: any;
};

const ProductBanner = ({
	banner,
	swipeOnly,
	style,
	pageType,
	isMobile,
	priority,
}: ProductBannerProps) => {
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
					priority,
				})}
			</a>
		</Link>
	) : (
		getBannerHtml({
			banner,
			pageType,
			swipeOnly,
			style,
			isMobile,
			priority,
		})
	);
};

export default ProductBanner;
