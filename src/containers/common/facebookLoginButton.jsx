import React from 'react';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import styled from 'styled-components';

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
class FacebookLoginButtonElements extends React.Component {
	static propTypes = {
		handleSignIn: PropTypes.func,
		onSuccess: PropTypes.func,
		failureCallback: PropTypes.func,
		fetchUser: PropTypes.func,
		appId: PropTypes.string,
		xfbml: PropTypes.bool,
		scope: PropTypes.string,
		autoLoad: PropTypes.bool,
		version: PropTypes.string,
		children: PropTypes.object,
		onClick: PropTypes.func,
		cookies: PropTypes.object,
		user: PropTypes.object,
	};

	static defaultProps = {
		scope: 'public_profile,email',
		xfbml: true,
		version: '12.0',
		appId: getFBAppId(),
	};

	constructor(props) {
		super(props);
		this.state = {
			isProcessing: false,
			loading: true,
		};
		this.svg = require('Static/svg/sign-in.svg');
	}

	componentDidMount() {
		const { fetchUser, cookies, user } = this.props;

		if (!user) fetchUser({ cookies });

		if (!window || !window.FB) {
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
		this.timer = setInterval(this.hasFacebookAuthLoaded, 100);
	};

	hasFacebookAuthLoaded = () => {
		if (!window || !window.FB) {
			return;
		}
		this.setState({ loading: false });
		clearInterval(this.timer);
	};

	checkPermissions = () => {
		const { appId, handleSignIn, cookies } = this.props;
		window.FB.api('/me/permissions', { client_id: appId }, response => {
			const permissionsObject = response.data;
			let permissionsGranted = false;
			permissionsObject.forEach(permission => {
				if (
					permission.permission === 'email' &&
					permission.status === 'granted'
				) {
					permissionsGranted = true;
				}
			});
			if (permissionsGranted) {
				const request = getPostRequest({
					token: this.fbAccessToken,
					app: 'desktop',
					nuc: true,
				});
				handleSignIn({
					loginOption: LOGIN_OPTION.FACEBOOK,
					request,
					cookies,
					onSuccess: this.onSuccessfulLogin,
					onFailure: this.handleFailure,
				});
			}
		});
	};

	responseApi = () => {
		window.FB.api('/me', { fields: 'name' }, () => {
			this.checkPermissions();
		});
	};

	checkLoginState = response => {
		const { failureCallback } = this.props;
		this.setState({ isProcessing: false });
		if (response.authResponse) {
			this.fbAccessToken = response.authResponse.accessToken;
			this.responseApi();
		} else {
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
		if (!window.FB || isProcessing) {
			return;
		}
		this.setState({ isProcessing: true });
		window.FB.login(this.checkLoginState, {
			scope,
			auth_type: 'rerequest',
		});
		trackEvent({
			eventName: 'Sign In Clicked Step2',
			type: LOGIN_OPTION.FACEBOOK,
		});
	};

	handleFailure = error => {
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

const mapStateToProps = state => ({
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
