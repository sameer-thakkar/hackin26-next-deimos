import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import withCookies from 'HOC/withCookies';

import Conditional from 'Components/common/conditional';
import embedScript from 'Components/common/embedScript';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { AppleLogoSvg } from 'Assets/svg/trust/AppleLogoSvg';

import { trackEvent } from 'Utils/analytics';
import { getPostRequest } from 'Utils/fetchUtils';
import { error } from 'Utils/logUtils';
import { getUser, showAppleLoginButton } from 'Utils/stateUtils';

import { signInUser } from 'Thunks/user';

import {
	APPLE_SIGN_IN,
	LOCALE_MAP,
	LOGIN_EVENT,
	LOGIN_OPTION,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const AppleButton = styled.div`
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 0.875rem 0.625rem;
	background: ${colors.WHITE};
	cursor: pointer;
	border-radius: 0.375rem;
	transition: all 0.2s ease-in-out 0;
	border: 1px solid ${colors.GREY_DS.G6};
	column-gap: 0.5rem;

	svg {
		width: 1rem;
		height: 1rem;
	}

	span {
		color: ${colors.GREY_DS.G2} !important;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	}
`;

const AppleLoginButtonElements = ({
	params,
	cookies,
	showAppleLogin,
	handleSignIn,
	onSuccess,
}: any) => {
	const { lang = 'en' } = params;

	React.useEffect(() => {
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
		});
	};

	const failureCallback = () => {
		trackEvent({
			eventName: LOGIN_EVENT.FAILED,
			source: LOGIN_OPTION.APPLE,
		});
	};

	const handleClick = () => {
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
			})
			.catch((err: any) => error(err));

		trackEvent({
			eventName: 'Sign In Clicked Step2',
			type: LOGIN_OPTION.APPLE,
		});
	};

	return (
		<Conditional if={showAppleLogin}>
			<AppleButton
				className='login-button'
				onClick={handleClick}
				aria-label={strings.CNF_CONTINUE.TITLE.APPLE}
				role='button'
			>
				<AppleLogoSvg alt='Apple Logo' />
				<LSpan>{strings.CNF_CONTINUE.TITLE.APPLE}</LSpan>
			</AppleButton>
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
