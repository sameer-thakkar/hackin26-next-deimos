import React from 'react';
import { connect } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LP from 'Components/common/localizedTags/localizedParagraph';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import LoginEmailSent from 'Components/common/loginEmailSent';
import LoginWrapper from 'Components/common/loginWrapper';
import Modal from 'Components/common/modal';

import { CloseSvg } from 'Assets/svg/alert/CloseSvg';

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

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import EmailLoginBox from './emailLoginBox';

const LoginModalWrapper = styled.div`
	.core-modal-container {
		background: rgba(0, 0, 0, 0.4);
		cursor: pointer;

		.core-modal-content {
			min-width: auto;
			min-height: auto;
			padding: 1.5rem;
			border-radius: 0.5rem;
			cursor: initial;

			.login-modal {
				width: 25.5rem;
				display: grid;
				grid-template: 'title close' 'subtitle close' 'oauth-login oauth-login' 'divider divider' 'email-login email-login' / auto min-content;

				.login-modal-exit {
					grid-area: close;
					cursor: pointer;

					svg {
						height: 1rem;
						width: 1rem;
					}
				}

				.email-sent-svg {
					height: 2.5rem;
					width: 2.5rem;
					margin-bottom: 0.625rem;
				}

				.login-wrapper {
					grid-area: oauth-login;
					margin-top: 1.5rem;
					display: grid;
				}

				.fb-login-button,
				.google-login-button {
					height: 3rem;
				}

				.login-modal-divider {
					grid-area: divider;
					margin: 2rem 0;
					color: ${colors.GREY_DS.G3};
					display: flex;
					align-items: center;
					text-transform: uppercase;
					${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};

					&::before,
					&::after {
						content: '';
						flex-grow: 1;
						background: ${colors.GREY_DS.G6};
						height: 1px;
					}

					&::before {
						margin: 0.125rem 0.3125rem 0 0;
					}

					&::after {
						margin: 0.125rem 0 0 0.3125rem;
					}
				}

				.email-login-box-wrapper {
					grid-area: email-login;
				}
			}
		}
	}

	&.expanded-modal {
		.core-modal-content {
			width: 100%;
			bottom: 0;
			position: fixed;
			border-radius: 0.5rem 0.5rem 0 0;
			padding: 1rem 1rem 2rem 1rem;

			.login-modal {
				width: 100%;
				height: 100%;
				display: block;
				overflow-y: hidden;
				position: relative;

				.login-modal-exit {
					position: absolute;
					right: 0;
					top: 4px;
					cursor: pointer;
				}

				.email-login-box-wrapper {
					display: grid;
					grid-template-areas: 'title' 'subtitle' 'field' 'cta';
					grid-template-rows: repeat(4, min-content);
					height: 100%;
					padding: 0 0 1.25rem;

					h3 {
						grid-area: title;
					}

					.input-field-validated-wrapper {
						grid-area: field;

						input {
							padding: 0.625rem 0.3125rem;
						}
					}

					p {
						grid-area: subtitle;
						font-size: 0.75rem;
					}

					.send-email-button {
						grid-area: cta;
						height: fit-content;
						align-self: end;
						border: none;
						padding: 0.625rem 0;

						span {
							font-size: 0.875rem;
							font-weight: normal;
						}

						&:focus {
							outline: 0;
						}
					}
				}

				.email-sent-wrapper {
					margin-top: 6.25rem;
				}

				.continue-browsing {
					padding: 0.625rem;
					margin-top: 1.875rem;
					border: 1px solid ${colors.PURPS};
					border-radius: 2px;
					background: none;

					span {
						color: ${colors.PURPS};
						font-size: 0.875rem;
						line-height: 0.875rem;
						font-weight: bold;
					}
				}
			}
		}
	}
`;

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

const titleStyles = css({
	textStyle: 'Semantics/Heading/Medium',
	paddingBottom: '0.75rem',
	'@media (max-width: 768px)': {
		textStyle: 'Semantics/Heading/Regular',
	},
});

const subtitleStyles = css({
	textStyle: 'Semantics/UI Label/Medium',
	'@media (max-width: 768px)': {
		textStyle: 'Semantics/UI Label/Small',
		paddingTop: '0.75rem',
	},
});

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

	onSend = (email: any) => this.setState({ email });

	getLoginModalContent = (user: any) => {
		const { isSaveCardFlowEnabled } = this.props;
		const title = isSaveCardFlowEnabled
			? strings.SAVED_CARDS.LOGIN_MODAL.TITLE
			: strings.LOGIN_MODAL.TITLE;
		const subtitle = isSaveCardFlowEnabled
			? strings.SAVED_CARDS.LOGIN_MODAL.SUBTITLE
			: strings.LOGIN_MODAL.SUBTITLE;

		return (
			<>
				<LH2 className={titleStyles}>{title}</LH2>

				<LP className={subtitleStyles}>{subtitle}</LP>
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

	triggerClose = () => {
		this.setState({ email: '' }, () => {
			this.props.onClose();
			this.props.resetShouldHideEmailLogin(false);
			this.props.resetIsSaveCardFlowEnabled(false);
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
										<LSpan>
											{
												strings.LOGIN_MODAL
													.CONTINUE_BROWSING
											}
										</LSpan>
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
});

const mapDispatchToProps = {
	onClose: closeLoginModal,
	resetShouldHideEmailLogin: resetShouldHideEmailLogin,
	resetIsSaveCardFlowEnabled: resetIsSaveCardFlowEnabled,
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
