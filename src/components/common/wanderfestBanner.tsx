import React, { useEffect, useRef } from 'react';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import { COLORS } from '@headout/fresh-aer';
import LH3 from './localizedTags/localizedHeading3';
import LP from './localizedTags/localizedParagraph';
import TYPE_LABELS from 'Static/typography/labels';
import { strings } from 'Constants/strings';
import { WANDERFEST } from 'Constants/constants';
import { trackEvent } from 'Utils/analytics';
import colors from 'Static/typography/colors';

const BannerWrapper = styled.div`
	position: relative;
	width: 100%;
	padding: 2.4rem 2rem;
	border-radius: 12px;
	color: ${colors.GREY_DS.G8};
	display: flex;
	flex-direction: column;
	gap: 2.4rem;
	background: #7402e6;

	@media (min-width: 768px) {
		border-radius: 8px;
		padding: 2rem 4rem;
		min-height: 114px;
		flex-direction: row;
		gap: 4rem;
		align-items: center;
	}

	h3 {
		color: ${colors.GREY_DS.G8};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)}

		@media (min-width: 768px) {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)}
		}
	}

	p {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)}
		margin-top: 0.4rem;

		@media (min-width: 768px) {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)}
			max-width: 40rem;
		}
	}

	button {
		color: ${colors.BRAND_COLORS.PURPS};
		margin-top: 1.6rem;
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_SMALL)}
		padding: 0.8rem 1.2rem;
		background-color: ${colors.PURPS_LEVEL_10};
		border-radius: 4px;
		max-width: fit-content;

		@media (min-width: 768px) {
			${getFontDetailsByLabel(TYPE_LABELS.BUTTON_SMALL)}
			margin-top: initial;
			position: absolute;
			top: 50%;
			right: 4.8rem;
			transform: translateY(-50%);
			padding: 0.8rem 1.4rem;
		}
	}
`;

const BannerLogo = styled.div`
	width: 20.4rem;
	height: 4.2rem;

	@media (min-width: 768px) {
		width: 11.4rem;
		height: 6.6rem;
	}
`;

const WanderfestBanner = ({ isMobile }) => {
	const lottieContainerRef = useRef(null);

	useEffect(() => {
		import('lottie-web').then(lottieWebInstance => {
			lottieWebInstance.default.loadAnimation({
				autoplay: true,
				loop: true,
				path: !isMobile
					? WANDERFEST.LOTTIE.LOGO.DESKTOP
					: WANDERFEST.LOTTIE.LOGO.MOBILE,
				container: lottieContainerRef.current,
			});
		});
	}, []);

	useEffect(() => {
		trackEvent({
			eventName: 'Wanderfest Banner Viewed',
		});
	}, []);

	const trackCTAClick = () => {
		trackEvent({
			eventName: 'Wanderfest Banner CTA Clicked',
		});
	};

	return (
		<a
			className={'block'}
			target={'_blank'}
			href={WANDERFEST.LANDING_PAGE_URL}
			rel='noreferrer'
		>
			<BannerWrapper onClick={trackCTAClick}>
				<BannerLogo ref={lottieContainerRef} />
				<div>
					<LH3>{strings.WANDERFEST.UAE_EXP_ON_SALE}</LH3>
					<LP className='block'>
						{strings.WANDERFEST.UNBELIEVABLE_DISCOUNTS}
					</LP>
					<button type='button'>
						{strings.WANDERFEST.SEIZE_THE_DEALS}
					</button>
				</div>
			</BannerWrapper>
		</a>
	);
};

export default WanderfestBanner;
