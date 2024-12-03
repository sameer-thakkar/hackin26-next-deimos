// @ts-check

// @ts-ignore
import withImages from 'next-images';
import moduleTranspiler from 'next-transpile-modules';
import nextPwa from '@ducanh2912/next-pwa';
import bundleAnalyser from '@next/bundle-analyzer';
import { withSentryConfig } from '@sentry/nextjs';
import MiniCssExtractPlugin from 'mini-css-extract-plugin';

import {
	apiRewrites,
	externalRewrites,
	internalRewrites,
	oldURLToNewURLRedirects,
	redirects,
} from './rewriteRedirects.js';

const redirectRules = [...redirects, ...oldURLToNewURLRedirects];

const rewriteRules = [...internalRewrites, ...externalRewrites, ...apiRewrites];

const imageDomains = [
	'cdn-imgix-open.headout.com',
	'cdn-imgix.headout.com',
	'images.prismic.io',
	'static.transferz.com', // Airport transfers
	's3.amazonaws.com',
	'cdn-s3-open.headout.com',
];

const withNextPwa = nextPwa({
	dest: 'public',
	disable: process.env.NODE_ENV === 'development',
	sw: 'service-worker.js',
	register: false, // we manually register after 12s.
	publicExcludes: [
		'!**/*'
	], // disables caching of all files from public folder
	workboxOptions: {
		cacheId: 'headout',
		clientsClaim: true,
		swDest: '../public/service-worker.js',
		importScripts: [
			'https://ssl.widgets.webengage.com/js/service-worker.js',
		],
		exclude: [
			/.*src\/css\/generated/,
			/\.map$/,
			/.*manifest.*\.js(?:on)?$/,
		],
		runtimeCaching: [
			{
				urlPattern:
					/(?:www|api)\.(test-)?headout\.com\/api(\/v\d+)?\/(banners|city|language|currency|category|collection|blog|ugc|review)\//,
				handler: 'NetworkFirst',
				options: {
					networkTimeoutSeconds: 3,
					cacheName: 'api-cache',
					expiration: {
						maxEntries: 100,
						maxAgeSeconds: 60 * 60,
					},
					cacheableResponse: {
						statuses: [0, 200],
					},
				},
			},
			{
				urlPattern: /https:\/\/use\.typekit\.net\/af\//,
				handler: 'CacheFirst',
				options: {
					cacheName: 'cdn-fonts-cache',
					expiration: {
						maxEntries: 20,
						maxAgeSeconds: 60 * 60 * 24 * 7,
					},
					cacheableResponse: {
						statuses: [0, 200],
					},
				},
			},
		],
	},
});

const withBundleAnalyzer = bundleAnalyser({
	enabled: process.env.ANALYZE === 'true',
});

const withTM = moduleTranspiler([
	'@headout/aer',
	'@headout/aqua',
	'@headout/fresh-aer',
	'@headout/brok',
	'@headout/eevee',
	'@headout/espeon',
	'react-native-shadow-2',
	'react-native-mask-input',
]); // pass the custom modules you would like to see transpiled;

const moduleExports = withTM(
	withBundleAnalyzer(
		withNextPwa(
			withImages({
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
				optimizeFonts: false,
				trailingSlash: true,
				poweredByHeader: false,
				productionBrowserSourceMaps:
					process.env.NEXT_PUBLIC_NODE_ENV !== 'production',
				compiler: {
					styledComponents: true,
				},
				eslint: {
					ignoreDuringBuilds: true,
				},
				experimental: {
					esmExternals: false,
				},
				images: {
					disableStaticImages: true,
					domains: imageDomains,
				},
				// Compression responsibility is offloaded to Cloudfront.
				compress: false,
				webpack(config, options) {
					if (!options.isServer) {
						config.resolve.fallback = {
							...config.resolve.fallback,
							fs: false,
							net: false,
							tls: false,
							winston: false,
							colors: false,
						};
					}

					config.module.rules.push({
						test: /\.wasm$/,
						use: ['url-loader'],
					});

					/* Handle node_modules css separately, as we would want to dynamically load 
					them as per their use cases, instead of bundling them in the main css file */
					config.module.rules.unshift({
						test: /\.css$/i,
						include: /node_modules/,
						use: [
							MiniCssExtractPlugin.loader,
							{
								loader: 'css-loader',
								options: {
									importLoaders: 1,
									modules: false,
									import: false,
									url: false,
								},
							},
						],
					});

					config.module.rules.push({
						test: /\.css$/i,
						exclude: /node_modules/,
						use: [
							{
								loader: MiniCssExtractPlugin.loader,
							},
							{
								loader: 'css-loader',
								options: {
									importLoaders: 1,
									modules: {
										auto: true,
										localIdentName: '[local]',
									},
								},
							},
							{
								loader: 'postcss-loader',
								options: {
									postcssOptions: {
										plugins: [
											'postcss-import',
											'autoprefixer',
										],
									},
								},
							},
						],
					});

					config.plugins.push(
						new MiniCssExtractPlugin({
							filename: 'static/css/[name].[contenthash].css',
							chunkFilename: 'static/css/[id].[contenthash].css',
						}),
					);

					// react-native-web
					config.resolve.alias = {
						...(config.resolve.alias || {}),
						// Transform all direct `react-native` imports to `react-native-web`
						'react-native$': 'react-native-web',
						'react-native-svg': 'svgs',
						'react-native-linear-gradient':
							'react-native-web-linear-gradient',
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
					 * Needed after the next.js 12 upgrade along with transpiling the @headout libraries
					 */
					config.snapshot = {
						...(config.snapshot ?? {}),
						managedPaths: [
							/^(.+?[\\/]node_modules[\\/])(?!@headout)/,
						],
					};

					// Replace the '**/node_modules/**' with a regex that excludes node_modules except @headout
					config.watchOptions = {
						...(config.watchOptions ?? {}),
						ignored: [
							'**/.git/**',
							'**/node_modules/!(@headout)**',
							'**/.next/**',
						],
					};

					config.plugins.push(
						new options.webpack.DefinePlugin({
							__SENTRY_DEBUG__: false,
							__RRWEB_EXCLUDE_IFRAME__: true,
							__RRWEB_EXCLUDE_SHADOW_DOM__: true,
							__SENTRY_EXCLUDE_REPLAY_WORKER__: true,
						}),
					);

					return config;
				},
				assetPrefix: ['ondemand', 'development'].includes(
					// @ts-ignore
					process.env.NEXT_PUBLIC_NODE_ENV,
				)
					? null
					: process.env.NEXT_PUBLIC_ASSETS_CDN_BASE_URL,
			}),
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
export default process.env.NEXT_PUBLIC_NODE_ENV === 'development' ||
	process.env.NEXT_PUBLIC_NODE_ENV === 'ondemand'
	? moduleExports
	: withSentryConfig(moduleExports, SentryWebpackPluginOptions);
