import React from 'react';

import { useAppSelector } from 'Hooks/useAppSelector';
import { getGoogleAppClientId } from 'Utils/keyUtils';
import { getHost, showGoogleLoginButton } from 'Utils/stateUtils';

import embedScript from './embedScript';

type GoogleAuthProps = {
	showGoogleLogin?: boolean;
};

class GoogleAuth extends React.Component<GoogleAuthProps> {
	componentDidMount() {
		const { showGoogleLogin } = this.props;
		if (!showGoogleLogin) {
			return;
		}
		embedScript({
			id: 'googleMerchantSurveyLib',
			type: 'text/javascript',
			scriptAsync: true,
			scriptSrc: 'https://apis.google.com/js/platform.js',
			isServer: typeof window === 'undefined',
			callback: this.initGoogleAuth,
		});
	}

	initGoogleAuth = () => {
		if (!window || !(window as any).gapi) {
			return;
		}
		(window as any).gapi.load('auth2', () => {
			(window as any).gapi.auth2.init({
				client_id: getGoogleAppClientId(),
				plugin_name: 'Headout',
			});
		});
	};

	render() {
		return null;
	}
}

const mapStateToProps = (state: any) => ({
	host: getHost(state),
	showGoogleLogin: showGoogleLoginButton(state),
});

const ConnectedGoogleAuth = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) => mapStateToProps(state));
	return <GoogleAuth {...ownProps} {...stateProps} />;
};

export default ConnectedGoogleAuth;
