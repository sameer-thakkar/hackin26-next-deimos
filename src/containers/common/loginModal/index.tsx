import React from 'react';
import { connect } from 'react-redux';

import { Text } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import {
	LoginModalWrapper,
	subtitleStyles,
	titleStyles,
} from 'Containers/common/loginModal/styles';

import Conditional from 'Components/common/conditional';
import LoginEmailSent from 'Components/common/loginEmailSent';
import LoginWrapper from 'Components/common/loginWrapper';
import Modal from 'Components/common/modal';

import { CloseSvg } from 'Assets/svg/alert/CloseSvg';

import PlatformUtils from 'Utils/platformUtils';
import {
	getLoginModalFlowType,
	getUser,
	isLoginModalOpen,
	isSaveCardFlowEnabled,
	shouldHideEmailLogin,
	showAppleLoginButton,
	showGoogleLoginButton,
} from 'Utils/stateUtils';

import {
	closeLoginModal,
	isSaveCardFlowEnabled as resetIsSaveCardFlowEnabled,
	setLoginModalFlowType,
	shouldHideEmailLogin as resetShouldHideEmailLogin,
} from 'Actions/user';

import { strings } from 'Constants/strings';

import EmailLoginBox from '../emailLoginBox';

type LoginModalProps = {
	onClose: (...args: any[]) => any;
	isOpen?: boolean;
	user?: any;
	location?: any;
	showGoogleLogin?: boolean;
	showAppleLogin?: boolean;
	shouldHideEmailLogin?: boolean;
	isSaveCardFlowEnabled?: boolean;
	flowType?: string;
	campaignDetails?: any;
	resetShouldHideEmailLogin: (...args: any[]) => any;
	resetIsSaveCardFlowEnabled: (...args: any[]) => any;
	resetLoginModalFlowType: (...args: any[]) => any;
};

type LoginModalState = any;

class LoginModal extends React.Component<LoginModalProps, LoginModalState> {
	state = {
		email: '',
		isMobile: !PlatformUtils.isDesktop(),
	};

	componentDidUpdate(prevProps: LoginModalProps) {
		const { isOpen, location } = this.props;
		if (isOpen && location.pathname !== prevProps.location.pathname) {
			this.triggerClose();
		}
	}

	onOutsideClick = (e: any) => {
		if (String(e.target.className).includes('core-modal-container')) {
			this.triggerClose();
		}
	};

	componentWillUnmount() {
		this.triggerClose();
	}

	onSend = (email: any) => {
		this.setState({ email });
	};

	getLoginModalContent = (user: any) => {
		const { isSaveCardFlowEnabled } = this.props;
		const subtitle = isSaveCardFlowEnabled
			? strings.SAVED_CARDS.LOGIN_MODAL.SUBTITLE
			: strings.LOGIN_MODAL.SUBTITLE;

		return (
			<>
				<Text as='h2' className={titleStyles({})}>
					{this.getTitle()}
				</Text>
				<Text as='p' className={subtitleStyles}>
					{subtitle}
				</Text>
				<LoginWrapper
					user={user}
					showGoogleLogin={this.props.showGoogleLogin}
					showAppleLogin={this.props.showAppleLogin}
					hideEmailButton
					addDivider={!this.props.shouldHideEmailLogin}
				/>

				<Conditional if={!this.props.shouldHideEmailLogin}>
					<EmailLoginBox onSend={this.onSend} />
				</Conditional>
			</>
		);
	};

	getTitle = (): React.ReactNode => {
		const { isSaveCardFlowEnabled } = this.props;

		if (isSaveCardFlowEnabled) {
			return strings.SAVED_CARDS.LOGIN_MODAL.TITLE;
		}
		return strings.LOGIN_MODAL.TITLE;
	};

	triggerClose = () => {
		this.setState({ email: '' }, () => {
			this.props.onClose();
			this.props.resetShouldHideEmailLogin(false);
			this.props.resetIsSaveCardFlowEnabled(false);
			this.props.resetLoginModalFlowType();
		});
	};

	render() {
		const { isOpen, user } = this.props;
		if (!isOpen || user) {
			return null;
		}
		const { email, isMobile } = this.state;
		return (
			<LoginModalWrapper
				className={`login-modal-wrapper ${
					isMobile ? 'expanded-modal' : ''
				}`}
				onClick={this.onOutsideClick}
			>
				<Modal open={isOpen}>
					<div className='login-modal'>
						<div
							className='login-modal-exit'
							onClick={this.triggerClose}
						>
							<CloseSvg />
						</div>
						{email ? (
							<>
								<LoginEmailSent email={email} />

								<Conditional if={isMobile}>
									<button
										className='continue-browsing'
										onClick={this.triggerClose}
									>
										<Text as='span'>
											{
												strings.LOGIN_MODAL
													.CONTINUE_BROWSING
											}
										</Text>
									</button>
								</Conditional>
							</>
						) : (
							// @ts-expect-error TS(2554): Expected 1 arguments, but got 0.
							this.getLoginModalContent()
						)}
					</div>
					<Conditional if={isMobile && !email}>
						<MobileHorizontalDivider />
					</Conditional>
				</Modal>
			</LoginModalWrapper>
		);
	}
}

const mapStateToProps = (state: any) => ({
	isOpen: isLoginModalOpen(state),
	user: getUser(state),
	showGoogleLogin: showGoogleLoginButton(state),
	showAppleLogin: showAppleLoginButton(state),
	shouldHideEmailLogin: shouldHideEmailLogin(state),
	isSaveCardFlowEnabled: isSaveCardFlowEnabled(state),
	flowType: getLoginModalFlowType(state),
});

const mapDispatchToProps = {
	onClose: closeLoginModal,
	resetShouldHideEmailLogin: resetShouldHideEmailLogin,
	resetIsSaveCardFlowEnabled: resetIsSaveCardFlowEnabled,
	resetLoginModalFlowType: () => setLoginModalFlowType(''),
};

export default connect(mapStateToProps, mapDispatchToProps)(LoginModal);

const MobileHorizontalDivider = () => (
	<div
		className={css({
			'@media (max-width: 768px)': {
				position: 'absolute',
				top: '52px',
				left: '0',
				right: '0',
				borderWidth: '1px',
				borderBottom: 'none',
				borderLeft: 'none',
				borderRight: 'none',
				borderColor: '#E2E2E2',
			},
		})}
	/>
);
