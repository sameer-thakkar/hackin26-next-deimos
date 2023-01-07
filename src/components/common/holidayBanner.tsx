import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@headout/fresh-aer';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import RenderOneOf from 'Components/common/renderOneOf';
import GiftAnimationLottie from 'Components/common/giftAnimationLottie';
import DesktopBanner from 'Components/desktop/timerBanner';
import DesktopPopup from 'Components/desktop/timerPopup';
import MobileBanner from 'Components/mobile/timerBanner';
import MobilePopup from 'Components/mobile/timerPopup';

import { HolidayBannerShadowGifts } from 'Assets/svg/banner';

import useOnScreen from 'Hooks/useOnScreen';

import PlatformUtils from 'Utils/platformUtils';
import { trackEvent } from 'Utils/analytics';
import { getTomorrow } from 'Utils/dateUtils';
import { shouldShowHolidayBanner } from 'Utils/experiments/experimentUtils';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import { strings } from 'Constants/strings';
import { PAGE_TYPE } from 'Constants/constants';

import TYPE_LABELS from 'Static/typography/labels';

const BannerContainer = styled.div<{ currentPage: string }>`
	position: relative;

	${({ currentPage }) => {
		switch (currentPage) {
			case PAGE_TYPE.COLLECTION:
				return `max-width: 120rem;
						min-width: 100rem;
						display: flex;
						margin: 4.8rem auto 2rem auto;
						flex-direction: column;
						width: 100%;`;
			case PAGE_TYPE.CITY:
				return ``;
			case PAGE_TYPE.HOME:
			default:
				return `margin-bottom: 4.8rem;`;
		}
	}}

	@media (max-width: 768px) {
		width: calc(100vw - 4.8rem);
		margin: 2.4rem 0;

		${({ currentPage }) => {
			switch (currentPage) {
				case PAGE_TYPE.COLLECTION:
					return `max-width: auto;
							min-width: auto;
							margin-bottom: 2.4rem;`;
				case PAGE_TYPE.CITY:
				case PAGE_TYPE.HOME:
				default:
					return `margin-left: 2.4rem;
							margin-bottom: 4.8rem;`;
			}
		}}
	}
`;

const MainContentContainer = styled.div`
	background: #f3e9ff;
	border-radius: 12px;
	height: 184px;
	position: relative;

	@media (max-width: 768px) {
		height: 280px;
		overflow: hidden;
	}
`;

const TextAndCTAContainer = styled.div`
	display: flex;
	flex-direction: column;
	align-items: start;

	position: absolute;
	left: 48px;
	top: 25px;

	h1 {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
		margin-bottom: 4px;
	}

	h2 {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
		margin-bottom: 12px;
	}

	@media (max-width: 768px) {
		top: 24px;
		left: 16px;
		width: calc(100vw - 4.8rem - 32px);

		h1 {
			font-size: 18px;
		}

		h2 {
			font-size: 14px;
		}
	}
`;

const ShadowGiftsContainer = styled.span`
	position: absolute;
	bottom: 0;
	right: 0;
	border-bottom-right-radius: 12px;
	overflow: hidden;

	@media (max-width: 768px) {
		border-bottom-left-radius: 12px;
	}
`;

const LottieContainer = styled.div`
	position: absolute;
	bottom: 0;
	right: 120px;
	height: 216px;
	width: 255px;
	pointer-events: none;

	@media (max-width: 768px) {
		right: 24px;
		height: 185px;
		width: 218px;
	}
`;

const ConditionsContainer = styled.span`
	position: absolute;
	left: 48px;
	bottom: 7px;
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_XS)};
	font-size: 10px !important;
	color: #888888;
	line-height: 1.6 !important;

	@media (max-width: 768px) {
		position: relative;
		left: 0;
		top: 6px;
	}
`;

type Props = {
	couponCode: string;
	query: { bi?: string; id?: string };
	currentPage: string;
	className?: string;
};

