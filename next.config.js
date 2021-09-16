const withOffline = require('next-offline');
const withImages = require('next-images');
const withBundleAnalyzer = require('@next/bundle-analyzer')({
	enabled: process.env.ANALYZE === 'true',
});
const withCSS = require('@zeit/next-css');
const cssLoaderConfig = require('@zeit/next-css/css-loader-config');
const withTM = require('next-transpile-modules')(['@headout/aer']); // pass the modules you would like to see transpiled
// const less = require('less');
// const path = require('path');
// const CopyWebpackPlugin = require('copy-webpack-plugin');
// const { StatsWriterPlugin } = require('webpack-stats-plugin');

const {
	apiRewrites,
	internalRewrites,
	externalRewrites,
	oldURLToNewURLRedirects,
	redirects,
} = require('./rewriteRedirects');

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

const redirectRules = [...redirects, ...oldURLToNewURLRedirects];

const rewriteRules = [...internalRewrites, ...externalRewrites, ...apiRewrites];

const workboxOpts = {
	cacheId: 'headout',
	clientsClaim: true,
	swDest: '../public/service-worker.js',
	importScripts: ['https://ssl.widgets.webengage.com/js/service-worker.js'],
	exclude: [/.*src\/css\/generated/],
	runtimeCaching: [
		{
			urlPattern: /www\.(test-)?headout\.com((\/)?$|\/category\/|\/tour(s)?\/|\/cities\/)/,
			handler: 'NetworkFirst',
			options: {
				networkTimeoutSeconds: 5,
				cacheName: 'webpage-cache',
				expiration: {
					maxEntries: 20,
					maxAgeSeconds: 3600,
				},
			},
		},
		{
			urlPattern: /www\.(test-)?headout\.com\/api(\/v\d+)?\/(banner|city|language|currency|category|ugc|review)\//,
			handler: 'NetworkFirst',
			options: {
				networkTimeoutSeconds: 3,
				cacheName: 'api-cache',
				expiration: {
					maxEntries: 100,
					maxAgeSeconds: 3600,
				},
			},
		},
		{
			urlPattern: /assets-web\.(test-)?headout\.com\//,
			handler: 'CacheFirst',
			options: {
				cacheName: 'cdn-assets-cache',
				expiration: {
					maxEntries: 100,
					maxAgeSeconds: 86400,
				},
			},
		},
		{
			urlPattern: /cdn-s3\.headout\.com\/assets\/fonts\//,
			handler: 'CacheFirst',
			options: {
				cacheName: 'cdn-fonts-cache',
				expiration: {
					maxEntries: 20,
					maxAgeSeconds: 86400,
				},
			},
		},
	],
};

module.exports = withBundleAnalyzer(
	withOffline(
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
						headers: async () => {
							return [
								{
									source: '/hsid-provider/',
									headers: [
										{
											key: 'X-Robots-Tag',
											value: 'noindex, nofollow',
										},
									],
								},
								{
									source: '/static/:slug*',
									headers: [
										{
											key: 'Cache-Control',
											value:
												'public, max-age=' +
												24 * 60 * 60 +
												', must-revalidate',
										},
									],
								},
								{
									source: '/((?!api)(?!html)(?!static).*)',
									headers: [
										{
											key: 'Vary',
											value: 'User-Agent',
										},
									],
								},
							];
						},
						trailingSlash: true,
						future: {
							excludeDefaultMomentLocales: true,
						},
						experimental: {
							productionBrowserSourceMaps: true,
						},
						generateInDevMode: false, // Generate service worker in dev mode
						workboxOpts: workboxOpts,
						webpack(config, options) {
							if (!options.isServer) {
								config.node = {
									fs: 'empty',
								};
							}

							// config.plugins.push(
							// 	new CopyWebpackPlugin({
							// 		patterns: [
							// 			{
							// 				from: path.join(
							// 					__dirname,
							// 					'/src/less/desktop/DesktopStyle.less',
							// 				),
							// 				to: path.join(
							// 					__dirname +
							// 						'/src/css/generated/desktopStyles.css',
							// 				),
							// 				async transform(content) {
							// 					const result = await less.render(
							// 						content.toString('utf8'),
							// 						{
							// 							filename:
							// 								'./src/less/desktop/DesktopStyle.less',
							// 							compress: true,
							// 						},
							// 					);
							// 					return result.css;
							// 				},
							// 			},
							// 			{
							// 				from: path.join(
							// 					__dirname,
							// 					'/src/less/mobile/MobileStyle.less',
							// 				),
							// 				to: path.join(
							// 					__dirname +
							// 						'/src/css/generated/mobileStyles.css',
							// 				),
							// 				async transform(content) {
							// 					const result = await less.render(
							// 						content.toString('utf8'),
							// 						{
							// 							filename:
							// 								'./src/less/mobile/MobileStyle.less',
							// 							compress: true,
							// 						},
							// 					);
							// 					return result.css;
							// 				},
							// 			},
							// 		],
							// 	}),
							// new StatsWriterPlugin({
							// 	filename: 'stats.json',
							// 	stats: {
							// 		assets: true,
							// 		entrypoints: true,
							// 		chunks: true,
							// 		modules: true,
							// 	},
							// }),
							// );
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
	),
);
