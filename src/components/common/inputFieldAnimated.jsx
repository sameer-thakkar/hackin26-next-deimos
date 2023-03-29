import React from 'react';
import PropTypes from 'prop-types';

import { PREFIX_TOGGLE_CLASS } from 'Constants/constants';

import Conditional from './conditional';

class InputFieldAnimated extends React.Component {
	static propTypes = {
		className: PropTypes.string,
		label: PropTypes.string,
		type: PropTypes.string,
		autoComplete: PropTypes.string,
		value: PropTypes.string,
		maxLength: PropTypes.number,
		onChange: PropTypes.func,
		onTextFieldFocus: PropTypes.func,
		autoFocus: PropTypes.bool,
		onBlur: PropTypes.func,
		onFocus: PropTypes.func,
		prefix: PropTypes.string,
		placeholder: PropTypes.string,
		clarityMask: PropTypes.bool,
	};

	onChange = e => {
		if (this.props.onChange) {
			this.props.onChange(e.target.value);
		}
	};

	onBlur = e => {
		const { onChange, onBlur, value, prefix } = this.props;
		if (onChange) {
			onChange(e.target.value);
		}
		if (onBlur) {
			onBlur(e.target.value);
		}
		if (!value && prefix) {
			e.target.parentElement.classList.add(PREFIX_TOGGLE_CLASS);
		}
	};

	onFocus = e => {
		const { onFocus, onTextFieldFocus, value, prefix } = this.props;
		if (onFocus) {
			onFocus(e.target.value);
		}
		if (onTextFieldFocus) {
			onTextFieldFocus(e);
		}
		if (!value && prefix) {
			e.target.parentElement.classList.remove(PREFIX_TOGGLE_CLASS);
		}
	};

	getInputFieldHTML() {
		const {
			className,
			label,
			type,
			maxLength,
			value,
			autoFocus,
			autoComplete,
			prefix,
			placeholder,
			clarityMask,
		} = this.props;
		return (
			<div className='input-field-animated-wrapper'>
				<div className={`input-field-animated ${className}`}>
					<Conditional if={prefix}>
						<div className={'input-field-prefix-wrapper'}>
							<span className='input-field-prefix'>{prefix}</span>
						</div>
					</Conditional>
					<input
						id={className}
						name={label}
						className={value ? 'filled' : ''}
						type={type || 'text'}
						value={value}
						maxLength={maxLength}
						onChange={this.onChange}
						onBlur={this.onBlur}
						onFocus={this.onFocus}
						autoFocus={autoFocus}
						autoComplete={autoComplete || 'off'}
						placeholder={placeholder}
						data-clarity-mask={clarityMask ? 'True' : 'False'}
					/>
					<label htmlFor={className}>{label}</label>
				</div>
			</div>
		);
	}

	render() {
		return this.getInputFieldHTML();
	}
}

export default InputFieldAnimated;
