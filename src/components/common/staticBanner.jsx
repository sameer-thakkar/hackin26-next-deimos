import React from 'react';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components */
import Image from 'Components/common/image';
import Conditional from 'Components/common/conditional';
import UniversalSearchStrip from 'Components/common/universalSearchStrip';

/* Utils */
import { getBannerDimensions } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';

/* Labels, Constants */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';
import { strings } from 'Constants/strings';
import { VARIANTS } from 'Constants/experiments';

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
	z-index: 1;
	${({ isMobile }) => isMobile && `align-items: center;`}

	${({ $isTreatment }) =>
		$isTreatment &&
		`
		top: 10rem;
	`};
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

const SliderImageWrapper = styled.div`
	display: flex;
	height: 100%;
	width: 100%;
`;

const StaticBanner = ({ banner, renderImage, pageType, searchBarProps }) => {
	const { redirectUrl, imageUrl } = banner;
	const isMobile = !PlatformUtils.isDesktop();

	const { height, width } = getBannerDimensions(pageType, isMobile) ?? {};
	const { searchAdoptionExperimentVariant } = searchBarProps ?? {};
	const isTreatment =
		searchAdoptionExperimentVariant === VARIANTS.SEARCH_ADOPTION_TREATMENT;
	return (
		<StaticBannerStyled isMobile={isMobile}>
			<SliderImageWrapper
				as={redirectUrl ? 'a' : 'div'}
				href={redirectUrl ? redirectUrl : null}
				rel={redirectUrl ? 'noreferrer noopener' : null}
				target={redirectUrl ? '_blank' : null}
			>
				<BannerTextContainer
					isMobile={isMobile}
					$isTreatment={isTreatment}
				>
					<BannerHeading isMobile={isMobile}>
						{strings.BANNER.HEADING}
					</BannerHeading>
					<Conditional if={!isMobile}>
						<BannerSubHeading>
							{strings.BANNER.SUBHEADING}
						</BannerSubHeading>
					</Conditional>
					<Conditional if={!isMobile && isTreatment}>
						<UniversalSearchStrip {...searchBarProps} />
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
