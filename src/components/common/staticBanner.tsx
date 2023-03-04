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
	width: 136rem;
	height: 56.6rem;
	margin: auto;
	margin-top: 0.8rem;
	position: relative;

	img {
		margin: auto;
		width: 136rem;
		height: 56.6rem;
		border-radius: 1.2rem;
		object-fit: cover;
	}

	@media (max-width: 768px) {
		width: 34.3rem;
		height: 40rem;
		margin-top: 0.4rem;

		img {
			height: 40rem;
			width: 34.3rem;
		}
	}
`;

const BannerTextContainer = styled.div`
	display: flex;
	flex-direction: column;
	position: absolute;
	top: 21rem;
	left: 8rem;
	width: 100%;
	z-index: 1;

	@media (max-width: 768px) {
		top: 4.8rem;
		left: unset;
		align-items: center;
	}
`;

const BannerHeading = styled.h1`
	color: ${colors.WHITE};
	margin: 0;
	max-width: 55.8rem;
	${getFontDetailsByLabel(TYPE_LABELS.DISPLAY_REGULAR)}

	@media (max-width: 768px) {
		width: 80%;
		text-align: center;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)}
	}
`;

const BannerSubHeading = styled.h2`
	margin-top: 0.8rem;
	color: ${colors.WHITE};
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};
	max-width: 30em;
`;

const SliderImageWrapper = styled.div`
	display: flex;
	height: 100%;
	width: 100%;
`;

type Props = {
	banner: { redirectUrl: string; imageUrl: string };
	renderImage: boolean;
	pageType: string;
};

const StaticBanner = ({ banner, renderImage, pageType }: Props) => {
	const { redirectUrl, imageUrl } = banner;
	const isMobile = !PlatformUtils.isDesktop();

	const { height, width } = getBannerDimensions(pageType, isMobile) ?? {};
	return (
		<StaticBannerStyled>
			<SliderImageWrapper
				as={redirectUrl ? 'a' : 'div'}
				href={redirectUrl ? redirectUrl : null}
				rel={redirectUrl ? 'noreferrer noopener' : null}
				target={redirectUrl ? '_blank' : null}
			>
				<BannerTextContainer>
					<BannerHeading>{strings.BANNER.HEADING}</BannerHeading>
					<Conditional if={!isMobile}>
						<BannerSubHeading>
							{strings.BANNER.SUBHEADING}
						</BannerSubHeading>
					</Conditional>
				</BannerTextContainer>
				<Image
					src={imageUrl}
					height={height}
					width={width}
					priority={renderImage}
					alt={strings.BANNER.HEADING}
					layout={'fill'}
				/>
			</SliderImageWrapper>
		</StaticBannerStyled>
	);
};

export default StaticBanner;
