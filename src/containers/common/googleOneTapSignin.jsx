import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import withCookies from 'HOC/withCookies';
import withAmp from 'HOC/withAmp';
import { notify } from 'Components/common/notify';
import embedScript from 'Components/common/embedScript';
import { submitGoogleAuthToken } from 'Thunks/user';
import { trackEvent } from 'Utils/analytics';
import { showGoogleLoginButton } from 'Utils/stateUtils';
import { getGoogleAppClientId } from 'Utils/keyUtils';
import {
	GOOGLE_ONE_TAP_SCRIPT,
	LOGIN_EVENT,
	LOGIN_RECIPES,
	LOGIN_TYPE,
} from 'Constants/constants';
import { isSignedIn } from 'Utils/userUtils';
import { error as logError } from 'Utils/logUtils';

class GoogleOneTapSigninHandler extends React.Component {
	constructor(props) {
		super(props);
		this.onAuthCallback = this.onAuthCallback.bind(this);
	}

	static propTypes = {
		cookies: PropTypes.object,
		amp: PropTypes.bool,
	};

	onInitScriptReady(callback) {
		window.google.accounts.id.initialize({
			client_id: getGoogleAppClientId(),
			callback,
			cancel_on_tap_outside: false,
		});
		window.google.accounts.id.prompt();
	}

	onLoginFailureCallback(error) {
		if (error) {
			logError(error);
			notify.showNetworkError(error);
		}
		trackEvent({
			eventName: LOGIN_EVENT.FAILED,
			source: LOGIN_TYPE.GOOGLE,
			recipe: LOGIN_RECIPES.GOOGLE_ONE_TAP_SIGNIN,
		});
	}

	onLoginSuccessCallback() {
		trackEvent({
			eventName: LOGIN_EVENT.SUCCESSFUL,
			source: LOGIN_TYPE.GOOGLE,
			recipe: LOGIN_RECIPES.GOOGLE_ONE_TAP_SIGNIN,
		});
	}

	onAuthCallback(response = {}) {
		const { cookies, sendToken } = this.props;
		const { credential: token } = response;

		sendToken(
			{ token, cookies },
			this.onLoginSuccessCallback,
			this.onLoginFailureCallback,
		);
	}

	componentDidMount() {
		const { cookies, showGoogleLogin, amp } = this.props;
		if (
			!amp &&
			showGoogleLogin &&
			!isSignedIn(cookies) &&
			!document.getElementById('google-one-tap-script')
		) {
			embedScript({
				scriptSrc: GOOGLE_ONE_TAP_SCRIPT,
				id: 'google-one-tap-script',
				type: 'text/javascript',
				isServer: typeof window === 'undefined',
				scriptAsync: true,
				callback: () => this.onInitScriptReady(this.onAuthCallback),
			});
		}
	}

	render() {
		return null;
	}
}

const mapStateToProps = state => ({
	showGoogleLogin: showGoogleLoginButton(state),
});

const mapDispatchToProps = dispatch => ({
	sendToken: ({ token, cookies }, successCallback, failureCallback) => {
		dispatch(
			submitGoogleAuthToken(
				{ token, cookies },
				successCallback,
				failureCallback,
			),
		);
	},
});

const GoogleOneTapSignin = withAmp(
	withCookies(
		connect(mapStateToProps, mapDispatchToProps)(GoogleOneTapSigninHandler),
	),
);

export default GoogleOneTapSignin;
