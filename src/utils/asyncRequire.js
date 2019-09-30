import LogUtils from './logUtils';

const asyncRequire = path => {
	try {
		// eslint-disable-next-line import/no-dynamic-require
		require(`${path}`);
	} catch (error) {
		LogUtils.error('Fullscreen mode is not supported');
	}
};

export default asyncRequire;
