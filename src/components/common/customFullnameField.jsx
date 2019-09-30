import React from 'react';
import PropTypes from 'prop-types';
import InputFieldValidated from './inputFieldValidated';
import CustomFieldWrapper from './customFieldWrapper';
import StringUtils from 'Utils/stringUtils';
/* Const */
import { strings } from 'Constants/strings';

class CustomFullnameField extends React.Component {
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
		incorrectHTML: PropTypes.node, // string or node
		disableTranslate: PropTypes.bool,
	};

	constructor(props, context) {
		super(props, context);
		const { value } = this.props.field;
		const nameParts = StringUtils.getFirstLastName(value);
		this.state = {
			firstNameValue: nameParts.firstName,
			lastNameValue: nameParts.lastName,
		};
	}

	componentWillReceiveProps(nextProps) {
		const { field: oldField } = this.props;
		const { field: newField } = nextProps;
		if (oldField.get('value') !== newField.get('value')) {
			const nameParts = StringUtils.getFirstLastName(
				newField.get('value'),
			);
			this.setState({
				firstNameValue: nameParts.firstName,
				lastNameValue: nameParts.lastName,
			});
		}
	}

	shouldComponentUpdate(nextProps, nextState) {
		return (
			this.props.field !== nextProps.field ||
			this.props.className !== nextProps.className ||
			this.props.label !== nextProps.label ||
			this.props.onBlur !== nextProps.onBlur ||
			this.props.index !== nextProps.index ||
			this.props.customerIndex !== nextProps.customerIndex ||
			this.props.forceValidate !== nextProps.forceValidate ||
			this.props.validationFunc !== nextProps.validationFunc ||
			this.props.prompt !== nextProps.prompt ||
			this.props.incorrectHTML !== nextProps.incorrectHTML ||
			this.state.firstNameValue !== nextState.firstNameValue ||
			this.state.lastNameValue !== nextState.lastNameValue
		);
	}

	onChange = (value, name) => {
		if (name === 'firstName') {
			this.setState({ firstNameValue: value.replace(/ /g, '') }); // Removes all whitespace
		} else if (name === 'lastName') {
			this.setState({ lastNameValue: value.trim() });
		}
	};

	onChangeComplete = (value, name) => {
		const { index, customerIndex } = this.props;
		let newValue;
		const { firstNameValue, lastNameValue } = this.state;
		if (name === 'firstName') {
			newValue = `${value.trim()} ${lastNameValue}`;
		} else {
			newValue = `${firstNameValue} ${value}`;
		}
		if (!newValue.trim()) {
			newValue = newValue.trim();
		}
		this.props.onBlur({
			index,
			customerIndex,
			value: newValue,
		});
	};

	getFirstNameField() {
		const { className, forceValidate, validationFunc } = this.props;
		return (
			<div>
				<InputFieldValidated
					className={`${className}_first`}
					label={strings.CPCF_FIRST_NAME.displayname}
					value={this.state.firstNameValue}
					onChange={value => this.onChange(value, 'firstName')}
					onBlur={value => this.onChangeComplete(value, 'firstName')}
					autoComplete='given-name'
					autoFocus={false}
					successText=''
					errorText={this.props.incorrectHTML}
					forceValidate={forceValidate}
					validationFunc={validationFunc}
				/>
			</div>
		);
	}

	getLastNameField() {
		const {
			className,
			forceValidate,
			validationFunc,
			incorrectHTML,
		} = this.props;
		return (
			<div>
				<InputFieldValidated
					className={`${className}_last`}
					label={strings.CPCF_LAST_NAME.displayname}
					value={this.state.lastNameValue}
					onChange={value => this.onChange(value, 'lastName')}
					onBlur={value => this.onChangeComplete(value, 'lastName')}
					autoComplete='family-name'
					autoFocus={false}
					successText=''
					errorText={incorrectHTML}
					forceValidate={forceValidate}
					validationFunc={validationFunc}
				/>
			</div>
		);
	}

	getFullNameFields() {
		const firstNameField = this.getFirstNameField();
		const lastNameField = this.getLastNameField();
		const firstNameHTML = (
			<CustomFieldWrapper className={this.props.className}>
				{firstNameField}
			</CustomFieldWrapper>
		);
		const lastNameHTML = (
			<CustomFieldWrapper className={this.props.className}>
				{lastNameField}
			</CustomFieldWrapper>
		);
		return (
			<div
				className={`fullname-container ${
					this.props.disableTranslate ? 'notranslate' : ''
				}`}
			>
				{firstNameHTML}
				{lastNameHTML}
			</div>
		);
	}

	render() {
		return this.getFullNameFields();
	}
}

export default CustomFullnameField;
