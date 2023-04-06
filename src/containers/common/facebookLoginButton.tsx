import React from 'react';
import { connect } from 'react-redux';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import withCookies from 'HOC/withCookies';

import embedScript from 'Components/common/embedScript';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { notify } from 'Components/common/notify';

import { FbIconSvg } from 'Assets/svg/signIn';

import { trackEvent } from 'Utils/analytics';
import { getPostRequest } from 'Utils/fetchUtils';
import { getFBAppId } from 'Utils/keyUtils';
import { error as logError } from 'Utils/logUtils';
import { getUser } from 'Utils/stateUtils';

import { fetchUserDetails, signInUser } from 'Thunks/user';

import { LOGIN_EVENT, LOGIN_OPTION } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const FacebookButton = styled.div`
	&.fb-login-button {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 1.4rem 1rem;
		background: ${colors.WHITE};
		cursor: pointer;
		border-radius: 0.6rem;
		transition: all 0.2s ease-in-out 0;
		border: 1px solid ${colors.GREY_DS.G6};
		column-gap: 0.8rem;

		svg {
			width: 1.6rem;
			height: 1.6rem;
			fill: #4267b2;
		}

		span {
			color: ${colors.GREY_DS.G2} !important;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		}
	}

	&.fb-login-button-disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}
`;

type OwnFacebookLoginButtonElementsProps = {
	handleSignIn?: (...args: any[]) => any;
	onSuccess?: (...args: any[]) => any;
	failureCallback?: (...args: any[]) => any;
	fetchUser?: (...args: any[]) => any;
	appId?: string;
	xfbml?: boolean;
	scope?: string;
	autoLoad?: boolean;
	version?: string;
	onClick?: (...args: any[]) => any;
	cookies?: any;
	user?: any;
};

type FacebookLoginButtonElementsState = any;

type FacebookLoginButtonElementsProps = OwnFacebookLoginButtonElementsProps &
	typeof FacebookLoginButtonElements.defaultProps;
class FacebookLoginButtonElements extends React.Component<
	FacebookLoginButtonElementsProps,
	FacebookLoginButtonElementsState
> {
	static defaultProps = {
		scope: 'public_profile,email',
		xfbml: true,
		version: '12.0',
		appId: getFBAppId(),
	};

	constructor(props: FacebookLoginButtonElementsProps) {
		super(props);
		this.state = {
			isProcessing: false,
			loading: true,
		};
		(this as any).svg = require('Static/svg/sign-in.svg');
	}

	componentDidMount() {
		const { fetchUser, cookies, user } = this.props;

		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		if (!user) fetchUser({ cookies });

		if (!window || !(window as any).FB) {
			embedScript({
				id: 'facebookMerchantSurveyLib',
				type: 'text/javascript',
				scriptAsync: true,
				scriptSrc: 'https://connect.facebook.net/en_US/sdk.js',
				isServer: typeof window === 'undefined',
				callback: this.facebookScriptLoadObserver,
			});
		} else {
			this.setState({ loading: false });
		}
	}

	onSuccessfulLogin = () => {
		const { onSuccess } = this.props;
		if (onSuccess) {
			onSuccess();
		}
		trackEvent({
			eventName: LOGIN_EVENT.SUCCESSFUL,
			source: LOGIN_OPTION.FACEBOOK,
		});
	};

	facebookScriptLoadObserver = () => {
		(this as any).timer = setInterval(this.hasFacebookAuthLoaded, 100);
	};

	hasFacebookAuthLoaded = () => {
		if (!window || !(window as any).FB) {
			return;
		}
		this.setState({ loading: false });
		clearInterval((this as any).timer);
	};

	checkPermissions = () => {
		const { appId, handleSignIn, cookies } = this.props;
		(window as any).FB.api(
			'/me/permissions',
			{ client_id: appId },
			(response: any) => {
				const permissionsObject = response.data;
				let permissionsGranted = false;
				permissionsObject.forEach((permission: any) => {
					if (
						permission.permission === 'email' &&
						permission.status === 'granted'
					) {
						permissionsGranted = true;
					}
				});
				if (permissionsGranted) {
					const request = getPostRequest({
						token: (this as any).fbAccessToken,
						app: 'desktop',
						nuc: true,
					});
					// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
					handleSignIn({
						loginOption: LOGIN_OPTION.FACEBOOK,
						request,
						cookies,
						onSuccess: this.onSuccessfulLogin,
						onFailure: this.handleFailure,
					});
				}
			},
		);
	};

	responseApi = () => {
		(window as any).FB.api('/me', { fields: 'name' }, () => {
			this.checkPermissions();
		});
	};

	checkLoginState = (response: any) => {
		const { failureCallback } = this.props;
		this.setState({ isProcessing: false });
		if (response.authResponse) {
			(this as any).fbAccessToken = response.authResponse.accessToken;
			this.responseApi();
		} else {
			// @ts-expect-error TS(2554): Expected 1 arguments, but got 0.
			this.handleFailure();
			if (failureCallback) {
				failureCallback({ status: response.status });
			}
		}
	};

	handleClick = () => {
		const { scope, onClick } = this.props;
		const { isProcessing } = this.state;
		if (onClick) {
			onClick();
		}
		if (!(window as any).FB || isProcessing) {
			return;
		}
		this.setState({ isProcessing: true });
		(window as any).FB.login(this.checkLoginState, {
			scope,
			auth_type: 'rerequest',
		});
		trackEvent({
			eventName: 'Sign In Clicked Step2',
			type: LOGIN_OPTION.FACEBOOK,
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
			source: LOGIN_OPTION.FACEBOOK,
		});
	};

	render = () => {
		const { children } = this.props;
		const { loading } = this.state;
		return children ? (
			<FacebookButton onClick={() => this.handleClick()}>
				{children}
			</FacebookButton>
		) : (
			<FacebookButton
				onClick={() => this.handleClick()}
				className={`login-button fb-login-button ${
					loading ? 'fb-login-button-disabled' : ''
				}`}
			>
				<FbIconSvg className='fb-svg' />
				<LSpan className='block'>
					{strings.CNF_CONTINUE.TITLE.FACEBOOK}
				</LSpan>
			</FacebookButton>
		);
	};
}

const mapStateToProps = (state: any) => ({
	user: getUser(state),
});

const mapDispatchToProps = {
	fetchUser: fetchUserDetails,
	handleSignIn: signInUser,
};

const FacebookLoginButton = withCookies(
	connect(mapStateToProps, mapDispatchToProps)(FacebookLoginButtonElements),
);

export default FacebookLoginButton;
