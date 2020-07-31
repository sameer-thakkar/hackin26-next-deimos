import React from 'react';
import LogUtils from 'Utils/logUtils';
import EnvUtils from 'Utils/envUtils';

/* eslint-disable */

class ServiceWorker extends React.Component {
	componentDidMount() {
		if (EnvUtils.isDevelopmentEnvironment()) {
			return;
		}
		setTimeout(() => {
			this.registerServiceWorker();
		}, 12000);
	}

	registerServiceWorker = () => {
		if ('serviceWorker' in navigator) {
			navigator.serviceWorker
				.register('/service-worker.js')
				.then(
					registration => {
						registration.onupdatefound = function () {
							const installingWorker = registration.installing;

							installingWorker.onstatechange = function () {
								switch (installingWorker.state) {
									case 'installed':
										if (
											navigator.serviceWorker.controller
										) {
											LogUtils.log(
												'New or updated content is available.',
											);
										} else {
											LogUtils.log(
												'Content is now available offline!',
											);
										}
										break;
									case 'redundant':
										LogUtils.log(
											'The installing service worker became redundant.',
										);
										break;
									default:
										break;
								}
							};
						};
					},
					err => {
						LogUtils.log(
							'ServiceWorker registration failed: ',
							err,
						);
					},
				)
				.catch(e => {
					LogUtils.log(
						'Error during service worker registration:',
						e,
					);
				});
		}
	};

	render() {
		return null;
	}
}

export default ServiceWorker;
