import StringUtils from 'Utils/stringUtils';
import { DEVICE_TYPE, MOBILE_SITE, APP_DEEP_LINKS } from 'Constants/constants';
import KeyUtils from 'Utils/keyUtils';

/* eslint-disable max-len */
class Template {
	static renderCriticalPage = () =>
		`<!doctype html>
<html amp class='${MOBILE_SITE}'>
	<head>
		<meta charset="utf-8">
		<!-- ViewAction Tags -->
		<link rel="alternate" href="${APP_DEEP_LINKS.ANDROID}" />
		<link rel="alternate" href="${APP_DEEP_LINKS.IOS}" />
		<script async src="https://cdn.ampproject.org/v0.js"></script>
		<script async custom-element="amp-analytics" src="https://cdn.ampproject.org/v0/amp-analytics-0.1.js"></script>
		<script async custom-element="amp-iframe" src="https://cdn.ampproject.org/v0/amp-iframe-0.1.js"></script>
    	<script async custom-element="amp-carousel" src="https://cdn.ampproject.org/v0/amp-carousel-0.1.js"></script>
    	<link rel='apple-touch-icon' sizes='180x180' href='/static/favicons/apple-touch-icon.png'>
		<link rel='icon' type='image/png' href='/static/favicons/favicon-32x32.png' sizes='32x32'>
		<link rel='icon' type='image/png' href='/static/favicons/favicon-16x16.png' sizes='16x16'>
		<link rel='manifest' href='/manifest.json'>
		<link rel='mask-icon' href='/static/favicons/safari-pinned-tab.svg' color='#5bbad5'>
		<link rel='shortcut icon' href='/static/favicons/favicon.ico'>
		<meta name='apple-mobile-web-app-title' content='Headout'>
		<meta name='application-name' content='Headout'>
		<meta name='msapplication-config' content='/static/favicons/browserconfig.xml'>
		<meta name="viewport" content="initial-scale=1.0,minimum-scale=1.0,maximum-scale=1.0,width=device-width,user-scalable=no">
		<!--<meta name="theme-color" content="#ec1943">-->
		<!--<meta name="msapplication-navbutton-color" content="#ec1943">-->
		<meta name="apple-mobile-web-app-capable" content="yes">
		<!--<meta name="apple-mobile-web-app-status-bar-style" content="#ec1943">-->
		<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
		<meta name="apple-itunes-app" content="app-id=899327000">
		<link rel="preconnect dns-prefetch" href="//cdn-imgix.headout.com">
		<link rel="preconnect dns-prefetch" href="//assets-web.headout.com">
		<link rel="preconnect dns-prefetch" href="//cdn-s3.headout.com">
    	<style amp-boilerplate>body{-webkit-animation:-amp-start 8s steps(1,end) 0s 1 normal both;-moz-animation:-amp-start 8s steps(1,end) 0s 1 normal both;-ms-animation:-amp-start 8s steps(1,end) 0s 1 normal both;animation:-amp-start 8s steps(1,end) 0s 1 normal both}@-webkit-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-moz-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-ms-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-o-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}</style><noscript><style amp-boilerplate>body{-webkit-animation:none;-moz-animation:none;-ms-animation:none;animation:none}</style></noscript>
		
`;
	/* eslint-enable max-len */

	static renderPage = ({
		html,
		title,
		canonicalUrl,
		metaTags,
		metaDescription,
		styling,
		scripts,
	}) =>
		`		<title>${title || 'Headout'}</title>
		${metaTags || ''}
		${canonicalUrl ? `<link rel='canonical' href="${canonicalUrl}" />` : ''}
		${
			metaDescription
				? `<meta name='description' content="${metaDescription}" />`
				: ''
		}
		<style amp-custom>
			${StringUtils.joinStyles(styling)}
		</style>
	</head>
	<body>
		<amp-analytics type="googleanalytics">
			<script type="application/json">
			{
			  "vars": {
			    "account": "${KeyUtils.getGAKey(DEVICE_TYPE.MOBILE)}"
			  },
			  "triggers": {
			    "trackPageview": {
			      "on": "visible",
			      "request": "pageview"
			    }
			  }
			}
			</script>
		</amp-analytics>
		<div id='app'>${html}</div>
		${StringUtils.joinScripts(scripts)}
	</body>
</html>
`;
}

export default Template;
