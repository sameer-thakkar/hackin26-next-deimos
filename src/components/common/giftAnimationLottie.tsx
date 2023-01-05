import { AnimationItem } from 'lottie-web';
import { useRef, useEffect } from 'react';

import { GIFT_ANIMATION } from 'Constants/holiday';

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

export default GiftAnimationLottie;
