const webpack = require('webpack');
const merge = require('webpack-merge');
const nodeExternals = require('webpack-node-externals');
const common = require('./webpack.common.config');
const { projectDir } = require('./util');
const { SERVER_CHUNK_BASENAME } = require('./vars');

// 0. Set default export
module.exports = exports = {};

// 1. Entry
exports.context = projectDir('src');
exports.entry = {
	Server: projectDir('src/server/server.js'),
};

// 2. Output
exports.target = 'node';
exports.output = {
	path: projectDir('build/server'),
	filename: '[name].js',
	chunkFilename: `${SERVER_CHUNK_BASENAME}.server.js`,
	sourceMapFilename: `${SERVER_CHUNK_BASENAME}.server.js.map`,
	libraryTarget: 'commonjs2',
};

exports.optimization = {
	minimize: false,
};

// 4. Set node environment
exports.node = {
	console: true,
	global: false,
	__dirname: false,
	__filename: false,
	fs: 'empty',
	net: 'empty',
	window: true,
};

exports.externals = [nodeExternals()];

// 5. Plugins
exports.plugins = [
	new webpack.DefinePlugin({
		'process.env': {
			PLATFORM: JSON.stringify('server'),
		},
	}),

	new webpack.LoaderOptionsPlugin({
		options: {
			resolve: {
				extensions: ['.ts', '.tsx', '.js', 'jsx'],
			},
		},
	}),
	new webpack.WatchIgnorePlugin([/\.d\.ts$/]),
];

// Merge with common webpack config.
module.exports = merge(common, exports);
