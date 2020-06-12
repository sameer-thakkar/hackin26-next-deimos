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
	`${getBaseHost()}/cities/london`,
	`${getBaseHost()}/cities/dubai`,
	`${getBaseHost()}/tour/3031/united-kingdom/london/the-phantom-of-the-opera`,
	`${getBaseHost()}/tour/7563/spain/barcelona/park-guell-timed-entry-ticket`,
	`${getBaseHost()}/tour/6732/italy/rome/skip-the-line-tickets-to-the-vatican-museums-and-sistine-chapel`,
	`${getBaseHost()}/tour/2397/united-arab-emirates/dubai/burj-khalifa-at-the-top-desert-safari-combo`,
	`${getBaseHost()}/category/327/sagrada-familia-in-barcelona`,
	`${getBaseHost()}/category/24/broadway`,
	`${getBaseHost()}/category/158/burj-khalifa`,
	`${getBaseHost()}/pt/`,
];

module.exports = { PERFORMANCE_CHECK_URLS, LIGHTOUSE_BUILD_TOKEN };
