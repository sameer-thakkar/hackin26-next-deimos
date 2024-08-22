const lottie = {
	loadAnimation: jest.fn().mockReturnValue({
		play: jest.fn(),
		stop: jest.fn(),
		pause: jest.fn(),
		setSpeed: jest.fn(),
		setDirection: jest.fn(),
		destroy: jest.fn(),
		addEventListener: jest.fn(),
		removeEventListener: jest.fn(),
	}),
};

export default lottie;
