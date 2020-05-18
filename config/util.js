/* eslint-disable func-names */
const path = require('path');

exports.projectDir = function(filename) {
	return path.resolve(path.resolve(__dirname, '../'), filename);
};

exports.isDev = function() {
	return process.env.PROCESS_ENV === 'development';
};

exports.isTest = function() {
	return process.env.PROCESS_ENV === 'test';
};

exports.isProd = function() {
	return process.env.PROCESS_ENV === 'production';
};
