import React from 'react';
import EnvUtils from 'Utils/envUtils';
import { HSID_COOKIE_NAME, SIFT_JS_KEYS } from 'Constants/constants';
import CookieUtils from 'Utils/cookieUtils';

class SiftAnalytics extends React.Component {
	componentDidMount() {
		this.loadSiftSdk();
	}

	loadSiftSdk = () => {
		/* eslint-disable */
		let _sift = (window._sift = window._sift || []);
		_sift.push(['_setAccount', this.getJsKey()]);
		_sift.push(['_setUserId', '']);
		_sift.push(['_setSessionId', CookieUtils.getCookie(HSID_COOKIE_NAME)]);
		_sift.push(['_trackPageview']);
		(function() {
			function ls() {
				var e = document.createElement('script');
				e.src = 'https://cdn.sift.com/s.js';
				e.defer = true;
				document.body.appendChild(e);
			}
			if (window.attachEvent) {
				window.attachEvent('onload', ls);
			} else {
				window.addEventListener('load', ls, false);
			}
		})();
	};

	render() {
		return null;
	}

	getJsKey = () => {
		if (EnvUtils.isProductionEnvironment()) {
			return SIFT_JS_KEYS.PROD;
		}
		return SIFT_JS_KEYS.TEST;
	};
}

export default SiftAnalytics;
