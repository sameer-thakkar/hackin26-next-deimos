const path = require('path');
const withImages = require('next-images');
const withCSS = require('@zeit/next-css');

module.exports = withCSS(withImages({
    webpack (config, { isServer }) {
        config.resolve.alias['Components'] = path.join(__dirname, 'deimos/src//components');
        config.resolve.alias['Containers'] = path.join(__dirname, 'deimos/src/containers');
        config.resolve.alias['Constants'] = path.join(__dirname, 'deimos/src/constants');
        config.resolve.alias['Utils'] = path.join(__dirname, 'deimos/src/utils');
        config.resolve.alias['Thunks'] = path.join(__dirname, 'deimos/src/thunks');
        config.resolve.alias['Actions'] = path.join(__dirname, 'deimos/src/actions');
        config.resolve.alias['Reducers'] = path.join(__dirname, 'deimos/src/reducers');
        config.resolve.alias['Models'] = path.join(__dirname, 'deimos/src/models');
        config.resolve.alias['Server'] = path.join(__dirname, 'deimos/src/server');
        config.resolve.alias['Static'] = path.join(__dirname, 'deimos/static');
        config.resolve.alias['HOC'] = path.join(__dirname, 'deimos/src/hoc');
        if (!isServer) {
            config.node = {
                fs: 'empty'
            }
        }
        return config;
    },
    env: {
    }
}));
