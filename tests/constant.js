const environment = process.env.NODE_ENV;

const getBaseHost = () => {
	switch (environment) {
		case 'production':
			return 'https://headout.com';
		case 'stage':
			return 'https://stage-headout.com';
		case 'test':
			return 'https://test-headout.com';
		default:
			return 'https://test-headout.com';
	}
};

const LIGHTOUSE_BUILD_TOKEN =
	environment === 'production'
		? 'd765453e-4c8d-4797-b70c-ba84eff8b33c'
		: '4d2668d4-2542-4b96-a2de-8f16eeabb402';

const PERFORMANCE_CHECK_URLS = [
	`${getBaseHost()}`,
	`${getBaseHost()}/cities/rome`,
	`${getBaseHost()}/cities/new-york`,
	`${getBaseHost()}/category/312/top-of-the-rock`,
	`${getBaseHost()}/category/252/louvre-museum-tickets`,
	`${getBaseHost()}/tour/10144/italy/rome/skip-the-line-colosseum-tickets-with-arena-access`,
	`${getBaseHost()}/tour/3390/spain/barcelona/fc-barcelona-camp-nou-experience`,
	`${getBaseHost()}/pt/`,
];

module.exports = { PERFORMANCE_CHECK_URLS, LIGHTOUSE_BUILD_TOKEN };
