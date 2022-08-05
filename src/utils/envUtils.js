export const isDevelopmentEnvironment = () => {
	return process.env.NEXT_PUBLIC_NODE_ENV === 'development';
};

export const isOnDemandEnv = () => {
	return process.env.NEXT_PUBLIC_NODE_ENV === 'ondemand';
};

export const isTestingEnvironment = () => {
	return (
		process.env.NEXT_PUBLIC_NODE_ENV === 'test' ||
		process.env.NEXT_PUBLIC_NODE_ENV === 'stage'
	);
};

export const isProductionEnvironment = () => {
	return process.env.NEXT_PUBLIC_NODE_ENV === 'production';
};

export const getProductionEnvironmentName = () => {
	switch (process.env.NEXT_PUBLIC_NODE_ENV) {
		case 'test':
			return 'Test-Deimos';
		case 'development':
			return 'Localhost-Deimos';
		case 'production':
			return 'Production-Deimos';
		default:
			return '';
	}
};

export const isServer = () => {
	return !process.browser;
};

export const isTestingViaJest = () => {
	return !!process.env.IS_JEST;
};
