import React from 'react';

import DropdownField from './dropdownField';

type Props = {
	className?: string;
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
	onBlur?: (...args: any[]) => any;
	options?: any;
	noEmptyOption?: boolean;
};

type State = any;

class DropdownFieldValidated extends React.PureComponent<Props, State> {
	constructor(props: any, context: any) {
		super(props, context);
		this.state = { isEdited: false, isFocused: false };
	}

	getInputField = (data: any) => {
		const {
			hasToShake,
			shouldValidate,
			errorMessage,
			inputStateClass,
			searchable,
		} = data;
		return (
			<div
				className={`input-field-validated-wrapper ${
					hasToShake ? 'shake' : ''
				} ${shouldValidate && !this.isValid() ? 'error' : ''}`}
			>
				<DropdownField
					className={this.props.className}
					label={this.props.label}
					value={this.props.value}
					maxLength={this.props.maxLength}
					onChange={this.props.onChange}
					onBlur={this.handleBlur}
					onFocus={this.handleFocus}
					options={this.props.options}
					noEmptyOption={this.props.noEmptyOption}
					autoFocus={this.props.autoFocus}
					autoComplete={this.props.autoComplete}
					searchable={searchable}
				/>
				{errorMessage ? (
					<span className={`error-feedback ${inputStateClass}`}>
						{errorMessage}
					</span>
				) : null}
			</div>
		);
	};

	getField = () => {
		const hasToShake =
			this.state.isEdited && !this.isValid() && !this.state.isFocused;
		const shouldValidate = this.state.isEdited || this.props.forceValidate;
		let errorMessage = '';
		let inputStateClass = '';
		if (shouldValidate) {
			const isValid = this.isValid();
			// @ts-expect-error TS(2322): Type 'ReactNode' is not assignable to type 'string... Remove this comment to see the full error message
			errorMessage = isValid ? '' : this.props.errorText;
			inputStateClass = isValid ? 'correct' : 'wrong';
		}
		// searchable dropdown if Entries are more than 10
		const searchable = this.props.options.length > 10;
		const data = {
			hasToShake,
			shouldValidate,
			errorMessage,
			inputStateClass,
			searchable,
		};
		return this.getInputField(data);
	};

	handleBlur = (value: any) => {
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
		if (this.props.validationFunc) {
			return this.props.validationFunc(this.props.value);
		}
		return true;
	};

	render() {
		return this.getField();
	}
}

export default DropdownFieldValidated;
