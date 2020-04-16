import StringUtils from 'Utils/stringUtils';
import { APP_DEEP_LINKS, DEVICE_TYPE, MOBILE_SITE } from 'Constants/constants';
import KeyUtils from 'Utils/keyUtils';
import { getFaviconUrl } from 'Constants/logo';
import { replaceTestingEnvURLwithProductionURL } from 'Utils/urlUtils';
import { checkNoIndex } from 'Utils/hostUtils';
import {
	initializeAmplitude,
	initializeGTM,
	initializeNoScriptGTM,
} from 'Server/initializeTrackingScripts';
import fontStyle from '../../client/fontsStyle';

const assetsLoc = require('../../../build/config/assets.json');
const commonBundleLoc = require('../../../build/config/commonChunkAssets.json');
const { isDev } = require('../../../config/util');

class Template {
	static renderCriticalPage = ({ host, isBot, isWhitelabelHost, styles }) => {
		const externalGTMKey = KeyUtils.getExternalGTMKey(host);
		return `<!DOCTYPE html>
			<html class='${MOBILE_SITE}'>
				<head prefix="og: http://ogp.me/ns# fb: http://ogp.me/ns/fb# product: http://ogp.me/ns/product#">
					<meta charset='UTF-8' />
	
					<!-- ViewAction Tags -->
					<link rel="alternate" href="${APP_DEEP_LINKS.ANDROID}" />
					<link rel="alternate" href="${APP_DEEP_LINKS.IOS}" />

					${isBot ? '' : `<script async src='${assetsLoc.Runtime.js}'></script>`}
						${
							!isBot && !isDev()
								? `<script async src='${commonBundleLoc.CommonBundle.js}'></script>`
								: ''
						}

						${isDev() ? `<script async src='${assetsLoc.React.js}'></script>` : ''}
						${isDev() ? `<script async src='${assetsLoc.Vendor.js}'></script>` : ''}
						${isDev() ? `<script async src='${assetsLoc.Immutable.js}'></script>` : ''}
						${isDev() ? `<script async src='${assetsLoc.Moment.js}'></script>` : ''}
						${isDev() ? `<script async src='${assetsLoc.Core.js}'></script>` : ''}
											<link rel="preload" as="font" href="https://cdn-s3.headout.com/assets/fonts/avenir-roman.woff2" type="font/woff2" crossorigin="anonymous">
		<link rel="preload" as="font" href="https://cdn-s3.headout.com/assets/fonts/avenir-black.woff2" type="font/woff2" crossorigin="anonymous">
		<link rel="preload" as="font" href="https://cdn-s3.headout.com/assets/fonts/Graphik-Regular-Web.woff2" type="font/woff2" crossorigin="anonymous">
		<link rel="preload" as="font" href="https://cdn-s3.headout.com/assets/fonts/Graphik-Medium-Web.woff2" type="font/woff2" crossorigin="anonymous">
		<link rel="preload" as="font" href="https://cdn-s3.headout.com/assets/fonts/Graphik-Semibold-Web.woff" type="font/woff" crossorigin="anonymous">

						${isBot ? '' : `<script defer src='${assetsLoc.Mobile.js}'></script>`}
					${initializeGTM(KeyUtils.getGTMKey(DEVICE_TYPE.MOBILE))}
					${externalGTMKey ? initializeGTM(externalGTMKey) : ''}
					${initializeAmplitude(KeyUtils.getAmplitudeKey())}

					<link rel="preconnect dns-prefetch" href="//cdn-imgix.headout.com">
					<link rel="preconnect dns-prefetch" href="//assets-web.headout.com">
					<link rel="preconnect dns-prefetch" href="//cdn-s3.headout.com">
											<link rel="preconnect dns-prefetch" href="//api.headout.com">


																									<link rel="preload stylesheet" as="style" type="text/css" href='${
																										assetsLoc
																											.MobileStyle
																											.css
																									}'>

					${
						isWhitelabelHost && getFaviconUrl({ host })
							? `<link rel="apple-touch-icon" type="image/png" href='${getFaviconUrl(
									{
										host,
										size: 180,
									},
							  )}' sizes="180x180">`
							: '<link rel="apple-touch-icon" sizes="180x180" href="/Static/favicons/apple-touch-icon.png">'
					}
					${
						isWhitelabelHost && getFaviconUrl({ host })
							? `<link rel="icon" type="image/png" href='${getFaviconUrl(
									{
										host,
										size: 32,
									},
							  )}' sizes="32x32">`
							: '<link rel="icon" type="image/png" href="/Static/favicons/favicon-32x32.png" sizes="32x32">'
					}
					${
						isWhitelabelHost && getFaviconUrl({ host })
							? `<link rel="icon" type="image/png" href='${getFaviconUrl(
									{
										host,
										size: 16,
									},
							  )}' sizes="16x16">`
							: '<link rel="icon" type="image/png" href="/Static/favicons/favicon-16x16.png" sizes="16x16">'
					}
					${
						isWhitelabelHost && getFaviconUrl({ host })
							? `<link rel="shortcut icon" href='${getFaviconUrl({
									host,
									size: 16,
							  })}'>`
							: '<link rel="shortcut icon" href="/Static/favicons/favicon.ico">'
					}
					${isWhitelabelHost ? '' : '<link rel="manifest" href="/manifest.json">'}
					${
						isWhitelabelHost
							? ''
							: '<link rel="mask-icon" href="/Static/favicons/safari-pinned-tab.svg" color="#5bbad5">'
					}
					${isWhitelabelHost ? '' : '<meta name="application-name" content="Headout">'}
					${
						isWhitelabelHost
							? ''
							: '<meta name="msapplication-config" content="/static/favicons/browserconfig.xml">'
					}
					<meta name='apple-mobile-web-app-title' content='Headout'>
			
					<meta name="viewport" content="initial-scale=1.0,minimum-scale=1.0,maximum-scale=1.0,width=device-width,user-scalable=no">
					<meta name="apple-mobile-web-app-capable" content="yes">
					<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
					<meta name="apple-itunes-app" content="app-id=899327000">
					${
						isWhitelabelHost
							? ''
							: '<meta name="p:domain_verify" content="a1b5af3919ef488eb7350f0e7a28d1cd"/>'
					}
					${
						isWhitelabelHost
							? ''
							: '<meta name="p:domain_verify" content="fca1f0b7079fc8430a6d6153aab037a4"/>'
					}
					${
						isWhitelabelHost
							? ''
							: `<meta property="fb:app_id" content='${KeyUtils.getFBAppId()}' />`
					}
					${
						isWhitelabelHost
							? ''
							: `<meta property="fb:pages" content=${KeyUtils.getFBPageId()} />`
					}
					<meta name="theme-color" content="#ffffff">
					${fontStyle}
					<link rel="search" href="/opensearch.xml" type="application/opensearchdescription+xml" title="headout.com" />

					${styles}
			`.replace(/[\s]+/g, ' ');
	};

	static renderPage = ({
		html,
		title,
		ampUrl,
		isNoIndex,
		canonicalUrl,
		metaTags,
		metaDescription,
		scripts,
		host,
		currentUrl,
	}) => {
		const externalGTMKey = KeyUtils.getExternalGTMKey(host);
		return `<title translate="no">${title || 'Headout'}</title>
					${metaTags || ''}
					${
						canonicalUrl
							? `<link rel='canonical' href="${replaceTestingEnvURLwithProductionURL(
									canonicalUrl,
							  )}" />`
							: `<link rel='canonical' href="${replaceTestingEnvURLwithProductionURL(
									currentUrl,
							  )}" />`
					}
					${ampUrl ? `<link rel='amphtml' href="${ampUrl}" />` : ''}
					${
						metaDescription
							? `<meta name='description' content="${metaDescription}" />`
							: ''
					}

					<meta name="robots" content="${
						checkNoIndex({ host, isNoIndex })
							? 'noindex'
							: 'index, follow'
					}" />

				</head>
				<body>
					${initializeNoScriptGTM(KeyUtils.getGTMKey(DEVICE_TYPE.MOBILE))}
					${externalGTMKey ? initializeNoScriptGTM(externalGTMKey) : ''}
					<div id='app'>${html}</div>
					${StringUtils.joinScripts(scripts)}
			`.replace(/[\s]+/g, ' ');
	};

	static renderStore = ({ preloadedState, isBot }) =>
		`${
			isBot
				? ''
				: `<script defer>window.__PRELOADED_STATE__ = ${JSON.stringify(
						preloadedState,
				  )};</script>`
		}
				<script defer>window.__RELEASE_VERSION__ = '${
					process.env.RELEASE_VERSION
				}';</script>

			</body>
		</html>
		`.replace(/[\s]+/g, ' ');
}

export default Template;
