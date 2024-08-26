import { useCallback, useEffect, useState } from 'react';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const useAddToCartAnimation = () => {
	const [isCollapsed, setIsCollapsed] = useState(false);
	const [showGreenStrip, setShowGreenStrip] = useState(false);
	const [isToastAnimationShown, setIsToastAnimationShown] = useState(false);

	const triggerAnimations = useCallback(async (onComplete?: () => void) => {
		requestAnimationFrame(async () => {
			setIsCollapsed(true);
			await delay(300);
			setShowGreenStrip(true);
			await delay(1500);
			setIsToastAnimationShown(true);
			await delay(400);

			onComplete?.();
		});
	}, []);

	useEffect(() => {
		return () => {
			setIsCollapsed(false);
			setShowGreenStrip(false);
			setIsToastAnimationShown(false);
		};
	}, []);

	return {
		triggerAnimations,
		isCollapsed,
		showGreenStrip,
		isToastAnimationShown,
	};
};
