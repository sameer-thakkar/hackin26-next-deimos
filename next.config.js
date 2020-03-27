const path = require('path');
const withImages = require('next-images');
const withCSS = require('@zeit/next-css');
const NODE_VARS = require('./config/vars');

module.exports = withCSS(withImages({
    inlineImageLimit: 0,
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
        config.resolve.alias['Static'] = path.resolve(__dirname, 'public/static');
        config.resolve.alias['HOC'] = path.resolve(__dirname, 'deimos/src/hoc');
        if (!isServer) {
            config.node = {
                fs: 'empty'
            }
        }
        return config;
    },
    env: {
        LOG_LEVEL: process.env.LOG_LEVEL || 'info',
        LOG: NODE_VARS.LOG_ENV,
        RELEASE_VERSION: NODE_VARS.RELEASE_VERSION,
        BASE_URL: NODE_VARS.BASE_URL,
        API_BASE_URL: NODE_VARS.API_BASE_URL,
        API_CDN_BASE_URL: NODE_VARS.API_CDN_BASE_URL,
        GCLOUD_PROJECT: NODE_VARS.GCLOUD_PROJECT,
        GOOGLE_APPLICATION_CREDENTIALS:
            NODE_VARS.GOOGLE_APPLICATION_CREDENTIALS
        ,
        API_BASE_URL_INTERNAL: NODE_VARS.API_BASE_URL_INTERNAL || '',
    }
}));
