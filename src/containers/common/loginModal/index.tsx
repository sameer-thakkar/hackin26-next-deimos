import React, { useMemo } from 'react';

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

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import PlatformUtils from 'Utils/platformUtils';
import {
	getUser,
	isLoginModalOpen,
	isSaveCardFlowEnabled,
	shouldHideEmailLogin,
	showAppleLoginButton,
	showGoogleLoginButton,
} from 'Utils/stateUtils';
import type { TIntlAdapter } from 'I18n/types';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	closeLoginModal,
	isSaveCardFlowEnabled as resetIsSaveCardFlowEnabled,
	shouldHideEmailLogin as resetShouldHideEmailLogin,
} from 'Actions/user';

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
	intl: TIntlAdapter;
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
		const { isSaveCardFlowEnabled, intl } = this.props;
		const subtitle = isSaveCardFlowEnabled
			? intl.t('SAVED_CARDS.LOGIN_MODAL.SUBTITLE')
			: intl.t('LOGIN_MODAL.SUBTITLE');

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
					<EmailLoginBox
						onSend={this.onSend}
						autoFocus={!this.state.isMobile}
					/>
				</Conditional>
			</>
		);
	};

	getTitle = (): React.ReactNode => {
		const { isSaveCardFlowEnabled, intl } = this.props;

		if (isSaveCardFlowEnabled) {
			return intl.t('SAVED_CARDS.LOGIN_MODAL.TITLE');
		}
		return intl.t('LOGIN_MODAL.TITLE');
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
									{this.props.intl.t(
										'LOGIN_MODAL.OKAY_GOT_IT',
									)}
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

const ConnectedLoginModal = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) => mapStateToProps(state));
	const dispatch = useAppDispatch();
	const dispatchProps = useMemo(() => {
		const b: any = {};
		for (const k of Object.keys(mapDispatchToProps))
			b[k] = (...a: any[]) =>
				dispatch((mapDispatchToProps as any)[k](...a));
		return b;
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [dispatch]);
	return <LoginModal {...ownProps} {...stateProps} {...dispatchProps} />;
};

function LoginModalWithIntl(props: Pick<LoginModalProps, 'location'>) {
	const intl = useIntlAdapter();
	return <ConnectedLoginModal {...props} intl={intl} />;
}

export default LoginModalWithIntl;
