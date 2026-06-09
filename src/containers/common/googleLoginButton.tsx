import type { ComponentProps } from 'react';
import React, { Component, useMemo } from 'react';

import { Button } from '@headout/eevee';

import withCookies from 'HOC/withCookies';

import Conditional from 'Components/common/conditional';
import embedScript from 'Components/common/embedScript';
import GoogleAuth from 'Components/common/googleAuth';
import { notify } from 'Components/common/notify';

import { GoogleIconSvg } from 'Assets/svg/signIn';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import { sendCoralogixLog } from 'Utils/coralogix/log';
import { getGoogleLoginErrorMessage } from 'Utils/errorUtils';
import { getPostRequest } from 'Utils/fetchUtils';
import { getGoogleAppClientId } from 'Utils/keyUtils';
import { getHost, getUser, showGoogleLoginButton } from 'Utils/stateUtils';
import type { TIntlAdapter } from 'I18n/types';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { fetchUserDetails, signInUser } from 'Thunks/user';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	LOG_LEVELS,
	LOG_TITLES,
	LOGIN_EVENT,
	LOGIN_OPTION,
} from 'Constants/constants';

type GoogleLoginButtonElementsProps = {
	host?: string;
	handleSignIn?: (...args: any[]) => any;
	onSuccess?: (...args: any[]) => any;
	fetchUser?: (...args: any[]) => any;
	onClick?: (...args: any[]) => any;
	cookies?: any;
	user?: any;
	showGoogleLogin: boolean;
	intl: TIntlAdapter;
};

type GoogleLoginButtonElementsState = any;

enum EGoogleAuthErrors {
	POPUP_CLOSED_BY_USER = 'popup_closed_by_user',
	USER_CANCELLED = 'user_cancelled',
	CONSENT_REQUIRED = 'consent_required',
	CONSENT_DECLINED = 'consent_declined',
	ACCOUNT_DISABLED = 'account_disabled',
	ACCOUNT_RESTRICTED = 'account_restricted',
	ACCESS_DENIED = 'access_denied',
}

class GoogleLoginButtonElements extends Component<
	GoogleLoginButtonElementsProps,
	GoogleLoginButtonElementsState
