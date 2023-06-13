import { MutableRefObject, useEffect, useRef } from 'react';
import Slider from 'react-slick';

import {
	SLIDERS_X_AXIS_SCROLL_MIN_THRESHOLD,
	SLIDERS_Y_AXIS_SCROLL_MIN_THRESHOLD,
} from 'Constants/constants';

type SlickSliderTypes = {
	sliderRef: MutableRefObject<any>;
	props?: Object;
	children: React.ReactNode;
};

// Workaround to Fix: https://github.com/vercel/next.js/issues/4957
const SlickSlider = ({ sliderRef, ...props }: SlickSliderTypes) => {
	const xPosRef = useRef(null);
	const yPosRef = useRef(null);

	useEffect(() => {
		if (!sliderRef.current) return;
		const { innerSlider } = sliderRef.current ?? {};
		if (!innerSlider) return;

		const trackListElement = innerSlider.list;

		const touchMoveCallback = (event: any) => {
			const xPos = yPosRef.current;
			const yPos = xPosRef.current;

			if (!xPos || !yPos || !sliderRef.current) return;

			const { clientX: currentX, clientY: currentY } = event.touches[0];
			const xDiff = Math.abs(xPos - currentX);
			const yDiff = Math.abs(yPos - currentY);

			if (
				xDiff > SLIDERS_X_AXIS_SCROLL_MIN_THRESHOLD &&
				yDiff < SLIDERS_Y_AXIS_SCROLL_MIN_THRESHOLD
			) {
				event.preventDefault();
			}
		};

		const touchStartCallback = (event: any) => {
			xPosRef.current = event.touches[0].clientX;
			yPosRef.current = event.touches[0].clientY;
		};

		trackListElement.addEventListener('touchmove', touchMoveCallback);
		trackListElement.addEventListener('touchstart', touchStartCallback);

		return () => {
			trackListElement.removeEventListener(
				'touchmove',
				touchMoveCallback,
			);
			trackListElement.removeEventListener(
				'touchstart',
				touchStartCallback,
			);
		};
	}, [sliderRef]);

	return <Slider {...props} ref={sliderRef} />;
};

export default SlickSlider;
