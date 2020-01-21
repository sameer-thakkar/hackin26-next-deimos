import React from 'react';
import PropTypes from 'prop-types';
import CustomFieldWrapper from './customFieldWrapper';
import DropdownFieldValidated from './dropdownFieldValidated';

class CustomDropdownField extends React.Component {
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
		autoComplete: PropTypes.string,
	};

	constructor(props, context) {
		super(props, context);
		const { field } = this.props;
		this.state = { value: field.get('value') };
	}

	componentWillReceiveProps(nextProps) {
		const { field: oldField } = this.props;
		const { field: newField } = nextProps;
		if (oldField.get('value') !== newField.get('value')) {
			this.setState({ value: newField.get('value') });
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
			this.state.value !== nextState.value
		);
	}

	onChange = value => {
		this.setState({ value });
	};

	onChangeComplete = value => {
		const { index, customerIndex } = this.props;
		this.props.onBlur({ index, customerIndex, value });
	};

	getDropdownFieldHTML = () => {
		const {
			field,
			className,
			label,
			forceValidate,
			validationFunc,
			prompt,
		} = this.props;
		return (
			<div>
				<DropdownFieldValidated
					className={className}
					label={label}
					name={field.get('name')}
					value={this.state.value}
					onChange={this.onChange}
					onBlur={this.onChangeComplete}
					autoComplete={this.props.autoComplete || 'off'}
					autoFocus={false}
					successText=''
					errorText={this.props.incorrectHTML}
					forceValidate={forceValidate}
					validationFunc={validationFunc}
					options={field.get('tourUserCustomFieldEnumValues')}
				/>
				<div className='prompt'>{prompt}</div>
			</div>
		);
	};

	render() {
		const dropdownFieldHTML = this.getDropdownFieldHTML();
		return (
			<CustomFieldWrapper
				key={this.props.index}
				className={this.props.className}
			>
				{dropdownFieldHTML}
			</CustomFieldWrapper>
		);
	}
}

export default CustomDropdownField;
