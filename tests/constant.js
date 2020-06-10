const environment = process.env.NODE_ENV;

const getBaseHost = () => {
	switch (environment) {
		case 'PROD':
			return 'https://headout.com';
		case 'STAGE':
			return 'https://stage-headout.com';
		case 'TEST':
			return 'https://test-headout.com';
		default:
			return 'https://headout.com';
	}
};

const PERFORMANCE_CHECKS_URLS = [
	`${getBaseHost()}`,
	`${getBaseHost()}/cities/rome`,
];

module.exports = { PERFORMANCE_CHECKS_URLS };
