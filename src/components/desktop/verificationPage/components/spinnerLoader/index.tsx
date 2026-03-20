import { useEffect, useRef } from 'react';
import type { AnimationItem } from 'lottie-web';

import { loaderWrapperStyles } from 'Components/desktop/verificationPage/styles';

import LoaderLottie from 'Assets/lottie/loader.json';

type SpinnerLoaderProps = {
	isVisible?: boolean;
};

export const SpinnerLoader = ({ isVisible = true }: SpinnerLoaderProps) => {
	const lottieContainerRef = useRef<HTMLDivElement | null>(null);
	const animationRef = useRef<AnimationItem | null>(null);

	useEffect(() => {
		if (!isVisible || !lottieContainerRef.current) return;

		import(/* webpackChunkName: "lottie-web" */ 'lottie-web')
			.then(lottieWebInstance => {
				if (!lottieContainerRef.current) return;
				animationRef.current = lottieWebInstance.default.loadAnimation({
					animationData: LoaderLottie,
					autoplay: true,
					loop: true,
					container: lottieContainerRef.current,
					renderer: 'svg',
					rendererSettings: {
						preserveAspectRatio: 'xMidYMid meet',
					},
				});
			})
			.catch(() => {
				// Silently handle import failure — spinner animation won't render
			});

		return () => {
			animationRef.current?.destroy();
			animationRef.current = null;
		};
	}, [isVisible]);

	if (!isVisible) return null;

	return (
		<div className={loaderWrapperStyles}>
			<div ref={lottieContainerRef} style={{ width: 64, height: 64 }} />
		</div>
	);
};
