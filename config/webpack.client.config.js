const webpack = require('webpack');
const merge = require('webpack-merge');
const SWPrecacheWebpackPlugin = require('sw-precache-webpack-plugin');
const plugins = {
	Asset: require('assets-webpack-plugin'),
	Manifest: require('webpack-plugin-chunk-manifest'),
	MiniCssExtractPlugin: require('mini-css-extract-plugin'),
};
const path = require('path');
const common = require('./webpack.common.config');
const { projectDir, isDev, isProd } = require('./util');
const {
	CDN_BASE_URL,
	DIST_URL_PATH,
	CLIENT_CHUNK_BASENAME,
} = require('./vars');

// 0. Set default export
module.exports = exports = {};

// 1. Entry
exports.entry = {
	MobileStyle: projectDir('src/client/mobileStyle.jsx'),
	DesktopStyle: projectDir('src/client/desktopStyle.jsx'),
	Mobile: projectDir('src/client/mobile.jsx'),
	Desktop: projectDir('src/client/desktop.jsx'),
};

// 2. Output
exports.output = {
	path: projectDir('build/client'),
	filename: `${CLIENT_CHUNK_BASENAME}.js`,
	chunkFilename: `${CLIENT_CHUNK_BASENAME}.js`,
	sourceMapFilename: `${CLIENT_CHUNK_BASENAME}.map`,
	publicPath: `${CDN_BASE_URL || ''}/${DIST_URL_PATH}/`,
};

exports.resolve = {
	alias: {
		IsomorphicServer: path.resolve(projectDir('src/client/mock_server')),
	},
};

// 3. Plugins
exports.plugins = [
	new plugins.Asset({
		filename: 'assets.json',
		prettyPrint: isDev(),
		path: projectDir('build/config'),
		fullPath: true,
		update: false,
	}),

	new webpack.LoaderOptionsPlugin({
		options: {
			resolve: {
				extensions: ['.ts', '.tsx', '.js', 'jsx'],
			},
		},
	}),
	new webpack.WatchIgnorePlugin([/\.d\.ts$/]),
	new plugins.MiniCssExtractPlugin({
		filename: `${CLIENT_CHUNK_BASENAME}.css`,
		sourceMapFilename: `${CLIENT_CHUNK_BASENAME}.map`,
	}),
];

exports.optimization = {
	runtimeChunk: {
		name: 'Runtime',
	},
	splitChunks: {
		chunks: 'initial',
		minSize: 100000,
		minChunks: 1,
		maxAsyncRequests: 50,
		maxInitialRequests: 6,
		cacheGroups: {
			styles: {
				name: 'styles',
				test: /(DesktopStyle|MobileStyle)\.css$/,
				chunks: 'all',
				enforce: true,
			},
			vendor: {
				test: /[\\/]node_modules[\\/]/,
				name: 'Vendor',
				priority: -10,
			},
			core: {
				test: /[\\/]node_modules[\\/](buffer|cleave|core)/,
				name: 'Core',
				priority: -5,
			},
			react: {
				test: /[\\/]node_modules[\\/](react|redux)/,
				name: 'React',
				priority: -5,
			},
			moment: {
				test: /[\\/]node_modules[\\/](moment)/,
				name: 'Moment',
				priority: -5,
			},
			immutable: {
				test: /[\\/]node_modules[\\/](immutable)/,
				name: 'Immutable',
				priority: -5,
			},
		},
	},
};

// Note: cannot fetch web-pages/APIs from SW because of scenarios like affiliate-login
if (!isDev()) {
	exports.plugins.push(
		new SWPrecacheWebpackPlugin({
			cacheId: 'headout',
			filename: '../../service-worker.js',
			verbose: !isProd(),
			clientsClaim: true,
			staticFileGlobs: ['build/client/*.js', 'build/svg/*.svg'],
			staticFileGlobsIgnorePatterns: [/\.map$/, /\.json$/],
			stripPrefixMulti: {
				'build/client/': `${CDN_BASE_URL || ''}/${DIST_URL_PATH}/`,
				'build/svg/': 'dist/svg/',
			},
			runtimeCaching: [
				{
					urlPattern: /www\.(test-)?headout\.com((\/)?$|\/category\/|\/tour(s)?\/|\/cities\/)/,
					handler: 'networkFirst',
					options: {
						networkTimeoutSeconds: 5,
						cache: {
							maxEntries: 20,
							maxAgeSeconds: 3600,
							name: 'webpage-cache',
						},
					},
				},
				{
					urlPattern: /www\.(test-)?headout\.com\/api(\/v\d+)?\/(banner|city|language|currency|category|ugc|review)\//,
					handler: 'networkFirst',
					options: {
						networkTimeoutSeconds: 3,
						cache: {
							maxEntries: 100,
							maxAgeSeconds: 3600,
							name: 'api-cache',
						},
					},
				},
				{
					urlPattern: /assets-web\.(test-)?headout\.com\//,
					handler: 'cacheFirst',
					options: {
						cache: {
							maxEntries: 100,
							maxAgeSeconds: 86400,
							name: 'cdn-assets-cache',
						},
					},
				},
				{
					urlPattern: /cdn-s3\.headout\.com\/assets\/fonts\//,
					handler: 'cacheFirst',
					options: {
						cache: {
							maxEntries: 20,
							maxAgeSeconds: 86400,
							name: 'cdn-fonts-cache',
						},
					},
				},
			],
		}),
	);
}

// Merge with common webpack config.
module.exports = merge(common, exports);
