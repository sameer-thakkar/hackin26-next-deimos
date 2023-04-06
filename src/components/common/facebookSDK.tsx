import React from 'react';

import { getFBAppId } from 'Utils/keyUtils';
import { log } from 'Utils/logUtils';

import { strings } from 'Constants/strings';

type OwnProps = {
	successCallback?: (...args: any[]) => any;
	onSuccess?: (...args: any[]) => any;
	failureCallback?: (...args: any[]) => any;
	appId?: string;
	xfbml?: boolean;
	scope?: string;
	buttonText?: string;
	autoLoad?: boolean;
	version?: string;
};

type State = any;

type Props = OwnProps & typeof FacebookSDK.defaultProps;

class FacebookSDK extends React.Component<Props, State> {
	static defaultProps = {
		buttonText: strings.CNF_CONTINUE.TITLE.FACEBOOK,
		scope: 'public_profile,email',
		xfbml: true,
		version: '12.0',
		appId: getFBAppId(),
	};

	state = {
		isProcessing: false,
		FB_ACCESS_TOKEN: null,
	};

	componentDidMount() {
		if ((window as any).FB) {
			return;
		}
		this.setFbAsyncInit();
		// this.loadSdkAsynchronously();
	}

	setFbAsyncInit = () => {
		const { appId, xfbml, version } = this.props;
		(window as any).fbAsyncInit = () => {
			(window as any).FB.init({
				version: `v${version}`,
				appId,
				xfbml,
			});
			(window as any).FB.AppEvents.logPageView();
			(window as any).FB.getLoginStatus(this.checkLoginAfterRefresh);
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
		(window as any).FB.api(
			'/me/permissions',
			{ client_id: appId },
			(response: any) => {
				const permissionsObject = response.data;
				let permissionsGranted = false;
				permissionsObject.forEach((permission: any) => {
					if (
						permission.permission === 'email' &&
						permission.status === 'granted'
					) {
						permissionsGranted = true;
					}
				});
				if (!permissionsGranted) {
					log('No email permission from FB');
				}
			},
		);
	};

	responseApi = () => {
		(window as any).FB.api('/me', { fields: 'name' }, () => {
			this.checkPermissions();
		});
	};

	checkLoginState = (response: any) => {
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

	checkLoginAfterRefresh = (response: any) => {
		if (response.status === 'connected') {
			this.checkLoginState(response);
		}
	};

	render = () => null;
}

export default FacebookSDK;
