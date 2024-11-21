'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { TDomainConfig } from 'app/src/api/domain';
import type { TUser } from 'app/src/api/user';
import { signInUser } from 'app/src/api/user';
import { useAtomValue } from 'jotai';

import { Button } from '@headout/eevee';

import Conditional from 'Components/common/conditional';
import embedScript from 'Components/common/embedScript';
import { notify } from 'Components/common/notify';

import { GoogleIconSvg } from 'Assets/svg/signIn';

import { dictionaryAtom } from 'State/atoms/dictionary';
import { domainAtom } from 'State/atoms/domain';
import { userAtom } from 'State/atoms/user';
import { trackEvent } from 'Utils/analytics';
import { getPostRequest } from 'Utils/fetchUtils';
import { getGoogleAppClientId } from 'Utils/keyUtils';
import { error as logError } from 'Utils/logUtils';

import { LOGIN_EVENT, LOGIN_OPTION } from 'Constants/constants';

import GoogleAuth from './googleAuth';

enum EGoogleAuthErrors {
	POPUP_CLOSED_BY_USER = 'popup_closed_by_user',
	USER_CANCELLED = 'user_cancelled',
	CONSENT_REQUIRED = 'consent_required',
	CONSENT_DECLINED = 'consent_declined',
	ACCOUNT_DISABLED = 'account_disabled',
	ACCOUNT_RESTRICTED = 'account_restricted',
	ACCESS_DENIED = 'access_denied',
}

type TProps = {
	onSuccess: (user: TUser) => void;
	onFailure: () => void;
	onClick?: (...args: any[]) => any;
};

const GoogleLoginButton = ({ onSuccess, onFailure, onClick }: TProps) => {
	const {
		login: { showGoogleLoginButton: showGoogleLogin },
	} = useAtomValue(domainAtom) as TDomainConfig;
	const user = useAtomValue(userAtom);
	const dictionary = useAtomValue(dictionaryAtom);

	const timer = useRef<NodeJS.Timer | null>(null);
	const [isProcessing, setIsProcessing] = useState(false);
	const [disabled, setDisabled] = useState(true);

	const googleScriptLoadObserver = useCallback(() => {
		timer.current = setInterval(hasGoogleAuthLoaded, 100);
	}, []);

	useEffect(() => {
		if (user || !showGoogleLogin) return;

		if (!window || !(window as any).gapi) {
			embedScript({
				id: 'googleMerchantSurveyLib',
				type: 'text/javascript',
				scriptAsync: true,
				scriptSrc: 'https://apis.google.com/js/platform.js',
				isServer: typeof window === 'undefined',
				callback: googleScriptLoadObserver,
			});
		} else {
			setDisabled(false);
		}
	}, [googleScriptLoadObserver, showGoogleLogin, user]);

	const onSignIn = () => {
		const auth2 = (window as any).gapi.auth2.getAuthInstance();
		auth2
			.signIn()
			.then(onAuthorization, (error: any) => handleFailure(error))
			.catch((error: any) => handleFailure(error));
	};

	const onAuthorization = (googleUser: any) => {
		const token = googleUser.getAuthResponse().id_token;
		const request = getPostRequest({
			token,
		});

		signInUser({
			loginOption: LOGIN_OPTION.GOOGLE,
			request,
			onSuccess: onSuccessfulLogin,
			onFailure: handleFailure,
		});
	};

	const onSuccessfulLogin = (user: TUser) => {
		onSuccess(user);
		setIsProcessing(false);
		trackEvent({
			eventName: LOGIN_EVENT.SUCCESSFUL,
			source: LOGIN_OPTION.GOOGLE,
		});
	};

	const formatAuthError = (error: { error: string }) => {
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
					message: dictionary.GOOGLE_AUTH_ERRORS.SIGNIN_CANCELLED,
				};
			case EGoogleAuthErrors.CONSENT_REQUIRED:
			case EGoogleAuthErrors.CONSENT_DECLINED:
				return {
					...baseError,
					message: dictionary.GOOGLE_AUTH_ERRORS.PERMISSION_DENIED,
				};
			case EGoogleAuthErrors.ACCOUNT_DISABLED:
			case EGoogleAuthErrors.ACCOUNT_RESTRICTED:
			case EGoogleAuthErrors.ACCESS_DENIED:
				return {
					...baseError,
					message: dictionary.GOOGLE_AUTH_ERRORS.ACCOUNT_DISABLED,
				};
			default:
				return error;
		}
	};

	const hasGoogleAuthLoaded = () => {
		if (!window || !(window as any).gapi) {
			return;
		}

		(window as any).gapi.load('auth2', () => {
			(window as any).gapi.auth2.init({
				client_id: getGoogleAppClientId(),
				plugin_name: 'Headout',
			});
			setDisabled(false);
			clearInterval(timer.current as NodeJS.Timer);
		});
	};

	const handleClick = () => {
		if (onClick) {
			onClick();
		}
		if (!(window as any).gapi || isProcessing) {
			return;
		}
		setIsProcessing(true);
		onSignIn();
		trackEvent({
			eventName: 'Sign In Clicked Step2',
			type: LOGIN_OPTION.GOOGLE,
		});
	};

	const handleFailure = (error: any) => {
		setIsProcessing(false);
		onFailure();
		if (error) {
			logError(error);
			const formattedAuthError = formatAuthError(error);
			notify.showNetworkError(formattedAuthError);
		}
		trackEvent({
			eventName: LOGIN_EVENT.FAILED,
			source: LOGIN_OPTION.GOOGLE,
		});
	};

	return (
		<Conditional if={showGoogleLogin}>
			<GoogleAuth key='google-auth' />
			<Button
				as={'button'}
				btnType={'white'}
				primaryText={dictionary.CNF_CONTINUE.TITLE.GOOGLE}
				icon={<GoogleIconSvg />}
				onClick={() => handleClick()}
				state={
					disabled ? 'disabled' : isProcessing ? 'loading' : 'default'
				}
				aria-label={dictionary.CNF_CONTINUE.TITLE.GOOGLE}
				role='button'
				data-qa-marker='google-login-button'
				data-qa-id='google-login-button'
			></Button>
		</Conditional>
	);
};

export default GoogleLoginButton;
