class EnvUtils {
	static isDevelopmentEnvironment() {
		return process.env.NEXT_PUBLIC_NODE_ENV === 'development';
	}

	static isTestingEnvironment() {
		return (
			process.env.NEXT_PUBLIC_NODE_ENV === 'test' ||
			process.env.NEXT_PUBLIC_NODE_ENV === 'stage'
		);
	}

	static isProductionEnvironment() {
		return process.env.NEXT_PUBLIC_NODE_ENV === 'production';
	}

	static isServer() {
		return !process.browser;
	}

	static isTestingViaJest() {
		return !!process.env.IS_JEST;
	}
}

export default EnvUtils;
