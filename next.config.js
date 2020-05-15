const withImages = require('next-images');
// const withLess = require('@zeit/next-less');
const Uglify = require('terser-webpack-plugin');
const withCSS = require('@zeit/next-css');
const aliases = require('./alias-config');
const NODE_VARS = require('./config/vars');
const withBundleAnalyzer = require('@next/bundle-analyzer')({
	enabled: process.env.ANALYZE === 'true',
});

module.exports = withBundleAnalyzer(
	withCSS(
		withImages({
			inlineImageLimit: 0,
			webpack(config, { isServer }) {
				const { alias } = config.resolve;
				config.resolve.alias = {
					...alias,
					...aliases,
				};
				if (!isServer) {
					config.node = {
						fs: 'empty',
					};
				}
				config.plugins = config.plugins.filter(
					plugin => plugin.constructor.name !== 'UglifyJsPlugin',
				);
				config.plugins.push(new Uglify());
				return config;
			},
			env: {
				PROCESS_ENV: process.env.NODE_ENV,
				LOG_LEVEL: process.env.LOG_LEVEL || 'info',
				LOG: NODE_VARS.LOG_ENV,
				RELEASE_VERSION: NODE_VARS.RELEASE_VERSION,
				BASE_URL: NODE_VARS.BASE_URL,
				API_BASE_URL: NODE_VARS.API_BASE_URL,
				API_CDN_BASE_URL: NODE_VARS.API_CDN_BASE_URL,
				GCLOUD_PROJECT: NODE_VARS.GCLOUD_PROJECT,
				GOOGLE_APPLICATION_CREDENTIALS:
					NODE_VARS.GOOGLE_APPLICATION_CREDENTIALS,
				API_BASE_URL_INTERNAL: NODE_VARS.API_BASE_URL_INTERNAL || '',
			},
		}),
	),
);
