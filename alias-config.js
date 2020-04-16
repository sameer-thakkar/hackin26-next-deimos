const path = require('path');

module.exports = {
	Components: path.resolve(__dirname, 'src/components'),
	Containers: path.resolve(__dirname, 'src/containers'),
	Constants: path.resolve(__dirname, 'src/constants'),
	Utils: path.resolve(__dirname, 'src/utils'),
	Thunks: path.resolve(__dirname, 'src/thunks'),
	Actions: path.resolve(__dirname, 'src/actions'),
	Reducers: path.resolve(__dirname, 'src/reducers'),
	Models: path.resolve(__dirname, 'src/models'),
	Server: path.resolve(__dirname, 'src/server'),
	Static: path.resolve(__dirname, 'public/static'),
	HOC: path.resolve(__dirname, 'src/hoc'),
};
