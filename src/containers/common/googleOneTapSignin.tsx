import { useEffect } from 'react';

import withCookies from 'HOC/withCookies';

import embedScript from 'Components/common/embedScript';
import { notify } from 'Components/common/notify';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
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
	LOGIN_EVENT,
	LOGIN_OPTION,
	LOGIN_RECIPES,
} from 'Constants/constants';

type GoogleOneTapSignInHandlerProps = {
	cookies?: any;
};

const GoogleOneTapSignInHandler = ({
	cookies,
}: GoogleOneTapSignInHandlerProps) => {
	const showGoogleLogin = useAppSelector(showGoogleLoginButton);
	const dispatch = useAppDispatch();

	const getPromptStatus = (
		prompt: any,
	): {
		status: string;
		reason?: string;
	} => {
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

	const trackPrompt = (prompt: any) => {
		const { status, reason } = getPromptStatus(prompt);
		trackEvent({
			eventName: 'Google One Tap Prompt Initialised',
			...(status && { 'UI Status': status }),
			...(reason && { Reason: reason }),
		});
	};

	const onInitScriptReady = (callback: any) => {
		if (!window.google) {
			return;
		}

		(window as any).google.accounts.id.initialize({
			client_id: getGoogleAppClientId(),
			callback,
			itp_support: false,
			cancel_on_tap_outside: false,
		});
		(window as any).google.accounts.id.prompt(trackPrompt);
	};

	const onLoginFailureCallback = (error: any) => {
		if (error) {
			logError(error);
			notify.showNetworkError(error);
		}
		trackEvent({
			eventName: LOGIN_EVENT.FAILED,
			source: LOGIN_OPTION.GOOGLE,
			recipe: LOGIN_RECIPES.GOOGLE_ONE_TAP_SIGNIN,
		});
	};

	const onLoginSuccessCallback = () => {
		trackEvent({
			eventName: LOGIN_EVENT.SUCCESSFUL,
			source: LOGIN_OPTION.GOOGLE,
			recipe: LOGIN_RECIPES.GOOGLE_ONE_TAP_SIGNIN,
		});
	};

	const onAuthCallback = (response: any = {}) => {
		const { credential: token } = response;

		const request = getPostRequest({
			token,
		});

		dispatch(
			signInUser({
				loginOption: LOGIN_OPTION.GOOGLE,
				request,
				cookies,
				onSuccess: onLoginSuccessCallback,
				onFailure: onLoginFailureCallback,
			}),
		);
	};

	const onUnmount = () => {
		const googleOneTapScript = document.getElementById(
			GOOGLE_ONE_TAP.SCRIPT_ID,
		);
		const googleOneTapSdk: any = window.google;

		// Remove if popup is already present on the DOM
		if (googleOneTapSdk) {
			googleOneTapSdk.accounts?.id?.cancel();
		}

		googleOneTapScript?.remove();
	};

	useEffect(() => {
		if (
			showGoogleLogin &&
			!isSignedIn(cookies) &&
			!document.getElementById(GOOGLE_ONE_TAP.SCRIPT_ID) &&
			!isDevelopmentEnvironment()
		) {
			embedScript({
				scriptSrc: GOOGLE_ONE_TAP.SCRIPT_URL,
				id: GOOGLE_ONE_TAP.SCRIPT_ID,
				type: 'text/javascript',
				isServer: typeof window === 'undefined',
				scriptAsync: true,
				callback: () => onInitScriptReady(onAuthCallback),
			});
		}

		return () => onUnmount();
		// eslint-disable-next-line react-hooks/exhaustive-deps -- Not required
	}, []);

	return null;
};

const GoogleOneTapSignIn = withCookies(GoogleOneTapSignInHandler);

export default GoogleOneTapSignIn;
