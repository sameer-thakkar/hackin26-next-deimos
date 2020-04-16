import React from 'react';
import PropTypes from 'prop-types';
import KeyUtils from 'Utils/keyUtils';
import LogUtils from 'Utils/logUtils';
import { strings } from 'Constants/strings';

class FacebookSDK extends React.Component {
	static propTypes = {
		successCallback: PropTypes.func,
		onSuccess: PropTypes.func,
		failureCallback: PropTypes.func,
		appId: PropTypes.string,
		xfbml: PropTypes.bool,
		scope: PropTypes.string,
		buttonText: PropTypes.string,
		autoLoad: PropTypes.bool,
		version: PropTypes.string,
	};

	static defaultProps = {
		buttonText: strings.CNF_CONTINUE.TITLE.FACEBOOK,
		scope: 'public_profile,email',
		xfbml: true,
		version: '2.11',
		appId: KeyUtils.getFBAppId(),
	};

	state = {
		isProcessing: false,
		FB_ACCESS_TOKEN: null,
	};

	componentDidMount() {
		if (window.FB) {
			return;
		}
		this.setFbAsyncInit();
		// this.loadSdkAsynchronously();
	}

	setFbAsyncInit = () => {
		const { appId, xfbml, version } = this.props;
		window.fbAsyncInit = () => {
			window.FB.init({
				version: `v${version}`,
				appId,
				xfbml,
			});
			window.FB.AppEvents.logPageView();
			window.FB.getLoginStatus(this.checkLoginAfterRefresh);
		};
	};

	// loadSdkAsynchronously = () => {
	// 	((d, s, id) => {
	// 		const fjs = d.getElementsByTagName(s)[0];
	// 		if (d.getElementById(id)) return;
	// 		const js = d.createElement(s);
	// 		js.id = id;
	// 		js.defer = 'true'
	// 		js.src = '//connect.facebook.net/en_US/sdk.js';
	// 		fjs.parentNode.insertBefore(js, fjs);
	// 	})(document, 'script', 'facebook-jssdk');
	// };

	checkPermissions = () => {
		const { appId } = this.props;
		window.FB.api('/me/permissions', { client_id: appId }, response => {
			const permissionsObject = response.data;
			let permissionsGranted = false;
			permissionsObject.forEach(permission => {
				if (
					permission.permission === 'email' &&
					permission.status === 'granted'
				) {
					permissionsGranted = true;
				}
			});
			if (!permissionsGranted) {
				LogUtils.log('No email permission from FB');
			}
		});
	};

	responseApi = () => {
		window.FB.api('/me', { fields: 'name' }, () => {
			this.checkPermissions();
		});
	};

	checkLoginState = response => {
		const { failureCallback } = this.props;
		this.setState({ isProcessing: false });
		if (response.authResponse) {
			this.setState({
				FB_ACCESS_TOKEN: response.authResponse.accessToken,
			});
			this.responseApi();
		} else if (failureCallback) {
			failureCallback({ status: response.status });
		}
	};

	checkLoginAfterRefresh = response => {
		if (response.status === 'connected') {
			this.checkLoginState(response);
		}
	};

	render = () => null;
}

export default FacebookSDK;
