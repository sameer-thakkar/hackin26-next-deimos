import React from 'react';
import PropTypes from 'prop-types';
import { strings } from 'Constants/strings';
import TextInput from '../common/textInput';

class CustomEmailField extends React.Component {
	static propTypes = {
		value: PropTypes.string,
		label: PropTypes.string.isRequired,
		onBlur: PropTypes.func.isRequired,
		onFocus: PropTypes.func.isRequired,
		errorMessage: PropTypes.string.isRequired,
		description: PropTypes.string,
		type: PropTypes.string,
		validationFunc: PropTypes.func.isRequired,
		autoComplete: PropTypes.string,
		disableTranslate: PropTypes.bool,
		shouldConfirm: PropTypes.bool,
		confirmLabel: PropTypes.string,
		confirmError: PropTypes.string,
		showSameEmailError: PropTypes.string,
	};

	static defaultProps = {
		shouldConfirm: true,
		disableTranslate: true,
		type: 'email',
		autoComplete: 'email',
		confirmLabel: strings.CPUD_EMAIL.confirmationLabel,
		confirmError: strings.CPUD_EMAIL.confirmationError,
	};

	constructor(props, context) {
		super(props, context);
		const { value } = this.props;
		this.state = {
			emailValue: value,
			emailConfirmValue: value,
			isError: false,
			isErrorConfirmed: false,
		};
	}

	componentWillReceiveProps(nextProps) {
		const { value: oldValue } = this.props;
		const { value: newValue } = nextProps;
		const { emailValue, emailConfirmValue } = this.state;
		if (
			emailValue === '' &&
			emailConfirmValue === '' &&
			oldValue !== newValue
		) {
			this.setState({
				emailValue: newValue,
				emailConfirmValue: newValue,
			});
		}
	}

	onChange = (value, name, callback) => {
		const isValid = this.props.validationFunc(value);
		if (name === 'email') {
			this.setState({ emailValue: value });
			if (this.state.isError && isValid) {
				this.setState({ isError: false });
			}
		} else if (name === 'confirmEmail') {
			this.setState({ emailConfirmValue: value });
			if (this.state.isErrorConfirmed && isValid) {
				this.setState({ isErrorConfirmed: false });
			}
		}
		if (callback) {
			callback(!isValid ? new Error('invalid value') : null, value);
		}
	};

	onChangeComplete = (value, name) => {
		const { shouldConfirm } = this.props;
		const { emailValue, emailConfirmValue } = this.state;

		this.onChange(value, name, err => {
			const { onBlur } = this.props;
			if (name === 'email') {
				this.setState({
					isError: !!err,
				});
			} else if (name === 'confirmEmail') {
				this.setState({
					isErrorConfirmed: !!err,
				});
			}

			if (
				!shouldConfirm ||
				(!err && name === 'email' && value === emailConfirmValue) ||
				(!err && name === 'confirmEmail' && value === emailValue)
			) {
				onBlur(value);
			} else {
				this.props.onBlur('');
			}
		});
	};

	getEmailField() {
		const {
			label,
			autoComplete,
			errorMessage,
			description,
			onFocus,
			type,
		} = this.props;
		const { isError, emailValue } = this.state;
		return (
			<div>
				<TextInput
					label={label}
					value={emailValue}
					onChange={e => this.onChange(e.target.value, 'email')}
					onBlur={e => this.onChangeComplete(e.target.value, 'email')}
					onFocus={onFocus}
					autoComplete={autoComplete}
					autoFocus={false}
					errorMessage={isError ? errorMessage : null}
					description={description}
					type={type}
				/>
			</div>
		);
	}

	getEmailFields() {
		return (
			<div>
				{this.getEmailField()}
				{this.props.shouldConfirm ? this.getEmailConfirmField() : ''}
			</div>
		);
	}

	getEmailConfirmField() {
		const { autoComplete, confirmLabel, onFocus, type } = this.props;
		return (
			<div className='booking-confirm-email-wrapper'>
				<TextInput
					label={confirmLabel}
					value={this.state.emailConfirmValue}
					onChange={e =>
						this.onChange(e.target.value, 'confirmEmail')
					}
					onBlur={e =>
						this.onChangeComplete(e.target.value, 'confirmEmail')
					}
					onFocus={onFocus}
					autoComplete={autoComplete}
					autoFocus={false}
					errorMessage={this.getErrorText()}
					type={type}
				/>
			</div>
		);
	}

	getErrorText() {
		const {
			shouldConfirm,
			errorMessage,
			confirmError,
			showSameEmailError,
		} = this.props;
		if (this.state.isErrorConfirmed || !shouldConfirm) {
			return errorMessage;
		}

		return !this.validateEmail() ? confirmError : showSameEmailError;
	}

	validateEmail = () =>
		!this.props.shouldConfirm ||
		this.state.emailConfirmValue === this.state.emailValue;

	render() {
		return this.getEmailFields();
	}
}

export default CustomEmailField;
