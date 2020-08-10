export const isDevelopmentEnvironment = () => {
	return process.env.NEXT_PUBLIC_NODE_ENV === 'development';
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

export const isServer = () => {
	return !process.browser;
};

export const isTestingViaJest = () => {
	return !!process.env.IS_JEST;
};
