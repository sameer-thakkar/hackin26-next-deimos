'use client';

import React, { useEffect, useState } from 'react';
import type { TDomainConfig } from 'app/src/api/domain';
import type { TLanguage } from 'app/src/api/language';
import type { TUser } from 'app/src/api/user';
import { signInUser } from 'app/src/api/user';
import { useAtomValue } from 'jotai';

import { Button } from '@headout/eevee';

import Conditional from 'Components/common/conditional';
import embedScript from 'Components/common/embedScript';

import { AppleLogoSvg } from 'Assets/svg/trust/AppleLogoSvg';

import { dictionaryAtom } from 'State/atoms/dictionary';
import { domainAtom } from 'State/atoms/domain';
import { languageAtom } from 'State/atoms/language';
import { trackEvent } from 'Utils/analytics';
import { getPostRequest } from 'Utils/fetchUtils';
import { error } from 'Utils/logUtils';

import {
	APPLE_SIGN_IN,
	LOCALE_MAP,
	LOGIN_EVENT,
	LOGIN_OPTION,
} from 'Constants/constants';

type TProps = {
	onSuccess: (user: TUser) => void;
	onFailure: () => void;
};

const AppleLoginButton = ({ onSuccess, onFailure }: TProps) => {
	const { code: lang } = useAtomValue(languageAtom) as TLanguage;
	const {
		login: { showAppleLoginButton: showAppleLogin },
	} = useAtomValue(domainAtom) as TDomainConfig;
	const dictionary = useAtomValue(dictionaryAtom);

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
				(window as any)?.AppleID.auth.init({
					clientId: APPLE_SIGN_IN.CLIENT_ID,
					scope: 'name email',
					redirectURI: window?.location.origin,
					usePopup: true,
				});
			},
		});
	}, [lang, showAppleLogin]);

	const successCallback = (user: TUser) => {
		onSuccess(user);
		trackEvent({
			eventName: LOGIN_EVENT.SUCCESSFUL,
			source: LOGIN_OPTION.APPLE,
		});
	};

	const failureCallback = () => {
		onFailure();
		trackEvent({
			eventName: LOGIN_EVENT.FAILED,
			source: LOGIN_OPTION.APPLE,
		});
	};

	const handleClick = () => {
		setIsProcessing(true);
		(window as any)?.AppleID.auth
			.signIn()
			.then(async (res: any) => {
				const request = getPostRequest({
					authorizationCode: res.authorization.code,
					clientId: APPLE_SIGN_IN.CLIENT_ID,
				});
				await signInUser({
					loginOption: LOGIN_OPTION.APPLE,
					request,
					onSuccess: successCallback,
					onFailure: failureCallback,
				});
				setIsProcessing(false);
			})
			.catch((err: any) => {
				setIsProcessing(false);
				error(err);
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
				primaryText={dictionary.CNF_CONTINUE.TITLE.APPLE}
				onClick={handleClick}
				role='button'
				aria-label={dictionary.CNF_CONTINUE.TITLE.APPLE}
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

export default AppleLoginButton;
