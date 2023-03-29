import React from 'react';
import PropTypes from 'prop-types';

import InputFieldAnimated from './inputFieldAnimated';

class InputFieldValidated extends React.Component {
	static propTypes = {
		className: PropTypes.string,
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
		clarityMask: PropTypes.bool,
	};

	state = {
		isEdited: false,
		isFocused: false,
	};

	handleChange = value => {
		const { onChange } = this.props;
		if (onChange) {
			onChange(value);
		}
	};

	handleBlur = value => {
		const { onBlur } = this.props;
		if (value) {
			this.setState({ isEdited: true, isFocused: false });
		}
		if (onBlur) {
			onBlur(value);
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
			errorText,
			forceValidate,
			clarityMask,
		} = this.props;
		const { isEdited, isFocused } = this.state;
		const hasToShake = isEdited && !this.isValid() && !isFocused;
		const shouldValidate = isEdited || forceValidate;
		let errorMessage = '';
		let inputStateClass = '';
		if (shouldValidate) {
			const isValid = this.isValid();
			errorMessage = isValid ? '' : errorText;
			inputStateClass = isValid ? 'correct' : 'wrong';
		}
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
					clarityMask={clarityMask}
				/>
				{errorMessage ? (
					<span className={`error-feedback ${inputStateClass}`}>
						{errorMessage}
					</span>
				) : null}
			</div>
		);
	}
}

export default InputFieldValidated;
