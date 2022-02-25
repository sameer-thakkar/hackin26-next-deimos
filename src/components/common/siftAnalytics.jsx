/* Node Dependencies */
import React from 'react';

/* Utilities */
import { getSiftAPIKey } from 'Utils/keyUtils';

/* Constants */
import { HSID_COOKIE_NAME } from 'Constants/constants';

const SiftAnalytics = ({ cookies }) => {
	const loadSiftSdk = () => {
		let _sift = (window._sift = window._sift || []);
		_sift.push(['_setAccount', getSiftAPIKey()]);
		_sift.push(['_setUserId', '']);
		_sift.push(['_setSessionId', cookies?.[HSID_COOKIE_NAME]]);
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

	React.useEffect(() => {
		loadSiftSdk();
	}, []);
	return null;
};

export default SiftAnalytics;
