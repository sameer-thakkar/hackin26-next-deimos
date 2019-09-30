import React from 'react';
import PropTypes from 'prop-types';
import InputFieldAnimated from './inputFieldAnimated';

class InputFieldValidated extends React.PureComponent {
	static propTypes = {
		className: PropTypes.string.isRequired,
		type: PropTypes.string,
		label: PropTypes.string,
		autoComplete: PropTypes.string,
		autoFocus: PropTypes.bool,
		value: PropTypes.string,
		maxLength: PropTypes.number,
		errorText: PropTypes.node,
		successText: PropTypes.string,
		forceValidate: PropTypes.bool,
		validationFunc: PropTypes.func,
		onChange: PropTypes.func,
		onTextFieldFocus: PropTypes.func,
		onBlur: PropTypes.func,
		placeholder: PropTypes.string,
		prefix: PropTypes.string,
	};

	constructor(props, context) {
		super(props, context);
		this.state = { isEdited: false, isFocused: false };
	}

	getInputField = data => {
		const {
			className,
			label,
			type,
			value,
			maxLength,
			onTextFieldFocus,
			autoFocus,
			autoComplete,
			placeholder,
			prefix,
		} = this.props;
		const {
			hasToShake,
			shouldValidate,
			correctnessHTML,
			correctnessClass,
		} = data;
		return (
			<div
				className={`input-field-validated-wrapper ${
					hasToShake ? 'shake' : ''
				} ${shouldValidate && !this.isValid() ? 'error' : ''}`}
			>
				<InputFieldAnimated
					className={className}
					label={label}
					type={type}
					value={value}
					maxLength={maxLength}
					onChange={this.handleChange}
					onBlur={this.handleBlur}
					onFocus={this.handleFocus}
					onTextFieldFocus={onTextFieldFocus}
					autoFocus={autoFocus}
					autoComplete={autoComplete}
					placeholder={placeholder}
					prefix={prefix}
				/>
				{correctnessHTML ? (
					<span
						className={`correctness-feedback ${correctnessClass}`}
					>
						{correctnessHTML}
					</span>
				) : null}
			</div>
		);
	};

	getField = () => {
		const hasToShake =
			this.state.isEdited && !this.isValid() && !this.state.isFocused;
		const shouldValidate = this.state.isEdited || this.props.forceValidate;
		let correctnessHTML = '';
		let correctnessClass = '';
		if (shouldValidate) {
			const isValid = this.isValid();
			correctnessHTML = isValid ? '' : this.props.errorText;
			correctnessClass = isValid ? 'correct' : 'wrong';
		}
		const data = {
			hasToShake,
			shouldValidate,
			correctnessHTML,
			correctnessClass,
		};
		return this.getInputField(data);
	};

	handleChange = value => {
		if (this.props.onChange) {
			this.props.onChange(value);
		}
	};

	handleBlur = value => {
		if (value) {
			this.setState({ isEdited: true, isFocused: false });
		}
		if (this.props.onBlur) {
			this.props.onBlur(value);
		}
	};

	handleFocus = () => {
		this.setState({ isFocused: true });
	};

	isValid = () => {
		const { validationFunc, value } = this.props;
		if (validationFunc) {
			return validationFunc(value);
		}
		return true;
	};

	render() {
		return this.getField();
	}
}

export default InputFieldValidated;
