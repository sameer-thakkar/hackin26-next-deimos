const withImages = require('next-images');
// const { StatsWriterPlugin } = require('webpack-stats-plugin');
const withBundleAnalyzer = require('@next/bundle-analyzer')({
	enabled: process.env.ANALYZE === 'true',
});
const withCSS = require('@zeit/next-css');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const cssLoaderConfig = require('@zeit/next-css/css-loader-config');
const less = require('less');
const path = require('path');
// next.config.js
const withTM = require('next-transpile-modules')(['@headout/aer']); // pass the modules you would like to see transpiled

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

/**
 * Match initial string, for reference refer to https://docs.google.com/spreadsheets/d/1kUTIfsdrPP2QSahZR0iwWFgecDqgD0lvOdeSKQw5X_Y/edit#gid=0
 * Rewrite url uses path-to-regex. This is
 */
const redirectRules = [
	{
		source:
			'/post-covid19-travelling-to-:redirected_country(france|germany|italy|malaysia|singapore|spain|thailand|turkey|united-kingdom|united-states-of-america)/',
		destination: '/covid-travel-restrictions/:redirected_country',
		permanent: true,
	},
];

/**
 * Match initial string, for reference refer to https://docs.google.com/spreadsheets/d/1kUTIfsdrPP2QSahZR0iwWFgecDqgD0lvOdeSKQw5X_Y/edit#gid=0
 * Rewrite url uses path-to-regex. This is
 */
const rewriteRules = [
	// experience page
	// Weird bug with nextJS. asPath with nested url is not accurate.
	// Leading in infinite redirection. Accurate query lang is not present in ctx object :/.
	{
		source: '/:lang/:slug/(.*)e-:id(\\d+)/',
		destination: '/:lang/tour/:id',
	},
	{ source: '/:slug/(.*)e-:id(\\d+)/', destination: '/en/tour/:id' },

	// https://github.com/vercel/next.js/issues/8757
	// { source: '/(.*)-c-:id(\\d+)', destination: '/category/:id' },
	{ source: '/:lang/(.*)c-:id(\\d+)/', destination: '/:lang/category/:id' },
	{ source: '/(.*)c-:id(\\d+)/', destination: '/en/category/:id' },
	// cities page
	{ source: '/:lang/(.*)city-:city/', destination: '/:lang/cities/:city' },
	{ source: '/(.*)city-:city/', destination: '/en/cities/:city' },
	// covid travel tracker
	{
		source: '/covid-travel-restrictions/',
		destination: 'https://travel-tracker.netlify.app/',
	},
	// Enable multimatch https://github.com/vercel/next.js/blob/master/errors/invalid-multi-match.md
	{
		source: '/covid-travel-restrictions/:path*',
		destination: 'https://travel-tracker.netlify.app/:path*',
	},
	// Bug :- Multimatch should cover this but one next level path is not being rewrite
	// eg : /covid-travel-restrictions/../../.js is working fine but not /covid-travel-restrictions/spain
	{
		source: '/covid-travel-restrictions/:country/',
		destination: 'https://travel-tracker.netlify.app/:country/',
	},
	{
		source: '/post-covid19-travelling-to-:country/',
		destination: '/post-covid-attraction-tracker/:country',
	},
];

module.exports = withBundleAnalyzer(
	withTM(
		withCSS(
			withLess(
				withImages({
					inlineImageLimit: 0,
					rewrites: async () => {
						return rewriteRules;
					},
					redirects: async () => {
						return redirectRules;
					},
					trailingSlash: true,
					future: {
						excludeDefaultMomentLocales: true,
					},
					experimental: {
						productionBrowserSourceMaps: true,
					},
					webpack(config, options) {
						if (!options.isServer) {
							config.node = {
								fs: 'empty',
							};
						}

						config.plugins.push(
							new CopyWebpackPlugin({
								patterns: [
									{
										from: path.join(
											__dirname,
											'/src/less/desktop/DesktopStyle.less',
										),
										to: path.join(
											__dirname +
												'/src/css/generated/desktopStyles.css',
										),
										async transform(content) {
											const result = await less.render(
												content.toString('utf8'),
												{
													filename:
														'./src/less/desktop/DesktopStyle.less',
													compress: true,
												},
											);
											return result.css;
										},
									},
									{
										from: path.join(
											__dirname,
											'/src/less/mobile/MobileStyle.less',
										),
										to: path.join(
											__dirname +
												'/src/css/generated/mobileStyles.css',
										),
										async transform(content) {
											const result = await less.render(
												content.toString('utf8'),
												{
													filename:
														'./src/less/mobile/MobileStyle.less',
													compress: true,
												},
											);
											return result.css;
										},
									},
								],
							}),
							// new StatsWriterPlugin({
							// 	filename: 'stats.json',
							// 	stats: {
							// 		assets: true,
							// 		entrypoints: true,
							// 		chunks: true,
							// 		modules: true,
							// 	},
							// }),
						);

						config.module.rules.push({
							test: /\.css$/,
							use: 'raw-loader',
						});

						return config;
					},
				}),
			),
		),
	),
);
