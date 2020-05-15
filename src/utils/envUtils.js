class EnvUtils {
	static isDevelopmentEnvironment() {
		return process.env.PROCESS_ENV === 'development';
	}

	static isTestingEnvironment() {
		return (
			process.env.PROCESS_ENV === 'test' ||
			process.env.PROCESS_ENV === 'stage'
		);
	}

	static isProductionEnvironment() {
		return process.env.PROCESS_ENV === 'production';
	}

	static isServer() {
		return !process.browser;
	}

	static isTestingViaJest() {
		return !!process.env.IS_JEST;
	}
}

export default EnvUtils;
