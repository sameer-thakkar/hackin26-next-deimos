const { DefinePlugin } = require('webpack');
const merge = require('webpack-merge');
const common = require('./webpack.common.config');
const { projectDir, isDev } = require('./util');
const { CDN_BASE_URL, DIST_URL_EMBED_PATH } = require('./vars');

const plugins = {
	Asset: require('assets-webpack-plugin'),
};

// 0. Set default export
module.exports = exports = {};

// 1. Entry
exports.entry = projectDir('src/embed/index.js');

// 2. Output
exports.output = {
	path: projectDir('build/embed'),
	filename: 'embed.js',
	library: ['headout'],
	libraryTarget: 'umd',
	publicPath: `${CDN_BASE_URL}/${DIST_URL_EMBED_PATH}/`,
};

// 3. Plugin
exports.plugins = [
	new DefinePlugin({
		'process.env': {
			PLATFORM: JSON.stringify('client'),
		},
	}),
	new plugins.Asset({
		filename: 'embed.json',
		prettyPrint: isDev(),
		path: projectDir('build/config'),
		fullPath: true,
		update: false,
	}),
];

// Merge with common webpack config.
module.exports = merge(common, exports);
