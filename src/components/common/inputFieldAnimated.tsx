import React from 'react';

import { PREFIX_TOGGLE_CLASS } from 'Constants/constants';

import Conditional from './conditional';

type Props = {
	className?: string;
	label?: string;
	type?: string;
	autoComplete?: string;
	value?: string;
	maxLength?: number;
	onChange?: (...args: any[]) => any;
	onTextFieldFocus?: (...args: any[]) => any;
	autoFocus?: boolean;
	onBlur?: (...args: any[]) => any;
	onFocus?: (...args: any[]) => any;
	prefix?: string;
	placeholder?: string;
	clarityMask?: boolean;
	handleKeyDown?: () => void;
};

class InputFieldAnimated extends React.Component<Props> {
	onChange = (e: any) => {
		if (this.props.onChange) {
			this.props.onChange(e.target.value);
		}
	};

	onBlur = (e: any) => {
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

	onFocus = (e: any) => {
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
			handleKeyDown,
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
						onKeyDown={e => {
							if (handleKeyDown && e.key === 'Enter') {
								handleKeyDown();
							}
						}}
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
