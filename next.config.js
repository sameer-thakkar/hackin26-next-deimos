const withOffline = require('next-offline');
const withImages = require('next-images');
const withBundleAnalyzer = require('@next/bundle-analyzer')({
	enabled: process.env.ANALYZE === 'true',
});
const withCSS = require('@zeit/next-css');
const cssLoaderConfig = require('@zeit/next-css/css-loader-config');
const withTM = require('next-transpile-modules')([
	'@headout/aer',
	'@headout/aqua',
	'@headout/fresh-aer',
]); // pass the modules you would like to see transpiled
const { withSentryConfig } = require('@sentry/nextjs');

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

const moduleExports = withBundleAnalyzer(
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
						dontAutoRegisterSw: true,
						webpack(config, options) {
							if (!options.isServer) {
								config.node = {
									fs: 'empty',
									net: 'empty',
									tls: 'empty',
									winston: 'empty',
									colors: 'empty',
								};
							}
							config.module.rules.push({
								test: /\.css$/,
								use: 'raw-loader',
							});

							// react-native-web
							config.resolve.alias = {
								...(config.resolve.alias || {}),
								// Transform all direct `react-native` imports to `react-native-web`
								'react-native$': 'react-native-web',
								'react-native-svg': 'svgs',
							};

							config.resolve.extensions = [
								'.web.js',
								'.web.jsx',
								'.web.ts',
								'.web.tsx',
								...config.resolve.extensions,
							];

							/**
							 * Make HMR work in all ./node_modules/@headout/ libraries
							 * Disabled because we're using next-transpile-modules already
							 * This is a less-hacky and cleaner solution

							// Don't ignore all node modules.
							config.watchOptions.ignored = config.watchOptions.ignored.filter(
								ignore =>
									!ignore.toString().includes('node_modules'),
							);

							// Ignore all node modules except those here.
							config.watchOptions.ignored = [
								...config.watchOptions.ignored,
								/node_modules\/(?!@headout\/.+)/,
								/\@headout\/.+\/node_modules/,
							];
							*/

							return config;
						},
					}),
				),
			),
		),
	),
);

const SentryWebpackPluginOptions = {
	include: '.',
	ignore: ['node_modules', 'next.config.js'],
	configFile: 'sentry.properties',
	// For all available options, see:
	// https://github.com/getsentry/sentry-webpack-plugin#options.
};

module.exports =
	process.env.NEXT_PUBLIC_NODE_ENV === 'development'
		? moduleExports
		: withSentryConfig(moduleExports, SentryWebpackPluginOptions);
