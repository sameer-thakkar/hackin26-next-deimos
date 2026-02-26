import { useRef } from 'react';
import { useSelector } from 'react-redux';
import Link from 'next/link';

import Image from 'Components/common/image';
import RenderOneOf from 'Components/common/renderOneOf';

import { useAutoPlayingLottieAnimation } from 'Hooks/useAutoPlayingLottieAnimation';
import { isLottieUrl } from 'Utils/imageUtils';
import { getDeviceType } from 'Utils/stateUtils';

import { DEVICE_TYPE, HOMEPAGE_PROMO_BANNER } from 'Constants/constants';

import { promoImageStyles, promoWrapperStyles } from './styles';
import type { THomepagePromoBannerProps } from './types';

const IMAGE_DIMENSIONS = {
	MWEB: { width: 656, height: 800 },
	DWEB: { width: 1200, height: 314 },
};

const HomepagePromoBanner = ({ onBannerClick }: THomepagePromoBannerProps) => {
	const isMobile = useSelector(state => {
		const device = getDeviceType(state);
		return device === DEVICE_TYPE.MOBILE;
	});

	const assetUrl = isMobile
		? HOMEPAGE_PROMO_BANNER.MWEB
		: HOMEPAGE_PROMO_BANNER.DWEB;

	const isLottie = isLottieUrl(assetUrl);

	const imageDimensions = isMobile
		? IMAGE_DIMENSIONS.MWEB
		: IMAGE_DIMENSIONS.DWEB;

	const lottieContainerRef = useRef<HTMLDivElement | null>(null);

	useAutoPlayingLottieAnimation({
		ref: lottieContainerRef,
		additionalAnimationLoadingCondition: isLottie,
		animationProperties: {
			loop: true,
			path: assetUrl,
		},
	});

	return (
		<Link
			href={HOMEPAGE_PROMO_BANNER.HREF}
			target={isMobile ? '_self' : '_blank'}
			className={promoWrapperStyles}
			onClick={onBannerClick}
		>
			<RenderOneOf positionalConditions={[isLottie, !isLottie]}>
				<div ref={lottieContainerRef}></div>
				<Image
					className={promoImageStyles}
					src={assetUrl}
					alt={HOMEPAGE_PROMO_BANNER.ALT_TEXT}
					enhance
					{...imageDimensions}
				/>
			</RenderOneOf>
		</Link>
	);
};

export default HomepagePromoBanner;
