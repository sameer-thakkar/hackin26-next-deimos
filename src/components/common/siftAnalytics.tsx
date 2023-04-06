import React from 'react';

import { getSiftAPIKey } from 'Utils/keyUtils';

import { HSID_COOKIE_NAME } from 'Constants/constants';

const SiftAnalytics = ({
    cookies
}: any) => {
	const loadSiftSdk = () => {
		let _sift = ((window as any)._sift = (window as any)._sift || []);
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
    if ((window as any).attachEvent) {
        (window as any).attachEvent('onload', ls);
    }
    else {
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
