import React from 'react';
import { isProductionEnvironment } from 'Utils/envUtils';
import { HSID_COOKIE_NAME, SIFT_JS_KEY } from 'Constants/constants';
import { getCookie } from 'Utils/cookieUtils';

class SiftAnalytics extends React.Component {
	componentDidMount() {
		this.loadSiftSdk();
	}

	loadSiftSdk = () => {
		/* eslint-disable */
		let _sift = (window._sift = window._sift || []);
		_sift.push(['_setAccount', this.getJsKey()]);
		_sift.push(['_setUserId', '']);
		_sift.push(['_setSessionId', getCookie(HSID_COOKIE_NAME)]);
		_sift.push(['_trackPageview']);
		(function () {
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
		if (isProductionEnvironment()) {
			return SIFT_JS_KEY.PROD;
		}
		return SIFT_JS_KEY.TEST;
	};
}

export default SiftAnalytics;
