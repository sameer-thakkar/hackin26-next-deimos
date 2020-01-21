import React from 'react';
import PropTypes from 'prop-types';
import KeyUtils from 'Utils/keyUtils';
import { isWhitelabel } from 'Utils/hostUtils';

class GoogleAuth extends React.Component {
	static propTypes = {
		host: PropTypes.string.isRequired,
	};

	componentDidMount() {
		const { host } = this.props;
		if (!window || !window.gapi || isWhitelabel({ host })) {
			return;
		}
		this.initGoogleAuth();
	}

	initGoogleAuth = () => {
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
