import { MutableRefObject, useEffect, useRef } from 'react';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'reac... Remove this comment to see the full error message
import Slider from 'react-slick';

import { SLIDERS_Y_AXIS_SCROLL_MIN_THRESHOLD } from 'Constants/constants';

type SlickSliderTypes = {
	sliderRef: MutableRefObject<any>;
	props?: Object;
	children: React.ReactNode;
};

// Workaround to Fix: https://github.com/vercel/next.js/issues/4957
const SlickSlider = ({ sliderRef, ...props }: SlickSliderTypes) => {
	const yPosRef = useRef(null);

	useEffect(() => {
		if (!sliderRef.current) return;
		const { innerSlider } = sliderRef.current ?? {};
		if (!innerSlider) return;

		const trackListElement = innerSlider.list;

		const touchMoveCallback = (event: any) => {
			const yPos = yPosRef.current;
			if (!yPos || !sliderRef.current) return;
			const currentY = event.touches[0].clientY;
			const yDiff = Math.abs(yPos - currentY);

			if (yDiff <= SLIDERS_Y_AXIS_SCROLL_MIN_THRESHOLD) {
				event.preventDefault();
			}
		};

		const touchStartCallback = (event: any) => {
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
