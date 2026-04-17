const noop = () => {};

const createAnimation = () => ({
	play: noop,
	pause: noop,
	stop: noop,
	destroy: noop,
	setSpeed: noop,
	goToAndPlay: noop,
	goToAndStop: noop,
	isLoaded: false,
	addEventListener: noop,
	removeEventListener: noop,
	getDuration: () => 0,
	totalFrames: 0,
	currentFrame: 0,
	isPaused: true,
	setDirection: noop,
	setSubframe: noop,
});

const lottieWeb = {
	loadAnimation: () => createAnimation(),
	destroy: noop,
	stop: noop,
	play: noop,
	pause: noop,
	setSpeed: noop,
};

export const LottiePlayer = lottieWeb;
export default lottieWeb;
