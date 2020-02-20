const path = require('path');
const withImages = require('next-images');
const withCSS = require('@zeit/next-css');
const NODE_VARS = require('./config/vars');

module.exports = withCSS(withImages({
    webpack (config, { isServer }) {
        config.resolve.alias['Components'] = path.resolve(__dirname, 'deimos/src/components');
        config.resolve.alias['Containers'] = path.resolve(__dirname, 'deimos/src/containers');
        config.resolve.alias['Constants'] = path.resolve(__dirname, 'deimos/src/constants');
        config.resolve.alias['Utils'] = path.resolve(__dirname, 'deimos/src/utils');
        config.resolve.alias['Thunks'] = path.resolve(__dirname, 'deimos/src/thunks');
        config.resolve.alias['Actions'] = path.resolve(__dirname, 'deimos/src/actions');
        config.resolve.alias['Reducers'] = path.resolve(__dirname, 'deimos/src/reducers');
        config.resolve.alias['Models'] = path.resolve(__dirname, 'deimos/src/models');
        config.resolve.alias['Server'] = path.resolve(__dirname, 'deimos/src/server');
        config.resolve.alias['Static'] = path.resolve(__dirname, 'deimos/static');
        config.resolve.alias['HOC'] = path.resolve(__dirname, 'deimos/src/hoc');
        if (!isServer) {
            config.node = {
                fs: 'empty'
            }
        }
        return config;
    },
    env: {
        LOG_LEVEL: JSON.stringify(process.env.LOG_LEVEL || 'info'),
        LOG: JSON.stringify(NODE_VARS.LOG_ENV),
        RELEASE_VERSION: JSON.stringify(NODE_VARS.RELEASE_VERSION),
        BASE_URL: JSON.stringify(NODE_VARS.BASE_URL),
        API_BASE_URL: JSON.stringify(NODE_VARS.API_BASE_URL),
        API_CDN_BASE_URL: JSON.stringify(NODE_VARS.API_CDN_BASE_URL),
        GCLOUD_PROJECT: JSON.stringify(NODE_VARS.GCLOUD_PROJECT),
        GOOGLE_APPLICATION_CREDENTIALS: JSON.stringify(
            NODE_VARS.GOOGLE_APPLICATION_CREDENTIALS,
        ),
        API_BASE_URL_INTERNAL: JSON.stringify(NODE_VARS.API_BASE_URL_INTERNAL || ''),
    }
}));
