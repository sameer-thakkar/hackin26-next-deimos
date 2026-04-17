import React, { forwardRef } from 'react';

const Lottie = forwardRef<HTMLDivElement, Record<string, unknown>>((_, ref) => (
	<div ref={ref} />
));

Lottie.displayName = 'ServerLottie';

export const useLottie = () => ({
	View: <div />,
	play: () => {},
	stop: () => {},
	pause: () => {},
	setSpeed: () => {},
	goToAndPlay: () => {},
	goToAndStop: () => {},
	destroy: () => {},
});

export const useLottieInteractivity = () => <div />;
export const LottiePlayer = () => null;
export default Lottie;
