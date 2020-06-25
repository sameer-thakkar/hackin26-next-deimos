import React from 'react';
import KeyUtils from 'Utils/keyUtils';
import PlatformUtils from 'Utils/platformUtils';
import EnvUtils from 'Utils/envUtils';
import StringUtils from 'Utils/stringUtils';

/* eslint-disable no-underscore-dangle */
class Vero extends React.Component {
	static identifyUser(userTraits) {
		if (
			!window._veroq ||
			!userTraits.email ||
			!userTraits.userId ||
			EnvUtils.isServer()
		) {
			return;
		}
		window._veroq.push([
			'user',
			{
				id: userTraits.userId,
				email: userTraits.email,
				first_name: StringUtils.getFirstLastName(userTraits.name)
					.firstName,
				last_name: StringUtils.getFirstLastName(userTraits.name)
					.lastName,
			},
		]);
	}

	static trackEvent(eventName, data) {
		if (
			!window._veroq ||
			!window.location ||
			!eventName ||
			EnvUtils.isServer()
		) {
			return;
		}
		window._veroq.push([
			'track',
			eventName,
			Object.assign({}, data, {
				deviceType: 'WEB',
				host: window.location.hostname,
			}),
		]);
	}

	componentDidMount() {
		setTimeout(() => {
			this.initVero();
		}, 8000);
	}

	initVero = () => {
		/* eslint-disable */

		window._veroq = window._veroq || [];
		window._veroq.push([
			'init',
			{ api_key: KeyUtils.getVeroKey(PlatformUtils.detectDevice()) },
		]);

		(function() {
			var ve = document.createElement('script');
			ve.type = 'text/javascript';
			ve.defer = true;
			ve.src = '//d3qxef4rp70elm.cloudfront.net/m.js';
			var s = document.getElementsByTagName('script')[0];
			s.parentNode.insertBefore(ve, s);
		})();

		/* eslint-enable */
	};

	render() {
		return null;
	}
}

export default Vero;
