import React from 'react';

import { TickFilledSvg } from 'Assets/svg/modalIcon';

import { checkEmail } from 'Utils/validationUtils';

import Conditional from './conditional';
import LoginWrapper from './loginWrapper';
import Modal from './modal';

const STAGE = {
	PITCH: 'pitch',
	SUCCESS: 'success',
};

type Props = {
	onCapture?: (...args: any[]) => any;
	onClose?: (...args: any[]) => any;
	onSkip?: (...args: any[]) => any;
	isOpen?: boolean;
	buttonText?: string;
	fieldHintText?: string;
	imageUrl?: string;
	title?: string;
	description?: string;
	succeededTitle?: string;
	succeededDescription?: string;
	showLoginButtons?: boolean;
	showEnterEmailField?: boolean;
	user?: any;
};

type State = any;

class InfoCaptureModal extends React.Component<Props, State> {
	constructor(props: Props) {
		super(props);
		this.state = {
			stage: STAGE.PITCH,
			inputValue: '',
			hasShake: false,
		};
	}

	onLoginSucceeded = () => {
		const { user, onCapture } = this.props;
		const { email } = user;
		this.setState({ stage: STAGE.SUCCESS });
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onCapture({ inputValue: email, source: 'Login' });
	};

	close = (e: any) => {
		const { onClose } = this.props;
		e.preventDefault();
		this.setState({ stage: STAGE.PITCH });
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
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

	updateInputValue = (event: any) => {
		this.setState({ inputValue: event.target.value, hasShake: false });
	};

	outsideClick = (e: any) => {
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
						<TickFilledSvg />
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
					// @ts-expect-error TS(2769): No overload matches this call.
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
