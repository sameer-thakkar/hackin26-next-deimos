import { useRef } from 'react';
import { useSelector } from 'react-redux';
import Link from 'next/link';

import { css } from '@headout/pixie/css';

import { useAutoPlayingLottieAnimation } from 'Hooks/useAutoPlayingLottieAnimation';
import { getExperiencePageUrl } from 'Utils/productUtils';
import { getDeviceType } from 'Utils/stateUtils';

import { DEVICE_TYPE, MANDAI_PROMO_LOTTIE } from 'Constants/constants';

const promoWrapperStyles = css({
	background: 'semantic.surface.light.grey.3',
	cursor: 'pointer',
	rounded: 'radius.16',
	overflow: 'hidden',

	'@media only screen and (max-width: 768px)': {
		height: '25rem',
		width: '20.4375rem',
	},

	'@media only screen and (min-width: 768px)': {
		height: '18.75rem',
		width: '75rem',
	},
});

interface ImagePromoBannerProps {
	onBannerClick: React.MouseEventHandler<HTMLDivElement>;
}

const EXPERIENCE_URL = getExperiencePageUrl({
	id: 7616,
	lang: 'en',
});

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
				? MANDAI_PROMO_LOTTIE.MWEB
				: MANDAI_PROMO_LOTTIE.DWEB,
		},
	});

	return (
		<Link href={EXPERIENCE_URL} passHref>
			<div className={promoWrapperStyles} onClick={onBannerClick}>
				<div ref={lottieContainerRef}></div>
			</div>
		</Link>
	);
};

export default ImagePromoBanner;
