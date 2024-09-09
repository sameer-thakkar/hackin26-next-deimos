import React from 'react';
import { connect } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import withCookies from 'HOC/withCookies';

import Conditional from 'Components/common/conditional';
import embedScript from 'Components/common/embedScript';
import GoogleAuth from 'Components/common/googleAuth';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { notify } from 'Components/common/notify';

import { GoogleIconSvg } from 'Assets/svg/signIn';

import { trackEvent } from 'Utils/analytics';
import { getPostRequest } from 'Utils/fetchUtils';
import { getGoogleAppClientId } from 'Utils/keyUtils';
import { error as logError } from 'Utils/logUtils';
import { getHost, getUser, showGoogleLoginButton } from 'Utils/stateUtils';

import { fetchUserDetails, signInUser } from 'Thunks/user';

import { LOGIN_EVENT, LOGIN_OPTION } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const GoogleButton = styled.div`
	&.google-login-button {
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
	}

	&.google-login-button-disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}
`;

type GoogleLoginButtonElementsProps = {
	host?: string;
	handleSignIn?: (...args: any[]) => any;
	onSuccess?: (...args: any[]) => any;
	fetchUser?: (...args: any[]) => any;
	onClick?: (...args: any[]) => any;
	cookies?: any;
	user?: any;
	showGoogleLogin: boolean;
};

type GoogleLoginButtonElementsState = any;

class GoogleLoginButtonElements extends React.Component<
	GoogleLoginButtonElementsProps,
	GoogleLoginButtonElementsState
> {
	state = {
		isProcessing: false,
		loading: true,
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
			this.setState({ loading: false });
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
		trackEvent({
			eventName: LOGIN_EVENT.SUCCESSFUL,
			source: LOGIN_OPTION.GOOGLE,
		});
	};

	hasGoogleAuthLoaded = () => {
		if (!window || !(window as any).gapi) {
			return;
		}

		(window as any).gapi.load('auth2', () => {
			(window as any).gapi.auth2.init({
				client_id: getGoogleAppClientId(),
			});
			this.setState({ loading: false });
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
			logError(error);
			notify.showNetworkError(error);
		}
		trackEvent({
			eventName: LOGIN_EVENT.FAILED,
			source: LOGIN_OPTION.GOOGLE,
		});
	};

	render = () => {
		const { loading } = this.state;
		const { host, showGoogleLogin } = this.props;
		return (
			<Conditional if={showGoogleLogin}>
				{/* @ts-expect-error TS(2322): Type 'string' is not assignable to type 'never'. */}
				<GoogleAuth key='google-auth' host={host} />
				<GoogleButton
					onClick={() => this.handleClick()}
					className={`login-button google-login-button ${
						loading ? 'google-login-button-disabled' : ''
					}`}
					aria-label={strings.CNF_CONTINUE.TITLE.GOOGLE}
					role='button'
				>
					<GoogleIconSvg />
					<LSpan>{strings.CNF_CONTINUE.TITLE.GOOGLE}</LSpan>
				</GoogleButton>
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

const GoogleLoginButton = withCookies(
	connect(mapStateToProps, mapDispatchToProps)(GoogleLoginButtonElements),
);

export default GoogleLoginButton;
