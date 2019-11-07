const { DefinePlugin, ContextReplacementPlugin } = require('webpack');
const { BundleAnalyzerPlugin } = require('webpack-bundle-analyzer');
const plugins = {
	MiniCssExtractPlugin: require('mini-css-extract-plugin'),
};
const path = require('path');
const { isDev, projectDir } = require('./util');
const {
	API_BASE_URL,
	API_CDN_BASE_URL,
	API_BASE_URL_INTERNAL,
	BASE_URL,
	DIST_URL_SVG_PATH,
	LOG_ENV,
	RELEASE_VERSION,
	GCLOUD_PROJECT,
	GOOGLE_APPLICATION_CREDENTIALS,
} = require('./vars');

const CompressionPlugin = require('compression-webpack-plugin');
const BrotliPlugin = require('brotli-webpack-plugin');
const ZopfliPlugin = require('zopfli-webpack-plugin');

// 0. Set default export
module.exports = exports = {};

// 1. Webpack Modules
exports.module = {};

// 1.1 Rules (loaders)
exports.module.rules = [
	{
		test: /\.jsx?$/,
		enforce: 'pre',
		loader: 'eslint-loader',
		exclude: /node_modules/,
		options: {
			emitError: true,
			emitWarning: true,
			failOnError: false,
			failOnWarning: false,
		},
	},
	{
		test: /\.jsx?$/,
		loader: 'babel-loader',
		// exclude: /node_modules\/(?!(google-auto-auth|@google-cloud|snakecase-keys)\/).*/,
		exclude: /node_modules\/express/,
		options: {
			presets: [
				['@babel/preset-es2015', { modules: false }],
				'@babel/preset-react',
				'@babel/preset-stage-2',
			],
			plugins: [
				[
					'extensible-destructuring',
					{ mode: 'optout', impl: 'immutable' },
				],
				'@babel/plugin-transform-object-assign',
				'@babel/plugin-proposal-object-rest-spread',
			],
			babelrc: false,
		},
	},
	{
		test: /\.tsx?$/,
		loader: 'ts-loader',
		exclude: /node_modules/,
	},
	{
		test: /\.svg$/,
		use: [
			{
				loader: 'file-loader',
				options: {
					name: '[name]-[sha512:hash:base64:8].[ext]',
					outputPath: '../svg/',
					publicPath: `/${DIST_URL_SVG_PATH}/`, // NOTE: publicPath needs to be explicitly set to same domain to prevent CORS error.
				},
			},
		],
		exclude: /node_modules/,
	},
	{
		test: /(DesktopStyle|MobileStyle)\.less$/,
		use: [plugins.MiniCssExtractPlugin.loader, 'css-loader', 'less-loader'],
		exclude: /node_modules/,
	},
	{
		test: /\.less$/,
		use: ['style-loader', 'css-loader', 'less-loader'],
		exclude: /node_modules|(DesktopStyle|MobileStyle)\.less$/,
	},
	{
		test: /\.css$/i,
		use: ['to-string-loader', 'css-loader'],
	},
];

// 2. Module resolution
exports.resolve = {
	extensions: [
		'.jsx',
		'.js',
		'.tsx',
		'.ts',
		'.less',
		'.svg',
		'.css',
		'.json',
	],
	alias: {
		Static: path.resolve(projectDir('static')),
		Server: path.resolve(projectDir('src/server')),
		IsomorphicServer: path.resolve(projectDir('src/server')),
		Client: path.resolve(projectDir('src/client')),
		Components: path.resolve(projectDir('src/components')),
		Containers: path.resolve(projectDir('src/containers')),
		Constants: path.resolve(projectDir('src/constants')),
		Utils: path.resolve(projectDir('src/utils')),
		Less: path.resolve(projectDir('src/less')),
		Thunks: path.resolve(projectDir('src/thunks')),
		Actions: path.resolve(projectDir('src/actions')),
		Reducers: path.resolve(projectDir('src/reducers')),
		Models: path.resolve(projectDir('src/models')),
		Hocs: path.resolve(projectDir('src/hoc')),
		'react-cookie': path.resolve(
			projectDir('node_modules/react-cookie/lib/index'),
		),
	},
};

// 3. Plugins
exports.plugins = [
	new DefinePlugin({
		'process.env': {
			NODE_ENV: JSON.stringify(process.env.NODE_ENV),
			LOG_LEVEL: JSON.stringify(process.env.LOG_LEVEL || 'info'),
			LOG: JSON.stringify(LOG_ENV),
			RELEASE_VERSION: JSON.stringify(RELEASE_VERSION),
			BASE_URL: JSON.stringify(BASE_URL),
			API_BASE_URL: JSON.stringify(API_BASE_URL),
			API_CDN_BASE_URL: JSON.stringify(API_CDN_BASE_URL),
			GCLOUD_PROJECT: JSON.stringify(GCLOUD_PROJECT),
			GOOGLE_APPLICATION_CREDENTIALS: JSON.stringify(
				GOOGLE_APPLICATION_CREDENTIALS,
			),
			API_BASE_URL_INTERNAL: JSON.stringify(API_BASE_URL_INTERNAL || ''),
		},
	}),

	new ContextReplacementPlugin(/moment[\\/]locale$/, /^\.\/(en)$/),
	new CompressionPlugin({
		filename: `[path].gz[query]`,
		algorithm: `gzip`,
		test: /\.js$|\.css$|\.html$/,
		threshold: 10240,
		minRatio: 0.7,
	}),
	new BrotliPlugin({
		asset: `[path].br[query]`,
		test: /\.js$|\.css$|\.html$/,
		threshold: 10240,
		minRatio: 0.7,
	}),
];

// 4. Source maps
exports.devtool = isDev() ? 'inline-cheap-module-source-map' : 'source-map';

// 5. Logging & Warnings
exports.stats = {
	hash: false,
	version: false,
	timings: false,
	children: false,
	errors: true,
};
exports.performance = {
	hints: isDev() ? 'warning' : false,
};
exports.mode = isDev() ? 'development' : 'production';

// 6. Visualize
if (process.env.ANALYZE_BUNDLE) {
	exports.plugins.push(
		new BundleAnalyzerPlugin({
			generateStatsFile: true,
		}),
	);
}
