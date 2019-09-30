import React from 'react';
import PropTypes from 'prop-types';
import InputFieldValidated from './inputFieldValidated';
import CustomFieldWrapper from './customFieldWrapper';
/* Const */
import { strings } from 'Constants/strings';

class CustomEmailField extends React.Component {
	static propTypes = {
		field: PropTypes.object.isRequired,
		className: PropTypes.string.isRequired,
		label: PropTypes.string.isRequired,
		onBlur: PropTypes.func.isRequired,
		index: PropTypes.number.isRequired,
		customerIndex: PropTypes.number.isRequired,
		forceValidate: PropTypes.bool.isRequired,
		validationFunc: PropTypes.func.isRequired,
		prompt: PropTypes.string,
		type: PropTypes.string,
		autoComplete: PropTypes.string,
		incorrectHTML: PropTypes.node, // string or node
		disableTranslate: PropTypes.bool,
		shouldConfirm: PropTypes.bool,
		confirmLabel: PropTypes.string,
		confirmPrompt: PropTypes.string,
		confirmError: PropTypes.string,
	};

	static defaultProps = {
		shouldConfirm: true,
		disableTranslate: true,
		type: 'email',
		autoComplete: 'email',
		confirmLabel: strings.CPCF_EMAIL.confirmationLabel,
		confirmPrompt: strings.CPCF_EMAIL.confirmationPrompt,
		confirmError: strings.CPCF_EMAIL.confirmationError,
	};

	constructor(props, context) {
		super(props, context);
		const { field } = this.props;
		this.state = {
			emailValue: field.get('value'),
			emailConfirmValue: field.get('value'),
		};
	}

	componentWillReceiveProps(nextProps) {
		const { field: oldField } = this.props;
		const { field: newField } = nextProps;
		const { emailValue, emailConfirmValue } = this.state;
		if (
			emailValue === '' &&
			emailConfirmValue === '' &&
			oldField.get('value') !== newField.get('value')
		) {
			this.setState({
				emailValue: newField.get('value'),
				emailConfirmValue: newField.get('value'),
			});
		}
	}

	onChange = (value, name) => {
		if (name === 'email') {
			this.setState({ emailValue: value });
		} else if (name === 'confirmEmail') {
			this.setState({ emailConfirmValue: value });
		}
	};

	onChangeComplete = (value, name) => {
		const { index, customerIndex, shouldConfirm } = this.props;
		const { emailValue, emailConfirmValue } = this.state;

		if (
			!shouldConfirm ||
			(name === 'email' && value === emailConfirmValue) ||
			(name === 'confirmEmail' && value === emailValue)
		) {
			this.props.onBlur({
				index,
				customerIndex,
				value,
			});
		} else {
			this.props.onBlur({
				index,
				customerIndex,
				value: '',
			});
		}
	};

	getEmailField() {
		const {
			field,
			className,
			label,
			forceValidate,
			validationFunc,
			autoComplete,
			incorrectHTML,
			prompt,
		} = this.props;
		return (
			<div>
				<InputFieldValidated
					className={className}
					label={label}
					name={field.get('name')}
					value={this.state.emailValue}
					onChange={value => this.onChange(value, 'email')}
					onBlur={value => this.onChangeComplete(value, 'email')}
					autoComplete={autoComplete}
					autoFocus={false}
					successText=''
					errorText={incorrectHTML}
					forceValidate={forceValidate}
					validationFunc={validationFunc}
					type={this.props.type}
				/>
				<div className='prompt'>{prompt}</div>
			</div>
		);
	}

	getEmailConfirmField() {
		const {
			className,
			forceValidate,
			autoComplete,
			confirmPrompt,
			confirmLabel,
		} = this.props;
		return (
			<div>
				<InputFieldValidated
					className={`${className}_confirm`}
					label={confirmLabel}
					value={this.state.emailConfirmValue}
					onChange={value => this.onChange(value, 'confirmEmail')}
					onBlur={value =>
						this.onChangeComplete(value, 'confirmEmail')
					}
					autoComplete={autoComplete}
					autoFocus={false}
					successText=''
					errorText={this.errorText()}
					forceValidate={forceValidate}
					validationFunc={this.validateEmail}
					type={this.props.type}
				/>
				<div className='prompt'>{confirmPrompt}</div>
			</div>
		);
	}

	getEmailFields() {
		const emailHTML = (
			<CustomFieldWrapper className={this.props.className}>
				{this.getEmailField()}
			</CustomFieldWrapper>
		);
		const emailConfirmHTML = this.props.shouldConfirm ? (
			<CustomFieldWrapper className={this.props.className}>
				{this.getEmailConfirmField()}
			</CustomFieldWrapper>
		) : (
			''
		);
		return (
			<div
				className={`${
					this.props.shouldConfirm ? 'email-container' : ''
				} ${this.props.disableTranslate ? 'notranslate' : ''}`}
			>
				{emailHTML}
				{emailConfirmHTML}
			</div>
		);
	}

	validateEmail = value =>
		(!this.props.shouldConfirm || value === this.state.emailValue) &&
		this.props.validationFunc(value);

	errorText = () =>
		this.props.validationFunc(this.state.emailConfirmValue) &&
		this.props.shouldConfirm
			? this.props.confirmError
			: this.props.incorrectHTML;

	render() {
		return this.getEmailFields();
	}
}

export default CustomEmailField;
