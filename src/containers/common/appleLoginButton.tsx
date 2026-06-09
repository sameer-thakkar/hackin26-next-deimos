import React, { useEffect, useMemo, useState } from 'react';
import { withRouter } from 'next/router';

import { Button } from '@headout/eevee';

import withCookies from 'HOC/withCookies';

import Conditional from 'Components/common/conditional';
import embedScript from 'Components/common/embedScript';
import { notify } from 'Components/common/notify';

import { AppleLogoSvg } from 'Assets/svg/trust/AppleLogoSvg';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import { sendCoralogixLog } from 'Utils/coralogix/log';
import { getAppleLoginErrorMessage } from 'Utils/errorUtils';
import { getPostRequest } from 'Utils/fetchUtils';
import { error } from 'Utils/logUtils';
import { getUser, showAppleLoginButton } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { signInUser } from 'Thunks/user';

import {
	APPLE_SIGN_IN,
	LOCALE_MAP,
	LOG_LEVELS,
	LOG_TITLES,
	LOGIN_EVENT,
	LOGIN_OPTION,
} from 'Constants/constants';

const AppleLoginButtonElements = ({
	params,
	cookies,
	showAppleLogin,
	handleSignIn,
	onSuccess,
}: any) => {
	const intl = useIntlAdapter();
	const { lang = 'en' } = params;
	const [isProcessing, setIsProcessing] = useState(false);

	useEffect(() => {
		if (!showAppleLogin) return;
		// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
		const locale = LOCALE_MAP[lang.toLowerCase()] || LOCALE_MAP['en'];
		embedScript({
			id: 'apple-auth-script',
			type: 'text/javascript',
			scriptAsync: true,
			scriptSrc: `https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/${locale}/appleid.auth.js`,
			isServer: typeof window === 'undefined',
			callback: () => {
				(window as any)?.AppleID?.auth?.init({
					clientId: APPLE_SIGN_IN.CLIENT_ID,
					scope: 'name email',
					redirectURI: window?.location.origin,
					usePopup: true,
				});
			},
		});
	}, [lang, showAppleLogin]);

	const successCallback = () => {
		if (onSuccess) {
			onSuccess();
		}
		trackEvent({
			eventName: LOGIN_EVENT.SUCCESSFUL,
			source: LOGIN_OPTION.APPLE,
		});
		notify.show({
			text: intl.t('SUCCESSFULLY_SIGNED_IN'),
			type: 'success',
		});
	};

	const failureCallback = (err?: any) => {
		const errorMessage = getAppleLoginErrorMessage(err);

		trackEvent({
			eventName: LOGIN_EVENT.FAILED,
			source: LOGIN_OPTION.APPLE,
			...(errorMessage && { errorMessage }),
		});

		notify.show({
			text: intl.t('SIGN_IN_FAILED'),
			type: 'error',
		});

		if (err) {
			sendCoralogixLog({
				title: LOG_TITLES.APPLE_AUTH_FAILED,
				severity: LOG_LEVELS.ERROR,
				metaData: {
					// Error details
					error: err,
					errorCode: err?.error,
					errorMessage,

					// Browser & network
					userAgent: window?.navigator?.userAgent,
					cookiesEnabled: window?.navigator?.cookieEnabled,
					onLine: window?.navigator?.onLine,
					connectionType: (window?.navigator as any)?.connection
						?.effectiveType,

					// Page context
					currentUrl: window?.location?.href,

					// Apple SDK state
					appleIdLoaded: !!(window as any)?.AppleID,
					appleAuthLoaded: !!(window as any)?.AppleID?.auth,
				},
				category: LOGIN_OPTION.APPLE,
			});
		}
	};

	const handleClick = () => {
		setIsProcessing(true);
		(window as any)?.AppleID?.auth
			?.signIn()
			.then((res: any) => {
				const request = getPostRequest({
					authorizationCode: res.authorization.code,
					clientId: APPLE_SIGN_IN.CLIENT_ID,
				});
				handleSignIn({
					loginOption: LOGIN_OPTION.APPLE,
					request,
					cookies,
					onSuccess: successCallback,
					onFailure: failureCallback,
				});
				setIsProcessing(false);
			})
			.catch((err: any) => {
				setIsProcessing(false);
				error(err);
				failureCallback(err);
			});

		trackEvent({
			eventName: 'Sign In Clicked Step2',
			type: LOGIN_OPTION.APPLE,
		});
	};

	return (
		<Conditional if={showAppleLogin}>
			<Button
				as={'button'}
				btnType='white'
				primaryText={intl.t('CNF_CONTINUE.TITLE.APPLE')}
				onClick={handleClick}
				role='button'
				aria-label={intl.t('CNF_CONTINUE.TITLE.APPLE')}
				state={isProcessing ? 'loading' : 'default'}
				icon={
					<AppleLogoSvg
						alt='Apple Logo'
						width={'1rem'}
						height={'1rem'}
					/>
				}
				data-qa-marker='apple-login-button'
				data-qa-id='apple-login-button'
			/>
		</Conditional>
	);
};

const mapStateToProps = (state: any, ownProps: any) => ({
	user: getUser(state),
	params: ownProps.router.query,
	showAppleLogin: showAppleLoginButton(state),
});

const mapDispatchToProps = {
	handleSignIn: signInUser,
};

const ConnectedAppleLoginButton = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, ownProps),
	);
	const dispatch = useAppDispatch();
	const dispatchProps = useMemo(() => {
		const b: any = {};
		for (const k of Object.keys(mapDispatchToProps))
			b[k] = (...a: any[]) =>
				dispatch((mapDispatchToProps as any)[k](...a));
		return b;
	}, [dispatch]);
	return (
		<AppleLoginButtonElements
			{...ownProps}
			{...stateProps}
			{...dispatchProps}
		/>
	);
};

const AppleLoginButton = withCookies(withRouter(ConnectedAppleLoginButton));

export default AppleLoginButton;
