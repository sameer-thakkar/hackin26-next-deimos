/* eslint-disable func-names */
const path = require('path');

exports.projectDir = function(filename) {
	return path.resolve(path.resolve(__dirname, '../'), filename);
};

exports.isDev = function() {
	return process.env.NODE_ENV === 'development';
};

exports.isTest = function() {
	return process.env.NODE_ENV === 'test';
};

exports.isProd = function() {
	return process.env.NODE_ENV === 'production';
};
