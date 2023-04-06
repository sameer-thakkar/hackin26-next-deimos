import React from 'react';

import { isProductionEnvironment, isServer } from 'Utils/envUtils';
// import StringUtils from 'Utils/stringUtils';

/* eslint-disable no-underscore-dangle */
class UserProof extends React.Component {
	static identifyUser(userTraits: any) {
		if (!userTraits.email || !userTraits.hsid || isServer()) {
			return;
		}
		fetch(this.getIdentifyWebhook(), {
			method: 'POST',
			headers: {
				Accept: 'application/json',
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				type: 'custom',
				email: userTraits.email,
				// first_name: StringUtils.getFirstLastName(userTraits.name).firstName,
				// last_name: StringUtils.getFirstLastName(userTraits.name).lastName,
			}),
		}).then(response => response.json());
	}

	static getIdentifyWebhook() {
		if (isProductionEnvironment()) {
			return 'https://webhook.proofapi.com/cw/xhWpHyC1fRdjcwLLWvQVnUPqNFy2/-KypwILgwubQGv2rh_zj';
		}
		return 'https://webhook.proofapi.com/cw/xhWpHyC1fRdjcwLLWvQVnUPqNFy2/-KyzuH0lgWsBiw6duwVS';
	}

	componentDidMount() {
		if (window.addEventListener) {
			window.addEventListener('load', this.initUseProof);
		} else {
			(window as any).attachEvent('onload', this.initUseProof);
		}
	}

	initUseProof() {
		/* eslint-disable */
		// Proof | useproof.com
		(function () {
			function b() {
				var a = new Date().getTime(),
					b = document.createElement('script');
				(b.type = 'text/javascript'),
					(b.async = !0),
					(b.src =
						'https://cdn.getmoreproof.com/embed/latest/proof.js?' +
						a);
				var c = document.getElementsByTagName('script')[0];
				// @ts-expect-error TS(2531): Object is possibly 'null'.
				c.parentNode.insertBefore(b, c);
			}
			var a = window;
			(a as any).attachEvent
				? (a as any).attachEvent('onload', b)
				: a.addEventListener('load', b, !1),
				((window as any).proof_config = {
					acc: 'xhWpHyC1fRdjcwLLWvQVnUPqNFy2',
					v: '1.1',
				});
		})();

		/* eslint-enable */
	}

	render() {
		return null;
	}
}

export default UserProof;
