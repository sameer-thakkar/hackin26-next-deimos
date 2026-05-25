// @ts-check

import path from 'node:path';

// @ts-ignore
import withImages from 'next-images';
import moduleTranspiler from 'next-transpile-modules';
import bundleAnalyser from '@next/bundle-analyzer';

import {
	apiRewrites,
	externalRewrites,
	internalRewrites,
	oldURLToNewURLRedirects,
	redirects,
} from './rewriteRedirects.js';
import { withNextPwa } from './workerConfig.mjs';

const redirectRules = [...redirects, ...oldURLToNewURLRedirects];
const rewriteRules = [...internalRewrites, ...externalRewrites, ...apiRewrites];
const imageDomains = [
	'cdn-imgix-open.headout.com',
	'cdn-imgix.headout.com',
	'images.prismic.io',
	'static.transferz.com', // Airport transfers
	's3.amazonaws.com',
	'cdn-s3-open.headout.com',
	'cdn-dex-open.headout.com',
	'dex-tour-data.s3.ap-south-1.amazonaws.com',
];

const withBundleAnalyzer = bundleAnalyser({
	enabled: process.env.ANALYZE === 'true',
});

const withTM = moduleTranspiler([
	'@headout/aer',
	'@headout/aqua',
	'@headout/eevee',
	'@headout/espeon',
	'react-native-shadow-2',
	'react-native-mask-input',
]); // pass the custom modules you would like to see transpiled;

/**
 * @type {import('next').NextConfig}
 */
const nextConfig = {
	optimizeFonts: false,
	trailingSlash: true,
	poweredByHeader: false,
	productionBrowserSourceMaps:
		process.env.NEXT_PUBLIC_NODE_ENV !== 'production' ||
		process.env.CI_SOURCEMAPS === 'true',
	eslint: {
		ignoreDuringBuilds: true,
	},
	experimental: {
		esmExternals: false,
	},
	images: {
		disableStaticImages: true,
		remotePatterns: imageDomains.map(domain => ({
			protocol: 'https',
			hostname: domain,
		})),
	},
	// Compression responsibility is offloaded to Cloudfront.
	compress: false,
	assetPrefix: ['ondemand', 'development'].includes(
		// @ts-ignore
		process.env.NEXT_PUBLIC_NODE_ENV,
	)
		? ''
		: process.env.NEXT_PUBLIC_ASSETS_CDN_BASE_URL,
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
	webpack(config, options) {
		// Webpack 5 filesystem cache logs PackFileCacheStrategy warnings when a cached
		// module source is a large string (~100–250kiB). Locale JSON and similar assets
		// trigger this; it is a serializer performance hint, not a failed build.
		// Gzip shrinks on-disk cache packs; infra logging at `error` hides that noise in dev.
		if (
			config.cache &&
			typeof config.cache === 'object' &&
			config.cache.type === 'filesystem'
		) {
			config.cache.compression = 'gzip';
		}
		if (options.dev) {
			config.infrastructureLogging = {
				...config.infrastructureLogging,
				level: 'error',
			};
		}

		// Enable source maps for server-side code in production/ondemand
		if (
			options.isServer &&
			(process.env.CI_SOURCEMAPS === 'true' ||
				process.env.NEXT_PUBLIC_NODE_ENV === 'ondemand')
		) {
			config.devtool = 'source-map';
		}

		if (!options.isServer) {
			config.resolve.fallback = {
				...config.resolve.fallback,
				fs: false,
				net: false,
				tls: false,
				winston: false,
				colors: false,
				stream: false,
				http: false,
				buffer: false,
				util: false,
				events: false,
				// `dd-trace` (pulled in via server-only `require` in shared modules) needs these
				// Node built-ins stubbed so the client compiler does not try to bundle them.
				worker_threads: false,
				diagnostics_channel: false,
				async_hooks: false,
			};

			config.externals = config.externals || [];
			if (Array.isArray(config.externals)) {
				config.externals.push('dd-trace');
			}
		}

		config.optimization.splitChunks = {
			...(config.optimization.splitChunks || {}),
			chunks: 'all',
		};

		config.module.rules.push({
			test: /\.wasm$/,
			use: ['url-loader'],
		});

		// react-native-web
		config.resolve.alias = {
			...(config.resolve.alias || {}),
			// Transform all direct `react-native` imports to `react-native-web`
			'react-native$': 'react-native-web',
			'react-native-svg': 'svgs',
			'react-native-linear-gradient': 'react-native-web-linear-gradient',
			...(options.isServer
				? {
						'lottie-web': path.resolve(
							'./src/server/stubs/lottieWeb.ts',
						),
						'lottie-react': path.resolve(
							'./src/server/stubs/lottieReact.tsx',
						),
					}
				: {}),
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
			managedPaths: [/^(.+?[\\/]node_modules[\\/])(?!@headout)/],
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
				__RRWEB_EXCLUDE_IFRAME__: true,
				__RRWEB_EXCLUDE_SHADOW_DOM__: true,
			}),
		);

		return config;
	},
};

const moduleExports = withTM(
	withBundleAnalyzer(withNextPwa(withImages(nextConfig))),
);

export default moduleExports;
