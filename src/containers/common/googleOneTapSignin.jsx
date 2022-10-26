import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import withCookies from 'HOC/withCookies';
import withAmp from 'HOC/withAmp';
import { notify } from 'Components/common/notify';
import embedScript from 'Components/common/embedScript';
import { signInUser } from 'Thunks/user';
import { trackEvent } from 'Utils/analytics';
import { showGoogleLoginButton } from 'Utils/stateUtils';
import { getGoogleAppClientId } from 'Utils/keyUtils';
import {
	GOOGLE_ONE_TAP,
	GOOGLE_ONE_TAP_SCRIPT,
	LOGIN_EVENT,
	LOGIN_RECIPES,
	LOGIN_OPTION,
} from 'Constants/constants';
import { isSignedIn } from 'Utils/userUtils';
import { error as logError } from 'Utils/logUtils';
import { isDevelopmentEnvironment } from 'Utils/envUtils';
import { getPostRequest } from 'Utils/fetchUtils';

class GoogleOneTapSigninHandler extends React.Component {
	constructor(props) {
		super(props);
		this.onAuthCallback = this.onAuthCallback.bind(this);
	}

	static propTypes = {
		cookies: PropTypes.object,
		amp: PropTypes.bool,
	};

	getPromptStatus = prompt => {
		switch (prompt?.getMomentType()) {
			case GOOGLE_ONE_TAP.MOMENT_TYPE.DISPLAY:
				if (prompt.isNotDisplayed()) {
					return {
						status: GOOGLE_ONE_TAP.UI_STATUS.NOT_DISPLAYED,
						reason: prompt.getNotDisplayedReason(),
					};
				}
				return {
					status: GOOGLE_ONE_TAP.UI_STATUS.DISPLAYED,
				};
			case GOOGLE_ONE_TAP.MOMENT_TYPE.SKIPPED:
				return {
					status: GOOGLE_ONE_TAP.UI_STATUS.SKIPPED,
					reason: prompt.getSkippedReason(),
				};
			case GOOGLE_ONE_TAP.MOMENT_TYPE.DISMISSED:
				return {
					status: GOOGLE_ONE_TAP.UI_STATUS.DISMISSED,
					reason: prompt.getDismissedReason(),
				};
			default:
				return {
					status: '',
					reason: '',
				};
		}
	};

	trackPrompt = prompt => {
		const { status, reason } = this.getPromptStatus(prompt);
		trackEvent({
			eventName: 'Google One Tap Prompt Initialised',
			...(status && { 'UI Status': status }),
			...(reason && { Reason: reason }),
		});
	};

	onInitScriptReady(callback) {
		window.google.accounts.id.initialize({
			client_id: getGoogleAppClientId(),
			callback,
			itp_support: false,
			cancel_on_tap_outside: false,
		});
		window.google.accounts.id.prompt(this.trackPrompt);
	}

	onLoginFailureCallback(error) {
		if (error) {
			logError(error);
			notify.showNetworkError(error);
		}
		trackEvent({
			eventName: LOGIN_EVENT.FAILED,
			source: LOGIN_OPTION.GOOGLE,
			recipe: LOGIN_RECIPES.GOOGLE_ONE_TAP_SIGNIN,
		});
	}

	onLoginSuccessCallback() {
		trackEvent({
			eventName: LOGIN_EVENT.SUCCESSFUL,
			source: LOGIN_OPTION.GOOGLE,
			recipe: LOGIN_RECIPES.GOOGLE_ONE_TAP_SIGNIN,
		});
	}

	onAuthCallback(response = {}) {
		const { cookies, handleSignIn } = this.props;
		const { credential: token } = response;
		const request = getPostRequest({
			token,
		});

		handleSignIn({
			loginOption: LOGIN_OPTION.GOOGLE,
			request,
			cookies,
			onSuccess: this.onLoginSuccessCallback,
			onFailure: this.onLoginFailureCallback,
		});
	}

	componentDidMount() {
		const { cookies, showGoogleLogin, amp } = this.props;
		if (
			!amp &&
			showGoogleLogin &&
			!isSignedIn(cookies) &&
			!document.getElementById('google-one-tap-script') &&
			!isDevelopmentEnvironment()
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

const mapDispatchToProps = {
	handleSignIn: signInUser,
};

const GoogleOneTapSignin = withAmp(
	withCookies(
		connect(mapStateToProps, mapDispatchToProps)(GoogleOneTapSigninHandler),
	),
);

export default GoogleOneTapSignin;
