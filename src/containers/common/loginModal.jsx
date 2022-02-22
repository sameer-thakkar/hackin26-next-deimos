import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import Modal from 'Components/common/modal';
import LoginWrapper from 'Components/common/loginWrapper';
import { strings } from 'Constants/strings';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import EmailLoginBox from './emailLoginBox';
import LoginEmailSent from 'Components/common/loginEmailSent';
import LP from 'Components/common/localizedTags/localizedParagraph';
import PlatformUtils from 'Utils/platformUtils';
import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { closeLoginModal } from 'Actions/user';
import { getUser, isLoginModalOpen } from 'Utils/stateUtils';
import { CloseSvg } from 'Assets/svg/alert';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const LoginModalWrapper = styled.div`
	.core-modal-container {
		background: rgba(0, 0, 0, 0.4);
		cursor: pointer;

		.core-modal-content {
			min-width: auto;
			min-height: auto;
			padding: 2.4rem;
			border-radius: 0.8rem;
			cursor: initial;

			.login-modal {
				width: 40.8rem;
				display: grid;
				grid-template: 'title close' 'subtitle close' 'oauth-login oauth-login' 'divider divider' 'email-login email-login' / auto min-content;

				.login-modal-exit {
					grid-area: close;
					cursor: pointer;

					svg {
						height: 1.6rem;
						width: 1.6rem;
					}
				}

				.login-modal-title {
					grid-area: title;
					color: ${colors.GREY_DS.G2};
					${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
				}

				.login-modal-subtitle {
					grid-area: subtitle;
					margin-top: 0.8rem;
					color: ${colors.GREY['22']};
					${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
				}

				.login-wrapper {
					grid-area: oauth-login;
					margin-top: 2.4rem;
					display: grid;
					grid-row-gap: 1.6rem;
				}

				.fb-login-button,
				.google-login-button {
					height: 4.8rem;
				}

				.login-modal-divider {
					grid-area: divider;
					margin: 3.2rem 0;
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
						margin: 0.2rem 0.5rem 0 0;
					}

					&::after {
						margin: 0.2rem 0 0 0.5rem;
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
			height: 100%;
			padding: 1.5em;

			.login-modal {
				width: 100%;
				height: 100%;
				display: block;

				.login-modal-exit {
					display: flex;
					justify-content: flex-end;
				}

				.email-login-box-wrapper {
					display: grid;
					grid-template-areas: 'title' 'subtitle' 'field' 'cta';
					grid-template-rows: repeat(3, min-content) auto;
					height: 100%;
					padding: 5em 0 2em;

					h3 {
						grid-area: title;
					}

					.input-field-validated-wrapper {
						grid-area: field;

						input {
							padding: 1em 0.5em;
						}
					}

					p {
						grid-area: subtitle;
						font-size: 1.2em;
					}

					.send-email-button {
						grid-area: cta;
						height: fit-content;
						align-self: end;
						border: none;
						padding: 1em 0;

						span {
							font-size: 1.4em;
							font-weight: normal;
						}

						&:focus {
							outline: 0;
						}
					}
				}

				.email-sent-wrapper {
					margin-top: 10em;
				}

				.continue-browsing {
					padding: 1em;
					margin-top: 3em;
					border: 1px solid ${colors.PURPS};
					border-radius: 2px;
					background: none;

					span {
						color: ${colors.PURPS};
						font-size: 1.4em;
						line-height: 1.4em;
						font-weight: bold;
					}
				}
			}
		}
	}
`;

class LoginModal extends React.Component {
	state = {
		email: '',
		isMobile: !PlatformUtils.isDesktop(),
	};

	componentDidUpdate(prevProps) {
		const { isOpen, location } = this.props;
		if (isOpen && location.pathname !== prevProps.location.pathname) {
			this.triggerClose();
		}
	}

	onOutsideClick = e => {
		if (String(e.target.className).trim() === 'core-modal-container') {
			this.triggerClose();
		}
	};

	onSend = email => this.setState({ email });

	getLoginModalContent = user =>
		this.state.isMobile ? (
			<EmailLoginBox onSend={this.onSend} />
		) : (
			<>
				<LH2 className='login-modal-title'>
					{strings.LOGIN_MODAL.TITLE}
				</LH2>
				<LP className='login-modal-subtitle'>
					{strings.LOGIN_MODAL.SUBTITLE}
				</LP>
				<LoginWrapper user={user} hideEmailButton={true} />
				<LP className='login-modal-divider'>{strings.OR}</LP>
				<EmailLoginBox onSend={this.onSend} />
			</>
		);

	triggerClose = () => {
		this.setState({ email: '' }, this.props.onClose);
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
							this.getLoginModalContent()
						)}
					</div>
				</Modal>
			</LoginModalWrapper>
		);
	}
}

LoginModal.propTypes = {
	onClose: PropTypes.func,
	isOpen: PropTypes.bool,
	user: PropTypes.object,
	location: PropTypes.object,
};

const mapStateToProps = state => ({
	isOpen: isLoginModalOpen(state),
	user: getUser(state),
});

const mapDispatchToProps = {
	onClose: closeLoginModal,
};

export default connect(mapStateToProps, mapDispatchToProps)(LoginModal);
