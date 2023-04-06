import React from 'react';
import { connect } from 'react-redux';

import withCookies from 'HOC/withCookies';

import embedScript from 'Components/common/embedScript';
import { notify } from 'Components/common/notify';

import { trackEvent } from 'Utils/analytics';
import { isDevelopmentEnvironment } from 'Utils/envUtils';
import { getPostRequest } from 'Utils/fetchUtils';
import { getGoogleAppClientId } from 'Utils/keyUtils';
import { error as logError } from 'Utils/logUtils';
import { showGoogleLoginButton } from 'Utils/stateUtils';
import { isSignedIn } from 'Utils/userUtils';

import { signInUser } from 'Thunks/user';

import {
	GOOGLE_ONE_TAP,
	GOOGLE_ONE_TAP_SCRIPT,
	LOGIN_EVENT,
	LOGIN_OPTION,
	LOGIN_RECIPES,
} from 'Constants/constants';

type GoogleOneTapSigninHandlerProps = {
	cookies?: any;
};

class GoogleOneTapSigninHandler extends React.Component<GoogleOneTapSigninHandlerProps> {
	constructor(props: GoogleOneTapSigninHandlerProps) {
		super(props);
		this.onAuthCallback = this.onAuthCallback.bind(this);
	}

	getPromptStatus = (prompt: any) => {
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

	trackPrompt = (prompt: any) => {
		const { status, reason } = this.getPromptStatus(prompt);
		trackEvent({
			eventName: 'Google One Tap Prompt Initialised',
			...(status && { 'UI Status': status }),
			...(reason && { Reason: reason }),
		});
	};

	onInitScriptReady = (callback: any) => {
		if (!(window as any).google) {
			return;
		}

		(window as any).google.accounts.id.initialize({
			client_id: getGoogleAppClientId(),
			callback,
			itp_support: false,
			cancel_on_tap_outside: false,
		});
		(window as any).google.accounts.id.prompt(this.trackPrompt);
	};

	onLoginFailureCallback(error: any) {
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
		// @ts-expect-error TS(2339): Property 'handleSignIn' does not exist on type 'Re... Remove this comment to see the full error message
		const { cookies, handleSignIn } = this.props;
		// @ts-expect-error TS(2339): Property 'credential' does not exist on type '{}'.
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
		// @ts-expect-error TS(2339): Property 'showGoogleLogin' does not exist on type ... Remove this comment to see the full error message
		const { cookies, showGoogleLogin } = this.props;
		if (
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

const mapStateToProps = (state: any) => ({
	showGoogleLogin: showGoogleLoginButton(state),
});

const mapDispatchToProps = {
	handleSignIn: signInUser,
};

const GoogleOneTapSignin = withCookies(
	connect(mapStateToProps, mapDispatchToProps)(GoogleOneTapSigninHandler),
);

export default GoogleOneTapSignin;
