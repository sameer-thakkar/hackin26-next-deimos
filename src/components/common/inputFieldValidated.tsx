'use client';

import React from 'react';

import InputFieldAnimated from './inputFieldAnimated';

type Props = {
	className?: string;
	type?: string;
	label?: string;
	autoComplete?: string;
	autoFocus?: boolean;
	value?: string;
	maxLength?: number;
	errorText?: React.ReactNode;
	successText?: string;
	forceValidate?: boolean;
	validationFunc?: (...args: any[]) => any;
	onChange?: (...args: any[]) => any;
	onTextFieldFocus?: (...args: any[]) => any;
	onBlur?: (...args: any[]) => any;
	placeholder?: string;
	prefix?: string;
	clarityMask?: boolean;
	handleKeyDown?: () => void;
};

type State = any;

class InputFieldValidated extends React.Component<Props, State> {
	state = {
		isEdited: false,
		isFocused: false,
	};

	handleChange = (value: any) => {
		const { onChange } = this.props;
		if (onChange) {
			onChange(value);
		}
	};

	handleBlur = (value: any) => {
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
			handleKeyDown,
		} = this.props;
		const { isEdited, isFocused } = this.state;
		const hasToShake = isEdited && !this.isValid() && !isFocused;
		const shouldValidate = isEdited || forceValidate;
		let errorMessage = '';
		let inputStateClass = '';
		if (shouldValidate) {
			const isValid = this.isValid();
			// @ts-expect-error TS(2322): Type 'ReactNode' is not assignable to type 'string... Remove this comment to see the full error message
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
					handleKeyDown={handleKeyDown}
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
