import { useEffect, useRef } from 'react';
import type { AnimationItem } from 'lottie-web';

interface UseLottieAnimationProps {
	animationData: any;
	loop?: boolean;
	autoplay?: boolean;
	renderer?: 'svg' | 'canvas' | 'html';
	rendererSettings?: {
		preserveAspectRatio?: string;
	};
}

const useLottieAnimation = ({
	animationData,
	loop = true,
	autoplay = true,
	renderer = 'svg',
	rendererSettings = { preserveAspectRatio: 'xMidYMid' },
}: UseLottieAnimationProps) => {
	const lottieContainerRef = useRef<HTMLDivElement>(null);
	const lottieInstanceRef = useRef<AnimationItem | null>(null);

	useEffect(() => {
		if (!lottieContainerRef.current || lottieInstanceRef.current) {
			return;
		}

		import('lottie-web').then(lottie => {
			lottieInstanceRef.current = lottie.default.loadAnimation({
				container: lottieContainerRef.current!,
				renderer,
				rendererSettings,
				loop,
				autoplay,
				animationData,
			});
		});

		return () => {
			if (lottieInstanceRef.current) {
				lottieInstanceRef.current?.destroy();
				lottieInstanceRef.current = null;
			}
		};
	}, []);

	return lottieContainerRef;
};

export { useLottieAnimation };
