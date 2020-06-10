const { PERFORMANCE_CHECKS_URLS } = require('./tests/constant');

module.exports = {
	ci: {
		collect: {
			numberOfRuns: 4,
			url: PERFORMANCE_CHECKS_URLS,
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
			token: 'd765453e-4c8d-4797-b70c-ba84eff8b33c',
			basicAuth: {
				username: 'headout',
				password: 'headout-fe-2020',
			},
		},
	},
};
