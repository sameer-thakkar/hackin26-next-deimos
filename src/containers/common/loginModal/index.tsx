import React from 'react';
import { connect } from 'react-redux';

import { Box, Icon, Text } from '@headout/eevee';
import { Modal } from '@headout/espeon/components/modals/Modal';
import CloseIcon from '@headout/onix/web/ui/cross/Cross';

import {
	bottomSheetContentStyles,
	bottomSheetHeaderStyles,
	closeButtonStyles,
	contentBaseStyles,
	continueBrowsingStyles,
	getEmailSentWrapperStyles,
	getLoginModalStyles,
	loginModalHeaderStyles,
	loginWrapperStyles,
	subtitleStyles,
} from 'Containers/common/loginModal/styles';

import Conditional from 'Components/common/conditional';
import { DraggableBottomSheet } from 'Components/common/draggableBottomSheet';
import LoginEmailSent from 'Components/common/loginEmailSent';
import LoginWrapper from 'Components/common/loginWrapper';
import RenderOneOf from 'Components/common/renderOneOf';

import PlatformUtils from 'Utils/platformUtils';
import {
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
	resetShouldHideEmailLogin: (...args: any[]) => any;
	resetIsSaveCardFlowEnabled: (...args: any[]) => any;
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

	componentWillUnmount() {
		this.triggerClose();
	}

	onSend = (email: any) => this.setState({ email });

	getLoginModalContent = () => {
		const { isSaveCardFlowEnabled } = this.props;
		const subtitle = isSaveCardFlowEnabled
			? strings.SAVED_CARDS.LOGIN_MODAL.SUBTITLE
			: strings.LOGIN_MODAL.SUBTITLE;

		return (
			<>
				<Text as='p' className={subtitleStyles}>
					{subtitle}
				</Text>
				<LoginWrapper
					user={this.props.user}
					showGoogleLogin={this.props.showGoogleLogin}
					showAppleLogin={this.props.showAppleLogin}
					hideEmailButton
					addDivider={!this.props.shouldHideEmailLogin}
					className={loginWrapperStyles}
				/>

				<Conditional if={!this.props.shouldHideEmailLogin}>
					<EmailLoginBox onSend={this.onSend} autoFocus={false} />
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
		});
	};

	getSheetHeader = () => (
		<Box className={bottomSheetHeaderStyles}>
			<Text as='span' textStyle='heading.regular'>
				{this.getTitle()}
			</Text>
			<Icon
				svg={CloseIcon}
				width={20}
				height={20}
				onClick={this.triggerClose}
				className={closeButtonStyles}
			/>
		</Box>
	);

	renderContent = () => {
		const { email, isMobile } = this.state;
		return (
			<Box as='div' className={getLoginModalStyles(isMobile)}>
				<RenderOneOf positionalConditions={[!!email]}>
					<>
						<Box
							as='div'
							className={getEmailSentWrapperStyles(isMobile)}
						>
							<LoginEmailSent email={email} />
						</Box>

						<Conditional if={isMobile}>
							<button
								className={continueBrowsingStyles}
								onClick={this.triggerClose}
							>
								<Text as='span'>
									{strings.LOGIN_MODAL.OKAY_GOT_IT}
								</Text>
							</button>
						</Conditional>
					</>
					{this.getLoginModalContent()}
				</RenderOneOf>
			</Box>
		);
	};

	render() {
		const { isOpen, user } = this.props;
		if (!isOpen || user) {
			return null;
		}
		const { isMobile } = this.state;

		if (isMobile) {
			return (
				<DraggableBottomSheet
					enableDrag
					header={this.getSheetHeader()}
					hidePill
					onCloseCompletion={this.triggerClose}
					sheetHeight='auto'
				>
					<Box className={bottomSheetContentStyles}>
						{this.renderContent()}
					</Box>
				</DraggableBottomSheet>
			);
		}

		return (
			<Modal
				open={!!isOpen}
				onOpenChange={(open: boolean) => {
					if (!open) this.triggerClose();
				}}
				title={(this.getTitle() as string) ?? ''}
				closeOnOverlayClick
				contentClassName={contentBaseStyles}
				dataTestId='login-modal'
				header={{
					size: 'medium',
					className: loginModalHeaderStyles,
				}}
			>
				{this.renderContent()}
			</Modal>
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
});

const mapDispatchToProps = {
	onClose: closeLoginModal,
	resetShouldHideEmailLogin: resetShouldHideEmailLogin,
	resetIsSaveCardFlowEnabled: resetIsSaveCardFlowEnabled,
};

export default connect(mapStateToProps, mapDispatchToProps)(LoginModal);
