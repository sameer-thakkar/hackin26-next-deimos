const fs = require('fs'),
	path = require('path');

module.exports = {
	htmlDownloadsPath: '/src/html/criticalCSSHTMLDownloads/',
	urls: [
		{
			displayName: 'COLLECTIONS PAGE',
			paths: ['https://www.headout.com/vatican-tickets-c-189/'],
			outputPath: {
				mobile:
					'/public/static/css/critical/collections-mobile-critical-styles.css',
				desktop:
					'/public/static/css/critical/collections-desktop-critical-styles.css',
			},
		},
	],
	mobileConfig: {
		banner: false,
		jsdom: {
			userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 10_3 like Mac OS X)',
		},
		raw: fs
			.readFileSync(
				path.resolve('.') + '/public/static/css/mobileStyles.css',
			)
			.toString(),
		timeout: 30000,
		userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 10_3 like Mac OS X)',
	},
	desktopConfig: {
		banner: false,
		jsdom: {
			userAgent:
				'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/74.0.3729.169 Safari/537.36',
		},
		raw: fs
			.readFileSync(
				path.resolve('.') + '/public/static/css/desktopStyles.css',
			)
			.toString(),
		timeout: 30000,
		userAgent:
			'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/74.0.3729.169 Safari/537.36',
	},
};
