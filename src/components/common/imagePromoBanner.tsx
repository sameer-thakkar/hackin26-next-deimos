import { useRef } from 'react';
import { useSelector } from 'react-redux';
import Link from 'next/link';

import { css } from '@headout/pixie/css';

import { useAutoPlayingLottieAnimation } from 'Hooks/useAutoPlayingLottieAnimation';
import { getDeviceType } from 'Utils/stateUtils';

import { DEVICE_TYPE, DISNEY_PROMO_LOTTIE } from 'Constants/constants';

const promoWrapperStyles = css({
	background: 'semantic.surface.light.grey.3',
	cursor: 'pointer',
	rounded: 'radius.16',
	overflow: 'hidden',

	'@media only screen and (max-width: 768px)': {
		width: '[21.375rem]',
		height: '[26.14rem]',
	},

	'@media only screen and (min-width: 768px)': {
		height: '[25.0625rem]',
		width: '[75rem]',
	},
});

interface ImagePromoBannerProps {
	onBannerClick: React.MouseEventHandler<HTMLDivElement>;
}

const ImagePromoBanner = ({ onBannerClick }: ImagePromoBannerProps) => {
	const isMobile = useSelector(state => {
		const device = getDeviceType(state);
		return device === DEVICE_TYPE.MOBILE;
	});

	const lottieContainerRef = useRef<HTMLDivElement | null>(null);

	useAutoPlayingLottieAnimation({
		ref: lottieContainerRef,
		animationProperties: {
			loop: true,
			path: isMobile
				? DISNEY_PROMO_LOTTIE.MWEB
				: DISNEY_PROMO_LOTTIE.DWEB,
		},
	});

	return (
		<Link
			href={
				'/paris-disneyland-tickets/disneyland-paris-1-day-ticket-e-10209/'
			}
			passHref
		>
			<div className={promoWrapperStyles} onClick={onBannerClick}>
				<div ref={lottieContainerRef}></div>
			</div>
		</Link>
	);
};

export default ImagePromoBanner;
