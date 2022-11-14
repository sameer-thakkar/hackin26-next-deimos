const fs = require('fs'),
	path = require('path');

const criticalCSSDirectory = '/public/static/css/critical';

module.exports = {
	htmlDownloadsPath: '/src/html/criticalCSSHTMLDownloads/',
	criticalCSSDirectory,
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
				mobile: `${criticalCSSDirectory}/collections-mobile-critical-styles.css`,
				desktop: `${criticalCSSDirectory}/collections-desktop-critical-styles.css`,
			},
		},
		{
			displayName: 'CITY PAGE',
			paths: [
				'https://www.headout.com/tours-city-dubai/',
				'https://www.headout.com/tours-city-paris/',
				'https://www.headout.com/tours-city-sydney/',
				'https://www.headout.com/tours-city-athens/',
			],
			outputPath: {
				mobile: `${criticalCSSDirectory}/city-mobile-critical-styles.css`,
				desktop: `${criticalCSSDirectory}/city-desktop-critical-styles.css`,
			},
		},
		{
			displayName: 'CATEGORY PAGE',
			paths: ['https://www.headout.com/travel-services-dubai-ca-4~6/'],
			outputPath: {
				mobile: `${criticalCSSDirectory}/category-mobile-critical-styles.css`,
				desktop: `${criticalCSSDirectory}/category-desktop-critical-styles.css`,
			},
		},
		{
			displayName: 'SUB CATEGORY PAGE',
			paths: ['https://www.headout.com/theme-parks-dubai-sc-1001~6/'],
			outputPath: {
				mobile: `${criticalCSSDirectory}/sub-category-mobile-critical-styles.css`,
				desktop: `${criticalCSSDirectory}/sub-category-desktop-critical-styles.css`,
			},
		},
		{
			displayName: 'HOME PAGE',
			paths: ['https://www.headout.com/'],
			outputPath: {
				mobile: `${criticalCSSDirectory}/homepage-mobile-critical-styles.css`,
				desktop: `${criticalCSSDirectory}/homepage-desktop-critical-styles.css`,
			},
		},
		{
			displayName: 'EXPERIENCE PAGE',
			paths: [
				'https://www.headout.com/london-thames-river-sightseeing-cruise/unlimited-hop-on-hop-off-thames-river-sightseeing-cruise-e-6152/',
				'https://www.headout.com/colosseum-tickets/skip-the-line-guided-tour-colosseum-roman-forum-palatine-hill-e-3075/',
				'https://www.headout.com/empire-state-building-tickets/empire-state-building-general-tickets-e-593/',
				'https://www.headout.com/sagrada-familia-in-barcelona/fast-track-tickets-to-sagrada-familia-with-audioguide-e-7324/',
			],
			outputPath: {
				mobile: `${criticalCSSDirectory}/experience-mobile-critical-styles.css`,
				desktop: `${criticalCSSDirectory}/experience-desktop-critical-styles.css`,
			},
		},
	],
	mobileConfig: {
		banner: false,
		htmlroot: 'https://www.headout.com/',
		jsdom: {
			userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 10_3 like Mac OS X)',
			runScripts: 'outside-only',
			resources: 'usable',
			pretendToBeVisual: true,
			url: 'https://www.headout.com',
		},
		raw: fs
			.readFileSync(
				path.resolve('.') + '/public/static/css/mobileStyles.css',
			)
			.toString(),
		timeout: 15000,
		userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 10_3 like Mac OS X)',
	},
	desktopConfig: {
		banner: false,
		htmlroot: 'https://www.headout.com/',
		jsdom: {
			userAgent:
				'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/74.0.3729.169 Safari/537.36',
			runScripts: 'outside-only',
			resources: 'usable',
			url: 'https://www.headout.com',
		},
		raw: fs
			.readFileSync(
				path.resolve('.') + '/public/static/css/desktopStyles.css',
			)
			.toString(),
		timeout: 15000,
		userAgent:
			'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/74.0.3729.169 Safari/537.36',
	},
};

const bookingPageUrlSet = {
	displayName: 'BOOKING PAGE',
	paths: [
		{
			path: 'https://www.headout.com/book/11665/select/',
			bookingId: 11665,
			dateQueryRequired: true,
		},
		{
			path: 'https://www.headout.com/book/8541/checkout/?pax.adult=1&pax.child=0&time=FLEXIBLE_START_TIME&tourId=15250&variantId=15250',
			bookingId: 8541,
			dateQueryRequired: true,
		},
		{
			path: 'https://www.headout.com/book/7658/svg-variant/',
			bookingId: 7658,
			dateQueryRequired: true,
		},
		{
			path: 'https://www.headout.com/book/3023/seatmap-variant/?variantId=4700',
			bookingId: 3023,
			dateQueryRequired: true,
		},
		{
			path: 'https://www.headout.com/book/7658/svg-select/',
			bookingId: 7658,
		},
	],
	outputPath: {
		mobile: `${criticalCSSDirectory}/booking-mobile-critical-styles.css`,
		desktop: `${criticalCSSDirectory}/booking-desktop-critical-styles.css`,
	},
};

module.exports.bookingPageUrlSet = bookingPageUrlSet;
