import React from 'react';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components */
import Image from 'Components/common/image';
import Conditional from 'Components/common/conditional';

/* Utils */
import { getBannerDimensions } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';

/* Labels, Constants */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';
import { strings } from 'Constants/strings';

const StaticBannerStyled = styled.div`
	width: ${({ isMobile }) => (isMobile ? '34.3rem' : '136rem')};
	height: ${props => (props.isMobile ? '40rem' : '56.6rem')};
	margin: auto;
	margin-top: ${props => (props.isMobile ? '0.4rem' : '0.8rem')};
	position: relative;

	img {
		margin: auto;
		height: ${props => (props.isMobile ? '40rem' : '56.6rem')};
		width: ${props => (props.isMobile ? '34.3rem' : '136rem')};
		border-radius: 1.2rem;
		object-fit: cover;
	}
`;

const BannerTextContainer = styled.div`
	display: flex;
	flex-direction: column;
	position: absolute;
	top: ${({ isMobile }) => (isMobile ? '4.8rem' : '21rem')};
	left: ${({ isMobile }) => (isMobile ? 'unset' : '8rem')};
	width: 100%;
	${({ isMobile }) => isMobile && `align-items: center;`}
`;

const BannerHeading = styled.h1`
	color: ${colors.WHITE};
	margin: 0;
	${({ isMobile }) =>
		isMobile
			? `
			width: 80%;
			text-align: center;
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)}`
			: `
			max-width: 15.5em;
			${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_REGULAR)}`}
`;

const BannerSubHeading = styled.h2`
	margin-top: 0.8rem;
	color: ${colors.WHITE};
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};
	max-width: 30em;
`;

const StaticBanner = ({ banner, renderImage, pageType }) => {
	const { redirectUrl, imageUrl } = banner;
	const isMobile = !PlatformUtils.isDesktop();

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
					<BannerTextContainer isMobile={isMobile}>
						<BannerHeading isMobile={isMobile}>
							{strings.BANNER.HEADING}
						</BannerHeading>
						<Conditional if={!isMobile}>
							<BannerSubHeading>
								{strings.BANNER.SUBHEADING}
							</BannerSubHeading>
						</Conditional>
					</BannerTextContainer>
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
