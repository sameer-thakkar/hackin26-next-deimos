const fs = require('fs'),
	path = require('path');

module.exports = {
	htmlDownloadsPath: '/src/html/criticalCSSHTMLDownloads/',
	urls: [
		{
			displayName: 'COLLECTIONS PAGE',
			paths: [
				'https://www.headout.com/vatican-tickets-c-189/',
				'https://headout.com/empire-state-building-tickets-c-234/',
				'https://headout.com/london-eye-tickets-c-279/',
				'https://headout.com/athens-acropolis-tickets-c-1878/',
			],
			outputPath: {
				mobile:
					'/public/static/css/critical/collections-mobile-critical-styles.css',
				desktop:
					'/public/static/css/critical/collections-desktop-critical-styles.css',
			},
		},
		{
			displayName: 'CITY PAGE',
			paths: [
				'https://headout.com/tours-city-dubai/',
				'https://headout.com/tours-city-paris/',
				'https://headout.com/tours-city-sydney/',
				'https://headout.com/tours-city-athens/',
			],
			outputPath: {
				mobile:
					'/public/static/css/critical/city-mobile-critical-styles.css',
				desktop:
					'/public/static/css/critical/city-desktop-critical-styles.css',
			},
		},
		{
			displayName: 'CATEGORY PAGE',
			paths: ['https://headout.com/travel-services-dubai-ca-4~6/'],
			outputPath: {
				mobile:
					'/public/static/css/critical/category-mobile-critical-styles.css',
				desktop:
					'/public/static/css/critical/category-desktop-critical-styles.css',
			},
		},
		{
			displayName: 'SUB CATEGORY PAGE',
			paths: ['https://headout.com/theme-parks-dubai-sc-1001~6/'],
			outputPath: {
				mobile:
					'/public/static/css/critical/sub-category-mobile-critical-styles.css',
				desktop:
					'/public/static/css/critical/sub-category-desktop-critical-styles.css',
			},
		},
		{
			displayName: 'HOME PAGE',
			paths: ['https://headout.com/'],
			outputPath: {
				mobile:
					'/public/static/css/critical/homepage-mobile-critical-styles.css',
				desktop:
					'/public/static/css/critical/homepage-desktop-critical-styles.css',
			},
		},
		{
			displayName: 'EXPERIENCE PAGE',
			paths: [
				'https://headout.com/london-thames-river-sightseeing-cruise/unlimited-hop-on-hop-off-thames-river-sightseeing-cruise-e-6152/',
				'https://headout.com/tower-bridge-in-london/tower-bridge-tickets-e-2819/',
				'https://headout.com/miniatur-wunderland/miniatur-wunderland-skip-the-line-tickets-e-11251/',
				'https://headout.com/sagrada-familia-in-barcelona/fast-track-tickets-to-sagrada-familia-with-audioguide-e-7324/',
			],
			outputPath: {
				mobile:
					'/public/static/css/critical/experience-mobile-critical-styles.css',
				desktop:
					'/public/static/css/critical/experience-desktop-critical-styles.css',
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
		timeout: 60000,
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
		timeout: 60000,
		userAgent:
			'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/74.0.3729.169 Safari/537.36',
	},
};
