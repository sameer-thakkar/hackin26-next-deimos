import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import withCookies from 'HOC/withCookies';
import { fetchUserDetails, submitGoogleAuthToken } from 'Thunks/user';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { notify } from 'Components/common/notify';
import { strings } from 'Constants/strings';
import { trackEvent } from 'Utils/analytics';
import { LOGIN_EVENT, LOGIN_TYPE } from 'Constants/constants';
import { getHost, getUser, showGoogleLoginButton } from 'Utils/stateUtils';
import Conditional from 'Components/common/conditional';
import GoogleAuth from 'Components/common/googleAuth';
import embedScript from 'Components/common/embedScript';
import { getGoogleAppClientId } from 'Utils/keyUtils';
import { GoogleIconSvg } from 'Assets/svg/signIn';
import { error as logError } from 'Utils/logUtils';
import colors from 'Static/typography/colors';
import { getFontDetailsByLabel } from '@headout/aer';
import TYPE_LABELS from 'Static/typography/labels';
import styled from 'styled-components';

const GoogleButton = styled.div`
	&.google-login-button {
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

class GoogleLoginButtonElements extends React.Component {
	static propTypes = {
		host: PropTypes.string,
		sendToken: PropTypes.func,
		onSuccess: PropTypes.func,
		onFetchUserDetails: PropTypes.func,
		onClick: PropTypes.func,
		cookies: PropTypes.object,
		user: PropTypes.object,
		showGoogleLogin: PropTypes.bool.isRequired,
	};

	state = {
		isProcessing: false,
		loading: true,
	};

	componentDidMount() {
		const {
			onFetchUserDetails,
			cookies,
			showGoogleLogin,
			user,
		} = this.props;

		if (!user) onFetchUserDetails({ cookies });

		if (!showGoogleLogin) return;

		if (!window || !window.gapi) {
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
		const auth2 = window.gapi.auth2.getAuthInstance();
		auth2
			.signIn()
			.then(this.onAuthorization, error => this.handleFailure(error))
			.catch(error => this.handleFailure(error));
	};

	onAuthorization = googleUser => {
		const { cookies, sendToken } = this.props;
		const token = googleUser.getAuthResponse().id_token;
		sendToken(
			{ token, cookies },
			this.onSuccessfulLogin,
			this.handleFailure,
		);
	};

	onSuccessfulLogin = () => {
		const { onSuccess } = this.props;
		if (onSuccess) {
			onSuccess();
		}
		trackEvent({
			eventName: 'Sign In Successful',
			source: LOGIN_TYPE.GOOGLE,
		});
	};

	hasGoogleAuthLoaded = () => {
		if (!window || !window.gapi) {
			return;
		}

		window.gapi.load('auth2', () => {
			window.gapi.auth2.init({
				client_id: getGoogleAppClientId(),
			});

			this.setState({ loading: false });
			clearInterval(this.timer);
		});
	};

	googleScriptLoadObserver = () => {
		this.timer = setInterval(this.hasGoogleAuthLoaded, 100);
	};

	handleClick = () => {
		const { onClick } = this.props;
		const { isProcessing } = this.state;
		if (onClick) {
			onClick();
		}
		if (!window.gapi || isProcessing) {
			return;
		}
		this.setState({ isProcessing: true });
		this.onSignIn();
		trackEvent({
			eventName: 'Sign In Clicked Step2',
			type: LOGIN_TYPE.GOOGLE,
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
			source: LOGIN_TYPE.GOOGLE,
		});
	};

	render = () => {
		const { loading } = this.state;
		const { host, showGoogleLogin } = this.props;
		return (
			<Conditional if={showGoogleLogin}>
				<GoogleAuth key='google-auth' host={host} />
				<GoogleButton
					onClick={() => this.handleClick()}
					className={`login-button google-login-button ${
						loading ? 'google-login-button-disabled' : ''
					}`}
				>
					<GoogleIconSvg className='google-svg' />
					<LSpan>{strings.CNF_CONTINUE.TITLE.GOOGLE}</LSpan>
				</GoogleButton>
			</Conditional>
		);
	};
}

const mapStateToProps = state => ({
	user: getUser(state),
	host: getHost(state),
	showGoogleLogin: showGoogleLoginButton(state),
});

const mapDispatchToProps = dispatch => ({
	sendToken: ({ token, cookies }, successCallback, failureCallback) => {
		dispatch(
			submitGoogleAuthToken(
				{ token, cookies },
				successCallback,
				failureCallback,
			),
		);
	},
	onFetchUserDetails: ({ cookies }) => {
		dispatch(fetchUserDetails({ cookies }));
	},
});

const GoogleLoginButton = withCookies(
	connect(mapStateToProps, mapDispatchToProps)(GoogleLoginButtonElements),
);

export default GoogleLoginButton;
