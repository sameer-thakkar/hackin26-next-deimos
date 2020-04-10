const path = require('path');

module.exports = {
	Components: path.resolve(__dirname, 'deimos/src/components'),
	Containers: path.resolve(__dirname, 'deimos/src/containers'),
	Constants: path.resolve(__dirname, 'deimos/src/constants'),
	Utils: path.resolve(__dirname, 'deimos/src/utils'),
	Thunks: path.resolve(__dirname, 'deimos/src/thunks'),
	Actions: path.resolve(__dirname, 'deimos/src/actions'),
	Reducers: path.resolve(__dirname, 'deimos/src/reducers'),
	Models: path.resolve(__dirname, 'deimos/src/models'),
	Server: path.resolve(__dirname, 'deimos/src/server'),
	Static: path.resolve(__dirname, 'public/static'),
	HOC: path.resolve(__dirname, 'deimos/src/hoc'),
};
