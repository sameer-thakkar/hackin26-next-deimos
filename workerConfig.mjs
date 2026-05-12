import nextPwa from '@ducanh2912/next-pwa';

export const withNextPwa = nextPwa({
    dest: 'public',
    disable: process.env.NODE_ENV === 'development',
    sw: 'service-worker.js',
    register: false, // we manually register after 12s.
    // The English home document (`/`) carries SSR-only form-factor state in
    // `__NEXT_DATA__`, so SW start-url caching can replay a mobile shell into a
    // desktop tab (and vice versa). Keep the document out of the SW cache.
    cacheStartUrl: false,
    dynamicStartUrl: false,
    publicExcludes: [
        '!**/*'
    ], // disables caching of all files from public folder
    workboxOptions: {
        cacheId: 'headout',
        clientsClaim: true,
        swDest: '../public/service-worker.js',
        importScripts: [
            'https://ssl.widgets.webengage.com/js/service-worker.js',
        ],
        exclude: [
            /.*src\/css\/generated/,
            /\.map$/,
            /.*manifest.*\.js(?:on)?$/,
        ],
        runtimeCaching: [
            {
                urlPattern:
                    /(?:www|api)\.(test-)?headout\.com\/api(\/v\d+)?\/(banners|city|language|currency|category|collection|blog|ugc|review)\//,
                handler: 'NetworkFirst',
                options: {
                    networkTimeoutSeconds: 3,
                    cacheName: 'api-cache',
                    expiration: {
                        maxEntries: 100,
                        maxAgeSeconds: 60 * 60,
                    },
                    cacheableResponse: {
                        statuses: [0, 200],
                    },
                },
            },
            {
                urlPattern: /https:\/\/use\.typekit\.net\/af\//,
                handler: 'CacheFirst',
                options: {
                    cacheName: 'cdn-fonts-cache',
                    expiration: {
                        maxEntries: 20,
                        maxAgeSeconds: 60 * 60 * 24 * 7,
                    },
                    cacheableResponse: {
                        statuses: [0, 200],
                    },
                },
            },
        ],
    },
});
