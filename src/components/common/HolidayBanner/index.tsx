import { useEffect, useRef, useState } from 'react';
import { Button } from '@headout/fresh-aer';
import { AnimationItem } from 'lottie-web';

import {
	BannerContainer,
	ShadowGiftsContainer,
	TextAndCTAContainer,
	LottieContainer,
	ConditionsContainer,
	MainContentContainer,
} from './styled';
import Conditional from '../conditional';
import DesktopBanner from 'Components/desktop/timerBanner';
import DesktopPopup from 'Components/desktop/timerPopup';
import MobileBanner from 'Components/mobile/timerBanner';
import MobilePopup from 'Components/mobile/timerPopup';

import PlatformUtils from 'Utils/platformUtils';
import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import { GIFT_ANIMATION } from 'Constants/holiday';
import { strings } from 'Constants/strings';
import useOnScreen from 'Hooks/useOnScreen';
import { element } from 'prop-types';

const ShadowGifts = () => {
	return (
		<svg
			width='508'
			height='137'
			viewBox='0 0 508 137'
			fill='none'
			xmlns='http://www.w3.org/2000/svg'
		>
			<path
				d='M485.471 79.2028V39.1448H488.949V27.9086H473.337H473.182C473.298 27.3699 473.491 26.5618 473.685 25.3689C473.762 24.7917 473.878 24.099 473.994 23.2909C474.264 21.2515 474.535 17.0187 473.685 12.8243C472.68 7.70644 469.975 2.66552 463.599 1.742C452.354 0.125826 437.515 21.2515 436.664 22.4829V21.4824C436.664 21.4824 421.169 -1.10554 409.614 0.58759C398.021 2.24224 398.64 17.5959 399.219 22.1365C399.838 26.6387 400.34 27.7162 400.34 27.7162H401.461C401.461 27.7162 401.615 27.8316 401.692 27.8701H385.617L385.501 39.1448H389.211L388.94 73.5462C386.235 69.7751 372.787 51.9203 362.431 53.421C350.838 55.0756 351.456 70.4293 352.036 74.9699C352.345 77.0479 352.577 78.3562 352.77 79.2028H199.55V93.3635H143.672C141.701 91.2471 138.88 89.9388 135.788 89.9388C132.697 89.9388 129.876 91.2856 127.905 93.3635H47.2955V105.446H13.0537C5.84433 105.446 0 111.291 0 118.5C-2.78232 118.5 -21.644 104.061 -23.8466 105.446H-180.699V137H598V79.2412H485.471V79.2028Z'
				fill='#E6CCFF'
			/>
		</svg>
	);
};

const GiftAnimationLottie = () => {
	const lottieWebAnimationItemRef = useRef<AnimationItem>(null),
		lottieContainerRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		import('lottie-web').then(lottieWebInstance => {
			lottieWebAnimationItemRef.current =
				lottieWebInstance.default.loadAnimation({
					autoplay: true,
					loop: true,
					path: GIFT_ANIMATION,
					container: lottieContainerRef.current,
				});
		});
	}, []);

	return <div ref={lottieContainerRef} />;
};

const getTomorrow = () => {
	const today = new Date();
	today.setHours(0);
	today.setMinutes(0);
	today.setSeconds(0);
	return today.setDate(today.getDate() + 1);
};

const HolidayBanner = () => {
	const [couponCode, setCouponCode] = useState('');
	const [tracked, setTracked] = useState(false);
	const [show, setShow] = useState(false);
	const [showBanner, setShowBanner] = useState(false);
	const [showPopup, setShowPopup] = useState(false);

	const ref = useRef<HTMLDivElement>();

	const isOnScreen = useOnScreen({ ref });

	useEffect(() => {
		if (!tracked && isOnScreen) {
			trackEvent({
				eventName: ANALYTICS_EVENTS.HOLIDAY_BANNER.VIEWED,
			});
			setTracked(true);
		}
	}, [isOnScreen]);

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

	useEffect(() => {
		let flag = true;

		// the api call check
		fetch(
			process.env.NEXT_PUBLIC_API_CDN_BASE_URL +
				'/api/v1/getHoliday22coupon',
		)
			.then(res => res.json())
			.then(data => {
				if (
					data.couponCode &&
					data.couponCode !== 'No coupon available'
				)
					setCouponCode(data.couponCode);
				else flag = false;
			})
			.catch(_e => {
				flag = false;
			});

		// testing for bi
		const { href } = window.location;
		const biExists = new URL(href).searchParams.has('bi');
		if (biExists) flag = false;

		// finally
		if (flag) setShow(true);
	}, []);

	const onClick = () => {
		trackEvent({ eventName: ANALYTICS_EVENTS.HOLIDAY_BANNER.CLICKED });
		setShowBanner(true);
		setShowPopup(true);
	};

	return (
		show &&
		couponCode && (
			<BannerContainer>
				<MainContentContainer ref={ref}>
					<ShadowGiftsContainer>
						<ShadowGifts />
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
				<Conditional if={showBanner}>
					<Conditional if={PlatformUtils.isDesktop()}>
						<DesktopBanner
							bannerInfo={{ ...info, c: couponCode }}
							onTimerBannerClose={() => setShowBanner(false)}
						/>
					</Conditional>
					<Conditional if={!PlatformUtils.isDesktop()}>
						<MobileBanner
							bannerInfo={{ ...info, c: couponCode }}
							onTimerBannerClose={() => setShowBanner(false)}
						/>
					</Conditional>
				</Conditional>
				<Conditional if={showPopup}>
					<Conditional if={PlatformUtils.isDesktop()}>
						<DesktopPopup
							bannerInfo={{ ...info, c: couponCode }}
							setShowTimerPopUp={setShowPopup}
							onPopUpClose={() => setShowPopup(false)}
						/>
					</Conditional>
					<Conditional if={!PlatformUtils.isDesktop()}>
						<MobilePopup
							bannerInfo={{ ...info, c: couponCode }}
							setShowTimerPopUp={setShowPopup}
							onPopUpClose={() => setShowPopup(false)}
						/>
					</Conditional>
				</Conditional>
			</BannerContainer>
		)
	);
};

export default HolidayBanner;
