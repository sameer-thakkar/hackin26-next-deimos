/**
 * See https://www.npmjs.com/package/selenium-standalone for configuration details
 */
module.exports = {
	baseURL: 'https://selenium-release.storage.googleapis.com',
	version: '3.4.0',
	drivers: {
		chrome: {
			version: '2.29',
			arch: process.arch,
			baseURL: 'https://chromedriver.storage.googleapis.com',
		},
		firefox: {
			version: '0.16.1',
			arch: process.arch,
			baseURL: 'https://github.com/mozilla/geckodriver/releases/download',
		},
	},
};