> {
	state = {
		isProcessing: false,
		disabled: true,
	};

	componentDidMount() {
		const { fetchUser, cookies, showGoogleLogin, user } = this.props;

		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		if (!user) fetchUser({ cookies });

		if (!showGoogleLogin) return;

		if (!window || !(window as any).gapi) {
			embedScript({
				id: 'googleMerchantSurveyLib',
				type: 'text/javascript',
				scriptAsync: true,
				scriptSrc: 'https://apis.google.com/js/platform.js',
				isServer: typeof window === 'undefined',
				callback: this.googleScriptLoadObserver,
			});
		} else {
			// eslint-disable-next-line react/no-is-mounted
			this.setState({ disabled: false });
		}
	}

	onSignIn = () => {
		const auth2 = (window as any).gapi.auth2.getAuthInstance();
		auth2
			.signIn()
			.then(this.onAuthorization, (error: any) =>
				this.handleFailure(error),
			)
			.catch((error: any) => this.handleFailure(error));
	};

	onAuthorization = (googleUser: any) => {
		const { cookies, handleSignIn } = this.props;
		const token = googleUser.getAuthResponse().id_token;
		const request = getPostRequest({
			token,
		});

		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		handleSignIn({
			loginOption: LOGIN_OPTION.GOOGLE,
			request,
			cookies,
			onSuccess: this.onSuccessfulLogin,
			onFailure: this.handleFailure,
		});
	};

	onSuccessfulLogin = () => {
		const { onSuccess } = this.props;
		if (onSuccess) {
			onSuccess();
		}
		this.setState({ isProcessing: false });
		trackEvent({
			eventName: LOGIN_EVENT.SUCCESSFUL,
			source: LOGIN_OPTION.GOOGLE,
		});
		notify.show({
			text: this.props.intl.t('SUCCESSFULLY_SIGNED_IN'),
			type: 'success',
		});
	};

	formatAuthError = (error: { error: string }) => {
		const { error: authError } = error;

		const baseError = {
			status: 400,
			message: '',
		};

		switch (authError) {
			case EGoogleAuthErrors.POPUP_CLOSED_BY_USER:
			case EGoogleAuthErrors.USER_CANCELLED:
				return {
					...baseError,
					message: this.props.intl.t(
						'GOOGLE_AUTH_ERRORS.SIGNIN_CANCELLED',
					),
				};
			case EGoogleAuthErrors.CONSENT_REQUIRED:
			case EGoogleAuthErrors.CONSENT_DECLINED:
				return {
					...baseError,
					message: this.props.intl.t(
						'GOOGLE_AUTH_ERRORS.PERMISSION_DENIED',
					),
				};
			case EGoogleAuthErrors.ACCOUNT_DISABLED:
			case EGoogleAuthErrors.ACCOUNT_RESTRICTED:
			case EGoogleAuthErrors.ACCESS_DENIED:
				return {
					...baseError,
					message: this.props.intl.t(
						'GOOGLE_AUTH_ERRORS.ACCOUNT_DISABLED',
					),
				};
			default:
				return error;
		}
	};

	hasGoogleAuthLoaded = () => {
		if (!window || !(window as any).gapi) {
			return;
		}

		(window as any).gapi.load('auth2', () => {
			(window as any).gapi.auth2.init({
				client_id: getGoogleAppClientId(),
				plugin_name: 'Headout',
			});
			this.setState({ disabled: false });
			clearInterval((this as any).timer);
		});
	};

	googleScriptLoadObserver = () => {
		(this as any).timer = setInterval(this.hasGoogleAuthLoaded, 100);
	};

	handleClick = () => {
		const { onClick } = this.props;
		const { isProcessing } = this.state;
		if (onClick) {
			onClick();
		}
		if (!(window as any).gapi || isProcessing) {
			return;
		}
		this.setState({ isProcessing: true });
		this.onSignIn();
		trackEvent({
			eventName: 'Sign In Clicked Step2',
			type: LOGIN_OPTION.GOOGLE,
		});
	};

	handleFailure = (error: any) => {
		this.setState({ isProcessing: false });
		if (error) {
			const formattedAuthError = this.formatAuthError(error);
			notify.showNetworkError(formattedAuthError);

			const errorMessage = getGoogleLoginErrorMessage(
				error,
				formattedAuthError,
			);

			trackEvent({
				eventName: LOGIN_EVENT.FAILED,
				[ANALYTICS_PROPERTIES.SOURCE]: LOGIN_OPTION.GOOGLE,
				[ANALYTICS_PROPERTIES.ERROR_MESSAGE]: errorMessage,
			});

			sendCoralogixLog({
				title: LOG_TITLES.GOOGLE_AUTH_FAILED,
				severity: LOG_LEVELS.ERROR,
				metaData: {
					// Error details
					error,
					errorCode: error?.error,
					errorDetails: error?.details,

					// Browser & network
					userAgent: window?.navigator?.userAgent,
					cookiesEnabled: window?.navigator?.cookieEnabled,
					onLine: window?.navigator?.onLine,
					connectionType: (window?.navigator as any)?.connection
						?.effectiveType,

					// Page context
					currentUrl: window?.location?.href,

					// Google API state (matching our implementation)
					gapiScriptLoaded: !!(window as any)?.gapi, // platform.js loaded
					auth2ModuleLoaded: !!(window as any)?.gapi?.auth2, // gapi.load('auth2') completed
					auth2Initialized: !!(
						window as any
					)?.gapi?.auth2?.getAuthInstance?.(), // gapi.auth2.init() completed
					buttonDisabled: this.state.disabled, // component state
				},
				category: LOGIN_OPTION.GOOGLE,
			});
		}
	};

	render = () => {
		const { disabled, isProcessing } = this.state;
		const { host, showGoogleLogin } = this.props;
		return (
			<Conditional if={showGoogleLogin}>
				<GoogleAuth key='google-auth' host={host} />
				<Button
					as={'button'}
					btnType={'white'}
					primaryText={this.props.intl.t('CNF_CONTINUE.TITLE.GOOGLE')}
					icon={<GoogleIconSvg />}
					onClick={() => this.handleClick()}
					state={
						disabled
							? 'disabled'
							: isProcessing
							? 'loading'
							: 'default'
					}
					aria-label={this.props.intl.t('CNF_CONTINUE.TITLE.GOOGLE')}
					role='button'
					data-qa-marker='google-login-button'
					data-qa-id='google-login-button'
				></Button>
			</Conditional>
		);
	};
}

const mapStateToProps = (state: any) => ({
	user: getUser(state),
	host: getHost(state),
	showGoogleLogin: showGoogleLoginButton(state),
});

const mapDispatchToProps = {
	fetchUser: fetchUserDetails,
	handleSignIn: signInUser,
};

const GoogleLoginButtonConnected = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) => mapStateToProps(state));
	const dispatch = useAppDispatch();
	const dispatchProps = useMemo(() => {
		const b: any = {};
		for (const k of Object.keys(mapDispatchToProps))
			b[k] = (...a: any[]) =>
				dispatch((mapDispatchToProps as any)[k](...a));
		return b;
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [dispatch]);
	return (
		<GoogleLoginButtonElements
			{...ownProps}
			{...stateProps}
			{...dispatchProps}
		/>
	);
};

function GoogleLoginButtonWithIntl(
	props: Omit<ComponentProps<typeof GoogleLoginButtonConnected>, 'intl'>,
) {
	const intl = useIntlAdapter();
	return <GoogleLoginButtonConnected {...props} intl={intl} />;
}

const GoogleLoginButton = withCookies(GoogleLoginButtonWithIntl);

export default GoogleLoginButton;
