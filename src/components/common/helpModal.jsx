import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import Modal from 'Components/common/modal';
import { strings } from 'Constants/strings';
import { CloseSvg } from 'Assets/svg/alert';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import TYPE_LABELS from 'Static/typography/labels';
import FormInputs from 'Components/desktop/helpPageFormInputs';
import { HELP_PAGE } from 'Constants/constants';
import { checkEmail } from 'Utils/validationUtils';
import fonts from 'Static/typography/fonts';
import colors from 'Static/typography/colors';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { openChatWithCustomVariables } from 'Utils/chatUtils';

const HelpModalWrapper = styled.div`
	.core-modal-content {
		min-width: unset;
		min-height: unset;
		width: max-content;
		height: max-content;
		position: relative;
		border-radius: 2px;
		margin: 2.4rem;

		.help-modal {
			padding: 4rem;

			.help-modal-exit {
				position: absolute;
				top: 1.6rem;
				left: 1.2rem;
				width: max-content;
				cursor: pointer;

				svg {
					height: 2rem;
					width: 2rem;
				}
			}

			.help-modal-title {
				white-space: pre-wrap;
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
			}

			.error-message {
				color: ${colors.WARNING_RED};
				margin-top: 0.8rem;
			}

			.help-modal-button {
				margin-top: 4rem;
				background-color: ${colors.CYAN};
				padding: 1.78rem 0;
				width: 24rem;
				border-radius: 2px;
				font-family: ${fonts.GRAPHIK};
				font-weight: 800;
				font-size: 1.78rem;
				line-height: 1.78rem;
				color: ${colors.WHITE};

				&:focus {
					outline: none;
					border: none;
				}
			}
		}
	}
`;

const HelpModal = ({ isOpen, onClose }) => {
	const [email, setEmail] = React.useState('');
	const [emailError, setEmailErrorStatus] = React.useState(false);
	const [errorMessage, setErrorMessage] = React.useState('');

	const handleBlur = () => {
		if (checkEmail(email) || !email) {
			setErrorMessage('');
			setEmailErrorStatus(false);
		} else {
			setEmailErrorStatus(true);
			setErrorMessage(strings.EMAIL_LOGIN.INPUT_ERROR);
		}
	};

	const handleInputChange = value => {
		setEmail(value);
		if (emailError) {
			handleBlur();
		}
	};

	const initiateChat = () => {
		const customVariables = [
			{ name: 'email', value: email },
			{ name: 'action', value: HELP_PAGE.BOOKING_FLOW.RESEND },
		];
		openChatWithCustomVariables(customVariables);
	};

	const handleSubmit = () => {
		if (emailError || !email) {
			setErrorMessage(strings.EMAIL_LOGIN.INPUT_ERROR);
			return;
		}

		initiateChat();
		resetStateToInitialState();
		onClose();
	};

	const resetStateToInitialState = () => {
		setEmail('');
		setEmailErrorStatus(false);
		setErrorMessage('');
	};

	const onOutsideClick = e => {
		if (String(e.target.className).trim() === 'core-modal-container') {
			onClose();
		}
	};

	if (!isOpen) {
		return null;
	}

	return (
		<HelpModalWrapper onClick={onOutsideClick}>
			<Modal open={isOpen}>
				<div className='help-modal'>
					<div className='help-modal-exit' onClick={onClose}>
						<CloseSvg />
					</div>
					<LH2 className='help-modal-title'>
						{strings.HELP_PAGE.CANT_FIND_RESEND}
					</LH2>
					<div className='error-message'>
						<LSpan>{errorMessage}</LSpan>
					</div>
					<FormInputs
						error={emailError}
						bookingIdExists={false}
						email={email}
						fullWidth={true}
						handleBlur={handleBlur}
						handleInputChange={value => handleInputChange(value)}
					/>
					<button
						className='help-modal-button'
						onClick={handleSubmit}
					>
						{strings.HELP_PAGE.RESEND_TICKETS}
					</button>
				</div>
			</Modal>
		</HelpModalWrapper>
	);
};

HelpModal.propTypes = {
	isMobile: PropTypes.bool,
	isOpen: PropTypes.bool,
	onClose: PropTypes.func.isRequired,
};

export default HelpModal;