const HolidayBanner = ({
	couponCode,
	query,
	currentPage,
	className,
}: Props) => {
	const [tracked, setTracked] = useState(false);
	const [showTimerBanner, toggleTimerBannerVisibility] = useState(false);
	const [showTimerPopup, toggleTimerPopupVisibility] = useState(false);
	const [showBanner, toggleBannerVisibility] = useState(false);

	const ref = useRef<HTMLDivElement>();

	const isOnScreen = useOnScreen({ ref });

	const isBannerVisible = useMemo(
		() =>
			shouldShowHolidayBanner({
				query,
				currentPage,
				couponCode,
			}),
		[query, currentPage, couponCode],
	);

	useEffect(() => {
		toggleBannerVisibility(isBannerVisible);
	}, [isBannerVisible]);

	useEffect(() => {
		if (!tracked && isOnScreen) {
			trackEvent({
				eventName: ANALYTICS_EVENTS.HOLIDAY_BANNER.VIEWED,
			});
			setTracked(true);
		}
	}, [isOnScreen]);

	const isDesktop = PlatformUtils.isDesktop();

	const info = {
		c: 'ABCDEF',
		t: strings.HOLIDAY_DISCOUNT_BANNER.TITLE,
		d: getTomorrow(),
		type: 'COUPON',
		tnc: strings.HOLIDAY_DISCOUNT_BANNER.CONDITIONS,
		desc: strings.HOLIDAY_DISCOUNT_BANNER.SUBTEXT,
		isValid: true,
		openModal: true,
	};

	const onClick = () => {
		trackEvent({ eventName: ANALYTICS_EVENTS.HOLIDAY_BANNER.CLICKED });
		toggleTimerBannerVisibility(true);
		toggleTimerPopupVisibility(true);
	};

	if (!couponCode || !showBanner) return null;

	return (
		<BannerContainer className={className} currentPage={currentPage}>
			<MainContentContainer ref={ref}>
				<ShadowGiftsContainer>
					<HolidayBannerShadowGifts />
				</ShadowGiftsContainer>
				<TextAndCTAContainer>
					<h1>{info.t}</h1>
					<h2>{info.desc}</h2>
					<Button
						title={strings.HOLIDAY_DISCOUNT_BANNER.UNLOCK_CODE}
						onPress={onClick}
					/>
				</TextAndCTAContainer>
				<LottieContainer>
					<GiftAnimationLottie />
				</LottieContainer>
			</MainContentContainer>
			<ConditionsContainer>*{info.tnc}</ConditionsContainer>
			<Conditional if={showTimerBanner}>
				<RenderOneOf
					positionalConditions={[isDesktop, !isDesktop]}
					noDefault={true}
				>
					<DesktopBanner
						bannerInfo={{ ...info, c: couponCode }}
						onTimerBannerClose={() =>
							toggleTimerBannerVisibility(false)
						}
						lightBanner
					/>
					<MobileBanner
						bannerInfo={{
							...info,
							c: couponCode,
							type: '',
						}}
						setShowTimerPopUp={toggleTimerPopupVisibility}
						pageNode={ref.current}
					/>
				</RenderOneOf>
			</Conditional>
			<Conditional if={showTimerPopup}>
				<RenderOneOf
					positionalConditions={[isDesktop, !isDesktop]}
					noDefault={true}
				>
					<DesktopPopup
						bannerInfo={{ ...info, c: couponCode }}
						onPopUpClose={() => toggleTimerPopupVisibility(false)}
					/>
					<MobilePopup
						bannerInfo={{ ...info, c: couponCode }}
						setShowTimerPopUp={toggleTimerPopupVisibility}
						onPopUpClose={() => toggleTimerPopupVisibility(false)}
					/>
				</RenderOneOf>
			</Conditional>
		</BannerContainer>
	);
};

export default HolidayBanner;
