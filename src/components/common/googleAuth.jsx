import React from 'react';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';

import { getGoogleAppClientId } from 'Utils/keyUtils';
import { getHost, showGoogleLoginButton } from 'Utils/stateUtils';

import embedScript from './embedScript';

class GoogleAuth extends React.Component {
	static propTypes = {
		showGoogleLogin: PropTypes.bool,
	};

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
		if (!window || !window.gapi) {
			return;
		}
		window.gapi.load('auth2', () => {
			window.gapi.auth2.init({
				client_id: getGoogleAppClientId(),
			});
		});
	};

	render() {
		return null;
	}
}

const mapStateToProps = state => ({
	host: getHost(state),
	showGoogleLogin: showGoogleLoginButton(state),
});

export default connect(mapStateToProps, null)(GoogleAuth);
