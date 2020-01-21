import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { Cookies, withCookies } from 'react-cookie';
import { fetchUserDetails, submitGoogleAuthToken } from 'Thunks/user';
import EmbedSvg from 'Components/core/common/embedSVG';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import LogUtils from 'Utils/logUtils';
import { notify } from 'Utils/notify';
import { strings } from 'Constants/strings';
import Analytics from 'Utils/analytics';
import { LOGIN_EVENT, LOGIN_TYPE } from 'Constants/constants';
import StateUtils from 'Utils/stateUtils';
import Conditional from 'Components/core/common/conditional';
import { showGoogleLoginButton } from 'Utils/hostUtils';
import GoogleAuth from 'Components/common/googleAuth';
import embedScript from 'Components/common/embedScript';
import KeyUtils from 'Utils/keyUtils';
import SignInSvg from '../../../static/svg/sign-in.svg';

class GoogleLoginButtonElements extends React.PureComponent {
	static propTypes = {
		host: PropTypes.string.isRequired,
		sendToken: PropTypes.func.isRequired,
		onSuccess: PropTypes.func,
		onFetchUserDetails: PropTypes.func,
		onClick: PropTypes.func,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
	};

	state = {
		isProcessing: false,
		loading: true,
	};

	componentDidMount() {
		const { onFetchUserDetails, cookies } = this.props;
		onFetchUserDetails({ cookies });

		const { host } = this.props;
		if (!showGoogleLoginButton({ host })) {
			return;
		}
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
		Analytics.trackEvent({
			eventName: LOGIN_EVENT.SUCCESSFUL,
			source: LOGIN_TYPE.GOOGLE,
		});
	};

	hasGoogleAuthLoaded = () => {
		if (!window || !window.gapi) {
			return;
		}

		window.gapi.load('auth2', () => {
			window.gapi.auth2.init({
				client_id: KeyUtils.getGoogleAppClientId(),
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
		Analytics.trackEvent({
			eventName: LOGIN_EVENT.ATTEMPTED,
			source: LOGIN_TYPE.GOOGLE,
		});
	};

	handleFailure = error => {
		this.setState({ isProcessing: false });
		if (error) {
			LogUtils.error(error);
			notify.showNetworkError(error);
		}
		Analytics.trackEvent({
			eventName: LOGIN_EVENT.FAILED,
			source: LOGIN_TYPE.GOOGLE,
		});
	};

	render = () => {
		const { host } = this.props;
		return (
			<Conditional if={showGoogleLoginButton({ host })}>
				<GoogleAuth key='google-auth' host={host} />
				<div
					onClick={() => this.handleClick()}
					className={
						this.state.loading
							? 'google-login-button login-button google-login-button-disabled'
							: 'google-login-button login-button'
					}
				>
					<EmbedSvg
						path={SignInSvg}
						className='google-svg'
						symbolID='google-icon'
					/>
					<LSpan>{strings.CNF_CONTINUE.TITLE.GOOGLE}</LSpan>
				</div>
			</Conditional>
		);
	};
}

const mapStateToProps = state => ({
	host: StateUtils.getHost(state),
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
	connect(
		mapStateToProps,
		mapDispatchToProps,
	)(GoogleLoginButtonElements),
);

export default GoogleLoginButton;
