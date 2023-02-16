import React, { useEffect } from 'react';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import LH3 from 'Components/common/localizedTags/localizedHeading3';
import LP from 'Components/common/localizedTags/localizedParagraph';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { trackEvent } from 'Utils/analytics';
import { getOfferBannerInfo } from 'Utils/productUtils';
import { WANDERFEST } from 'Constants/constants';
import { strings } from 'Constants/strings';
import { ChevronRight } from 'Assets/svg/productCard';
import {
	WanderfestDesktopBannerLogo,
	WanderfestMobileBannerLogo,
} from 'Assets/svg/wanderfest';
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

const BannerWrapper = styled.div`
	width: 100%;
	display: grid;
	border-radius: 8px;
	padding: 2.4rem 2rem;
	background-color: ${colors.GREY.FLOATING};
	margin-bottom: 4.8rem;
	grid-template-areas: 'textcontent logo' 'textcontent cta';
	grid-template-rows: 2fr 1fr;
	grid-template-columns: auto 24rem;

	a {
		display: contents;
	}

	@media (max-width: 768px) {
		padding: 2rem 1.6rem;
		margin: 2.4rem 0;
		grid-template-areas: 'textcontent textcontent' 'logo cta';
		grid-template-rows: auto auto;
		grid-template-columns: min-content auto;
	}
`;

const BannerText = styled.div`
	grid-area: textcontent;
	padding-right: 2.8rem;
	border-right: 1px solid ${colors.PURPS_LEVEL[15]};

	h3 {
		width: 96%;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
		color: ${colors.GREY.G2};
	}

	p {
		width: 96%;
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		color: ${colors.GREY.G3};
		margin-top: 0.4rem;
	}

	@media (max-width: 768px) {
		padding-right: 0;
		border-right: none;
		border-bottom: 1px solid ${colors.PURPS_LEVEL[15]};
		padding-bottom: 1.6rem;
		margin-bottom: 1.6rem;

		h3 {
			width: 100%;
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
		}

		p {
			width: 100%;
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
		}
	}
`;

const BannerLogo = styled.div`
	grid-area: logo;

	@media (min-width: 768px) {
		padding-left: 3.2rem;
		align-self: end;
		margin-bottom: 0.4rem;
	}
`;

const BannerCTA = styled.div`
	grid-area: cta;
	display: flex;
	align-items: baseline;
	padding-left: 3.2rem;

	span.block {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${colors.PURPS};
	}

	svg {
		width: 1.2rem;
		height: 1.2rem;
		transform: translateY(1.5px);
		margin-left: 0.2rem;

		path {
			stroke: ${colors.PURPS};
		}
	}

	@media (max-width: 768px) {
		align-self: center;
		justify-self: end;
		padding-left: 0;
	}

	@media (min-width: 768px) {
		margin-top: 0.4rem;
	}
`;

const WanderfestProductBanner = ({ offerType, isMobile }) => {
	useEffect(() => {
		trackEvent({
			eventName: 'Wanderfest Banner Viewed',
			'Banner Type': offerType,
		});
	}, [offerType]);

	const trackCTAClick = () => {
		trackEvent({
			eventName: 'Wanderfest Banner CTA Clicked',
			'Banner Type': offerType,
		});
	};

	const bannerInfo = getOfferBannerInfo(offerType);

	if (!bannerInfo) return null;

	return (
		<BannerWrapper>
			<BannerText>
				<LH3>{bannerInfo.HEADING}</LH3>
				<LP className='block'>{bannerInfo.SUB_TEXT}</LP>
			</BannerText>
			<BannerLogo>
				{!isMobile ? (
					<WanderfestDesktopBannerLogo />
				) : (
					<WanderfestMobileBannerLogo />
				)}
			</BannerLogo>
			<a
				target={'_blank'}
				href={WANDERFEST.LANDING_PAGE_URL}
				rel='noreferrer'
			>
				<BannerCTA onClick={trackCTAClick}>
					<LSpan className='block'>
						{strings.WANDERFEST.EXPLORE_MORE_OFFERS}
					</LSpan>
					<ChevronRight />
				</BannerCTA>
			</a>
		</BannerWrapper>
	);
};

export default WanderfestProductBanner;
