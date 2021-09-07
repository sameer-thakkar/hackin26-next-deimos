import React from 'react';
import styled from 'styled-components';
import Image from 'Components/common/image';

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

const StaticBanner = ({ isMobile, banner, renderImage }) => {
	const { redirectUrl, imageUrl } = banner;

	return (
		<StaticBannerStyled isMobile={isMobile}>
			{redirectUrl ? (
				<a href={redirectUrl} rel='noreferrer noopener' target='_blank'>
					<Image
						url={imageUrl}
						render={renderImage}
						role='presentation'
					/>
				</a>
			) : (
				<div>
					<Image
						url={imageUrl}
						render={renderImage}
						role='presentation'
					/>
				</div>
			)}
		</StaticBannerStyled>
	);
};

export default StaticBanner;
