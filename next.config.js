const withImages = require('next-images');
const Uglify = require('terser-webpack-plugin');
const withBundleAnalyzer = require('@next/bundle-analyzer')({
	enabled: process.env.ANALYZE === 'true',
});
const withCss = require('@zeit/next-css');
const cssLoaderConfig = require('@zeit/next-css/css-loader-config');

const withLess = (nextConfig = {}) => {
	return Object.assign({}, nextConfig, {
		webpack(config, options) {
			if (!options.defaultLoaders) {
				throw new Error(
					'This plugin is not compatible with Next.js versions below 5.0.0 https://err.sh/next-plugins/upgrade',
				);
			}

			const { dev, isServer } = options;
			const {
				cssLoaderOptions,
				postcssLoaderOptions,
				lessLoaderOptions = {},
			} = nextConfig;

			options.defaultLoaders.less = cssLoaderConfig(config, {
				extensions: ['less'],
				cssModules: true,
				cssLoaderOptions,
				postcssLoaderOptions,
				dev,
				isServer,
				loaders: [
					{
						loader: 'less-loader',
						options: lessLoaderOptions,
					},
				],
			});

			config.module.rules.push({
				test: /\.less$/,
				use: options.defaultLoaders.less,
			});

			if (typeof nextConfig.webpack === 'function') {
				return nextConfig.webpack(config, options);
			}

			return config;
		},
	});
};

module.exports = withBundleAnalyzer(
	withCss(
		withLess(
			withImages({
				inlineImageLimit: 0,
				webpack(config, options) {
					if (!options.isServer) {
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
	),
);
