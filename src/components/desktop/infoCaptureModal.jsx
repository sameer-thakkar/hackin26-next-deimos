import React from 'react';
import PropTypes from 'prop-types';
import Modal from '../core/common/modal';
import { checkEmail } from 'Utils/validationUtils';
import EmbedSvg from '../core/common/embedSVG';
import Conditional from '../core/common/conditional';
import LoginWrapper from '../common/loginWrapper';

const STAGE = {
	PITCH: 'pitch',
	SUCCESS: 'success',
};

class InfoCaptureModal extends React.Component {
	static propTypes = {
		onCapture: PropTypes.func.isRequired,
		onClose: PropTypes.func.isRequired,
		onSkip: PropTypes.func,
		isOpen: PropTypes.bool.isRequired,
		buttonText: PropTypes.string,
		fieldHintText: PropTypes.string,
		imageUrl: PropTypes.string,
		title: PropTypes.string.isRequired,
		description: PropTypes.string.isRequired,
		succeededTitle: PropTypes.string.isRequired,
		succeededDescription: PropTypes.string.isRequired,
		showLoginButtons: PropTypes.bool.isRequired,
		showEnterEmailField: PropTypes.bool.isRequired,
		user: PropTypes.object,
	};

	constructor(props) {
		super(props);
		this.state = {
			stage: STAGE.PITCH,
			inputValue: '',
			hasShake: false,
		};
		this.modalSvg = require('../../../static/svg/modal-icon.svg');
	}

	onLoginSucceeded = () => {
		const { user, onCapture } = this.props;
		const { email } = user;
		this.setState({ stage: STAGE.SUCCESS });
		onCapture({ inputValue: email, source: 'Login' });
	};

	close = e => {
		const { onClose } = this.props;
		e.preventDefault();
		this.setState({ stage: STAGE.PITCH });
		onClose();
	};

	buttonClick = () => {
		const { inputValue, onCapture } = this.state;
		if (checkEmail(inputValue)) {
			this.setState({ stage: STAGE.SUCCESS });
			onCapture({ inputValue, source: 'Form' });
		} else {
			this.setState({ hasShake: true });
		}
	};

	updateInputValue = event => {
		this.setState({ inputValue: event.target.value, hasShake: false });
	};

	outsideClick = e => {
		if (e.target.className.trim() === 'core-modal-container') {
			this.close(e);
		}
	};

	render() {
		const {
			isOpen,
			showLoginButtons,
			title,
			description,
			showEnterEmailField,
			fieldHintText,
			buttonText,
			succeededTitle,
			succeededDescription,
			imageUrl,
			user,
		} = this.props;
		const { stage, hasShake, inputValue } = this.state;

		if (!isOpen) {
			return null;
		}

		const content =
			stage === STAGE.PITCH ? (
				<div className='capture-modal-step1'>
					<span className='step-1-title'>{title}</span>
					<span className='step-1-description'>{description}</span>
					<Conditional if={showLoginButtons}>
						<LoginWrapper user={user} />
					</Conditional>
					{showEnterEmailField ? (
						<div>
							<div className='method-separator'>
								<hr />
								<span>or enter your</span>
								<hr />
							</div>
							<div className='capture-modal-form'>
								<input
									name='form[email]'
									placeholder={
										fieldHintText || 'Enter your email'
									}
									type='email'
									className={`capture-modal-input ${
										hasShake ? 'shake' : ''
									}`}
									value={inputValue}
									onChange={this.updateInputValue}
								/>
								<div
									className='capture-modal-form-btn'
									onClick={this.buttonClick}
								>
									{buttonText || 'Next'}
								</div>
							</div>
						</div>
					) : null}
				</div>
			) : (
				<div className='capture-modal-step2'>
					<div className='success-icon'>
						<EmbedSvg path={this.modalSvg} symbolID='tick-filled' />
					</div>
					<span className='step-1-title'>{succeededTitle}</span>
					<span className='step-1-description'>
						{succeededDescription}
					</span>
				</div>
			);
		return (
			<div
				className='capture-modal-container'
				onClick={this.outsideClick}
			>
				<Modal
					open={isOpen}
					contentClassName='capture-modal-content'
					onClick={this.outsideClick}
				>
					<div className='capture-modal-wrapper'>
						<img
							alt='Subscribe to our newsletter'
							src={imageUrl}
							className='capture-modal-image'
						/>
						{content}
						<div
							className='capture-modal-exit'
							onClick={this.close}
						>
							×
						</div>
					</div>
				</Modal>
			</div>
		);
	}
}

export default InfoCaptureModal;
