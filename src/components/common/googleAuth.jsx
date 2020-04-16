import React from 'react';
import PropTypes from 'prop-types';
import KeyUtils from 'Utils/keyUtils';
import { showGoogleLoginButton } from 'Utils/hostUtils';
import embedScript from 'Components/common/embedScript';

class GoogleAuth extends React.Component {
	static propTypes = {
		host: PropTypes.string.isRequired,
	};

	componentDidMount() {
		const { host } = this.props;
		if (!showGoogleLoginButton({ host })) {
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
		if (!window || !window.gapi) {
			return;
		}
		window.gapi.load('auth2', () => {
			window.gapi.auth2.init({
				client_id: KeyUtils.getGoogleAppClientId(),
			});
		});
	};

	render() {
		return null;
	}
}

export default GoogleAuth;
