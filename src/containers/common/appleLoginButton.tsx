import React, { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';

import { Button } from '@headout/eevee';

import withCookies from 'HOC/withCookies';

import Conditional from 'Components/common/conditional';
import embedScript from 'Components/common/embedScript';
import { notify } from 'Components/common/notify';

import { AppleLogoSvg } from 'Assets/svg/trust/AppleLogoSvg';

import { trackEvent } from 'Utils/analytics';
import { getPostRequest } from 'Utils/fetchUtils';
import { error } from 'Utils/logUtils';
import { getUser, showAppleLoginButton } from 'Utils/stateUtils';

import { signInUser } from 'Thunks/user';

import { CITY_PAGE } from 'Constants/analytics';
import {
	APPLE_SIGN_IN,
	LOCALE_MAP,
	LOGIN_EVENT,
	LOGIN_MODAL_FLOW_TYPE,
	LOGIN_OPTION,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

const AppleLoginButtonElements = ({
	params,
	cookies,
	showAppleLogin,
	handleSignIn,
	onSuccess,
	onClick,
	flowType,
}: any) => {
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
				(window as any)?.AppleID.auth.init({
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
			flowType:
				flowType === LOGIN_MODAL_FLOW_TYPE.CAMPAIGN
					? CITY_PAGE.TOFU_COUPON
					: null,
		});
		if (flowType !== LOGIN_MODAL_FLOW_TYPE.CAMPAIGN) {
			notify.show(strings.SUCCESSFULLY_SIGNED_IN, 'success');
		}
	};

	const failureCallback = () => {
		trackEvent({
			eventName: LOGIN_EVENT.FAILED,
			source: LOGIN_OPTION.APPLE,
		});
		notify.show(strings.SIGN_IN_FAILED, 'error');
	};

	const handleClick = () => {
		setIsProcessing(true);
		(window as any)?.AppleID.auth
			.signIn()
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
			});

		onClick?.();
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
				primaryText={strings.CNF_CONTINUE.TITLE.APPLE}
				onClick={handleClick}
				role='button'
				aria-label={strings.CNF_CONTINUE.TITLE.APPLE}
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

const AppleLoginButton = withCookies(
	withRouter(
		connect(mapStateToProps, mapDispatchToProps)(AppleLoginButtonElements),
	),
);

export default AppleLoginButton;
