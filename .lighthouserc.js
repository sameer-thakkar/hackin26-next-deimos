const {
	PERFORMANCE_CHECK_URLS,
	LIGHTOUSE_BUILD_TOKEN,
} = require('./tests/constant');

module.exports = {
	ci: {
		collect: {
			numberOfRuns: 4,
			url: PERFORMANCE_CHECK_URLS,
		},
		assert: {
			preset: 'lighthouse:recommended',
			assertions: {
				'first-contentful-paint': [
					'wawn',
					{ maxNumericValue: 2000, aggregationMethod: 'optimistic' },
				],
				interactive: [
					'warn',
					{ maxNumericValue: 5000, aggregationMethod: 'optimistic' },
				],
			},
		},
		upload: {
			target: 'lhci',
			serverBaseUrl: 'https://fast-wave-96920.herokuapp.com/app/projects',
			token: LIGHTOUSE_BUILD_TOKEN,
			basicAuth: {
				username: 'headout',
				password: 'headout-fe-2020',
			},
		},
	},
};
