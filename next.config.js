const withImages = require('next-images');
const withLess = require('@zeit/next-less');
const Uglify = require('terser-webpack-plugin');
// const withCSS = require('@zeit/next-css');
const withBundleAnalyzer = require('@next/bundle-analyzer')({
	enabled: process.env.ANALYZE === 'true',
});

module.exports = withBundleAnalyzer(
	// withCSS(
	withLess(
		withImages({
			inlineImageLimit: 0,
			webpack(config, { isServer }) {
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
		}),
	),
	// )
);
