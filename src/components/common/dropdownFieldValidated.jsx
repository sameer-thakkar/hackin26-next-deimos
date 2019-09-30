import React from 'react';
import PropTypes from 'prop-types';
import DropdownFieldAnimated from './dropdownFieldAnimated';

class DropdownFieldValidated extends React.PureComponent {
	static propTypes = {
		className: PropTypes.string.isRequired,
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
		onBlur: PropTypes.func,
		options: PropTypes.object,
		noEmptyOption: PropTypes.bool,
	};

	constructor(props, context) {
		super(props, context);
		this.state = { isEdited: false, isFocused: false };
	}

	getInputField = data => {
		const {
			hasToShake,
			shouldValidate,
			correctnessHTML,
			correctnessClass,
			searchable,
		} = data;
		return (
			<div
				className={`input-field-validated-wrapper ${
					hasToShake ? 'shake' : ''
				} ${shouldValidate && !this.isValid() ? 'error' : ''}`}
			>
				<DropdownFieldAnimated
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
		// searchable dropdown if Entries are more than 10
		const searchable = this.props.options.size > 10;
		const data = {
			hasToShake,
			shouldValidate,
			correctnessHTML,
			correctnessClass,
			searchable,
		};
		return this.getInputField(data);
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
