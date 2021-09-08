import React from 'react';
import styled from 'styled-components';
import Image from 'Components/common/image';
import { getBannerDimensions } from 'Utils/gen';

const StaticBannerStyled = styled.div`
	width: 100%;
	height: ${props => (props.isMobile ? '40rem' : '56.6rem')};
	margin-top: ${props => (props.isMobile ? '0.4rem' : '0.8rem')};

	img {
		margin: auto;
		height: ${props => (props.isMobile ? '40rem' : '56.6rem')};
		width: ${props => (props.isMobile ? '34.3rem' : '136rem')};
		border-radius: 1.2rem;
		object-fit: cover;
	}
`;

const StaticBanner = ({ isMobile, banner, renderImage, pageType }) => {
	const { redirectUrl, imageUrl } = banner;

	const height = getBannerDimensions(pageType, isMobile).height;
	const width = getBannerDimensions(pageType, isMobile).width;

	return (
		<StaticBannerStyled isMobile={isMobile}>
			{redirectUrl ? (
				<a href={redirectUrl} rel='noreferrer noopener' target='_blank'>
					<Image
						url={imageUrl}
						height={height}
						width={width}
						render={renderImage}
						role='presentation'
					/>
				</a>
			) : (
				<div>
					<Image
						url={imageUrl}
						height={height}
						width={width}
						render={renderImage}
						role='presentation'
					/>
				</div>
			)}
		</StaticBannerStyled>
	);
};

export default StaticBanner;
