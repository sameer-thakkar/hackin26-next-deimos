import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { Cookies, withCookies } from 'react-cookie';
import { fetchUserDetails, submitFbLoginToken } from 'Thunks/user';
import KeyUtils from 'Utils/keyUtils';
import EmbedSvg from 'Components/core/common/embedSVG';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import LogUtils from 'Utils/logUtils';
import { notify } from 'Utils/notify';
import { strings } from 'Constants/strings';
import Analytics from 'Utils/analytics';
import { LOGIN_EVENT, LOGIN_TYPE } from 'Constants/constants';

class FacebookLoginButtonElements extends React.PureComponent {
	static propTypes = {
		onSubmitFbLoginToken: PropTypes.func.isRequired,
		onSuccess: PropTypes.func,
		failureCallback: PropTypes.func,
		onFetchUserDetails: PropTypes.func,
		appId: PropTypes.string,
		xfbml: PropTypes.bool,
		scope: PropTypes.string,
		autoLoad: PropTypes.bool,
		version: PropTypes.string,
		children: PropTypes.object,
		onClick: PropTypes.func,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
	};

	static defaultProps = {
		scope: 'public_profile,email',
		xfbml: false,
		version: '2.11',
		appId: KeyUtils.getFBAppId(),
	};

	constructor(props) {
		super(props);
		this.state = {
			isProcessing: false,
		};
		this.svg = require('Static/svg/sign-in.svg');
	}

	componentDidMount() {
		const { onFetchUserDetails, cookies } = this.props;
		onFetchUserDetails({ cookies });
	}

	onSuccessfulLogin = () => {
		const { onSuccess } = this.props;
		if (onSuccess) {
			onSuccess();
		}
		Analytics.trackEvent({
			eventName: LOGIN_EVENT.SUCCESSFUL,
			source: LOGIN_TYPE.FACEBOOK,
		});
	};

	checkPermissions = () => {
		const { appId, onSubmitFbLoginToken, cookies } = this.props;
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
				onSubmitFbLoginToken(
					{ token: this.fbAccessToken, cookies },
					this.onSuccessfulLogin,
					this.handleFailure,
				);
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
		Analytics.trackEvent({
			eventName: LOGIN_EVENT.ATTEMPTED,
			source: LOGIN_TYPE.FACEBOOK,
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
			source: LOGIN_TYPE.FACEBOOK,
		});
	};

	signInSvg = require('Static/svg/sign-in.svg');

	render = () => {
		const { children } = this.props;
		return children ? (
			<div onClick={() => this.handleClick()}>{children}</div>
		) : (
			<div
				onClick={() => this.handleClick()}
				className='fb-login-button login-button'
			>
				<EmbedSvg
					path={this.signInSvg}
					className='fb-svg'
					symbolID='fb-icon'
				/>
				<LSpan>{strings.CNF_CONTINUE.TITLE.FACEBOOK}</LSpan>
			</div>
		);
	};
}

const mapDispatchToProps = dispatch => ({
	onSubmitFbLoginToken: (
		{ token, cookies },
		successCallback,
		failureCallback,
	) => {
		dispatch(
			submitFbLoginToken(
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

const FacebookLoginButton = withCookies(
	connect(
		null,
		mapDispatchToProps,
	)(FacebookLoginButtonElements),
);

export default FacebookLoginButton;
