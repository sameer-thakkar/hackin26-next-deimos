import React from 'react';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'reac... Remove this comment to see the full error message
import Select from 'react-select';

import { DownArrowSvg } from 'Assets/svg/product';

type Props = {
	className?: string;
	label?: string;
	autoComplete?: string;
	value?: string;
	maxLength?: number;
	onChange?: (...args: any[]) => any;
	autoFocus?: boolean;
	onBlur?: (...args: any[]) => any;
	onFocus?: (...args: any[]) => any;
	options?: any;
	noEmptyOption?: boolean;
	searchable?: boolean;
	defaultOption?: string;
	onClick?: (...args: any[]) => any;
};

type State = any;

class DropdownField extends React.Component<Props, State> {
	state = {
		selectedOption: null,
	};

	onChange = (e: any) => {
		if (this.props.onChange) {
			this.props.onChange(e.target.value);
		}
	};

	onChangeSearchableDropdown = (selectedOption: any) => {
		this.setState({ selectedOption });
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		this.props.onChange(selectedOption.value);
	};

	onBlur = (e: any) => {
		const { selectedOption } = this.state;
		const { onBlur, searchable } = this.props;
		const selectedSearchableValue =
			selectedOption && (selectedOption as any).value;
		if (onBlur) {
			onBlur(searchable ? selectedSearchableValue : e.target.value);
		}
	};

	onFocus = (e: any) => {
		const { selectedOption } = this.state;
		const { onFocus, searchable } = this.props;
		const selectedSearchableValue =
			selectedOption && (selectedOption as any).value;
		if (onFocus) {
			onFocus(searchable ? selectedSearchableValue : e.target.value);
		}
	};

	getDesiredOptions = (options: any) =>
		options.map(
			(option: any) =>
				option?.label || {
					...option,
					label: option?.value,
				},
		);

	render() {
		const { selectedOption } = this.state;
		const {
			className,
			label,
			maxLength,
			value,
			autoFocus,
			options,
			searchable,
			noEmptyOption,
			onClick,
		} = this.props;
		// @ts-expect-error TS(7031): Binding element 'value' implicitly has an 'any' ty... Remove this comment to see the full error message
		const optionsHTML = options.map(({ value, label }, key) => (
			<option key={key} value={value} label={label || value}>
				{label || value}
			</option>
		));
		const desiredOptions = this.getDesiredOptions(options)
			? this.getDesiredOptions(options)
			: null;
		return (
			<div onClick={onClick} className='dropdown-field-animated-wrapper'>
				{!searchable ? (
					<div className={`dropdown-field-animated ${className}`}>
						<select
							id={className}
							name={label}
							className={value ? 'filled' : ''}
							type='text'
							value={value}
							maxLength={maxLength}
							onChange={this.onChange}
							onBlur={this.onBlur}
							onFocus={this.onFocus}
							autoFocus={autoFocus}
							autoComplete='off'
							// @ts-expect-error TS(2322): Type 'string' is not assignable to type 'number'.
							tabIndex='-1'
						>
							{!noEmptyOption ? <option /> : null}
							{optionsHTML}
						</select>
						<label htmlFor={className}>{label}</label>
						<DownArrowSvg />
					</div>
				) : (
					<div
						className={`dropdown-field-animated searchable ${className}`}
					>
						<Select
							id={className}
							name={label}
							className={'searchable-dropdown'}
							classNamePrefix={'searchable-dropdown'}
							type='text'
							placeholder={label}
							maxLength={maxLength}
							value={selectedOption}
							onChange={this.onChangeSearchableDropdown}
							onBlur={this.onBlur}
							onFocus={this.onFocus}
							autoFocus={autoFocus}
							options={desiredOptions}
						/>
						{selectedOption && (
							<label className='label-searchable-dropdown'>
								{label}
							</label>
						)}
					</div>
				)}
			</div>
		);
	}
}

export default DropdownField;
