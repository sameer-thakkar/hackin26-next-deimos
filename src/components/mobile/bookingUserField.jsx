import React from 'react';
import PropTypes from 'prop-types';
import dynamic from 'next/dynamic';
import TextInput from '../common/textInput';
import Dropdown from '../common/dropdown';
import {
	checkEmail,
	getUserFieldAutocompleteText,
	getUserFieldDescription,
	getUserFieldErrorMessage,
	getUserFieldType,
	getUserFieldValidationFunc,
} from 'Utils/validationUtils';
import { smoothScroll } from 'Utils/scrollUtils';
import { strings } from 'Constants/strings';
import { getUserEmailFromUserFields } from 'Utils/bookingUtils';
import { identifyGuestUser, identifyUser } from 'Utils/analytics';
import LSpan from '../common/localizedTags/localizedSpan';
import { GIFT_CARD_USER_FIELDS } from 'Constants/constants';
import { capitalizeFirstLetter } from 'Utils/stringUtils';
import { getBookingHeaderHeight } from 'Utils/gen';

const CustomEmailField = dynamic(() => import('./customEmailField'));
const CustomPhoneField = dynamic(() =>
	import('Containers/mobile/customPhoneField'),
);

class BookingUserField extends React.PureComponent {
	static propTypes = {
		cookies: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		userFields: PropTypes.object.isRequired,
		onChange: PropTypes.func.isRequired,
		autoScroll: PropTypes.bool,
		user: PropTypes.object,
		productTags: PropTypes.array,
		fieldIndex: PropTypes.number,
		isSelfCreditProduct: PropTypes.bool,
		isGiftCreditProduct: PropTypes.bool,
	};

	static defaultProps = {
		autoScroll: true,
	};

	state = {
		isError: false,
		textValue: '',
		isTextFieldFocused: false,
		dropdownOpen: false,
		showSameEmailValueError: false,
	};

	componentDidMount() {
		this.tryPrePopulateDropdown();
		this.tryPropValueSyncWithState(this.props);
	}

	componentWillReceiveProps(nextProps) {
		this.tryPropValueSyncWithState(nextProps);
	}

	componentDidUpdate(prevProps) {
		const {
			user,
			booking: { userFields },
		} = this.props;
		const {
			booking: { userFields: prevUserFields },
		} = prevProps;
		const email = getUserEmailFromUserFields({ userFields });
		const prevEmail = getUserEmailFromUserFields({
			userFields: prevUserFields,
		});
		const emailUserFieldValue = userFields.getIn([0, 2, 'value']);
		const gifteeEmailUserFieldValue = userFields.getIn([0, 3, 'value']);
		if (
			emailUserFieldValue &&
			emailUserFieldValue === gifteeEmailUserFieldValue
		) {
			this.setState({
				showSameEmailValueError: true,
			});
		} else {
			this.setState({
				showSameEmailValueError: false,
			});
		}
		if (!user && email && email !== prevEmail) {
			identifyUser({ email });
		}
		if (userFields !== prevUserFields) {
			identifyGuestUser({ userFields });
		}
	}

	onDropdownOpen = () => {
		this.setState({ dropdownOpen: true });
	};

	onDropdownClose = () => {
		this.setState({ dropdownOpen: false });
	};

	onDropdownSelect = selectedIndex => {
		const { userFields, onChange } = this.props;
		const { tourUserCustomFieldEnumValues } = userFields;
		const { value } = tourUserCustomFieldEnumValues.get(selectedIndex);
		onChange(value);
	};

	onTextFieldChange = (e, callback) => {
		const { userFields } = this.props;
		const { value } = e.target;
		this.setState({
			textValue: value,
		});
		const isValid = getUserFieldValidationFunc(userFields)(value);
		if (callback) {
			callback(!isValid ? new Error('invalid value') : null, value);
		}
		if (this.state.isError && isValid) {
			this.setState({ isError: false });
		}
	};

	onTextFieldFocus = e => {
		this.setState({ isTextFieldFocused: true });
		if (this.props.autoScroll) {
			this.tryAutoScrollToView(e);
		}
	};

	onTextFieldBlur = e => {
		this.onTextFieldChange(e, (err, value) => {
			const { onChange } = this.props;
			onChange(value);
			this.setState({
				isTextFieldFocused: false,
				isError: !!err,
			});
		});
	};

	onPhoneFieldChange = value => {
		this.setState({
			textValue: value,
		});
	};

	onPhoneFieldBlur = value => {
		const { userFields, onChange } = this.props;
		const isValid = getUserFieldValidationFunc(userFields)(value);
		const err = !isValid ? new Error('invalid value') : null;
		onChange(value);
		this.setState({
			isTextFieldFocused: false,
			isError: !!err,
			textValue: value,
		});
		if (err && isValid) {
			this.setState({
				isError: false,
			});
		}
	};

	onEmailFieldBlur = value => {
		const { onChange } = this.props;
		onChange(value);
	};

	getDisplayName = displayName => {
		const result = capitalizeFirstLetter(displayName);
		if (displayName === 'WEIGHT') {
			return `${result} in kgs`;
		}
		if (displayName === GIFT_CARD_USER_FIELDS.EMAIL) {
			return strings.CPCF_EMAIL.displayname;
		}
		if (displayName === GIFT_CARD_USER_FIELDS.NAME) {
			return strings.PMPCMN_FULL_NAME;
		}
		return result;
	};

	/**
	 * By default, a dropdown will have no data selected
	 * so selecting the first option on componentDidMount
	 **/
	tryPrePopulateDropdown = () => {
		const { userFields } = this.props;
		const { dataType } = userFields;
		if (dataType === 'ENUM') {
			this.onDropdownSelect(0);
		}
	};

	/**
	 * This routine is needed in situations when the data is
	 * prepopulated independently in store and the onChange callback
	 * of the textInput is not called, which leads to stale internal state
	 */
	tryPropValueSyncWithState = props => {
		const { userFields } = props;
		const { value } = userFields;
		const { textValue } = this.state;
		if (textValue !== value) {
			this.setState({ textValue: value, isError: false });
		}
	};

	/**
	 * This is needed to prevent keyboard overlapping the input field
	 */
	tryAutoScrollToView = e => {
		smoothScroll(
			e.target.parentNode.parentNode,
			500,
			null,
			window,
			false,
			getBookingHeaderHeight() + 10,
		);
	};

	renderDropdown = () => {
		const { dropdownOpen: open } = this.state;
		const { userFields } = this.props;
		const {
			displayName,
			tourUserCustomFieldEnumValues,
			value,
		} = userFields;
		const selectedIndex = tourUserCustomFieldEnumValues.findIndex(
			item => item.get('value') === value,
		);
		return (
			<Dropdown
				label={displayName}
				open={open}
				userFields={true}
				selectedIndex={selectedIndex}
				onOpen={this.onDropdownOpen}
				onClose={this.onDropdownClose}
				onSelect={this.onDropdownSelect}
			>
				{tourUserCustomFieldEnumValues
					.map((field, i) => {
						const { value: enumValue } = field;
						return (
							<p key={i} className='selected-text-dropdown'>
								{enumValue}
							</p>
						);
					})
					.toArray()}
			</Dropdown>
		);
	};

	/**
	 * @NOTE: To make sure of instant feedback as one types,
	 * first the text value is set is the internal component state,
	 * only onBlur the onChange callback is called.
	 */
	renderTextField = () => {
		const { userFields, isGiftCreditProduct, fieldIndex } = this.props;
		const { isTextFieldFocused, textValue, isError } = this.state;
		const { displayName, value, required } = userFields;
		const fieldType = getUserFieldType(userFields);
		const displayNameLabel = this.getDisplayName(displayName);
		const autoCompleteText = getUserFieldAutocompleteText(userFields);
		const displayValue = isTextFieldFocused ? textValue : value;
		const errorMessage = getUserFieldErrorMessage(userFields);
		let description = getUserFieldDescription(userFields);
		if (displayName === GIFT_CARD_USER_FIELDS.EMAIL) {
			description =
				strings.GIFT_CREDIT_SECTION.USER_DETAILS.GIFT_EMAIL_PLACEHOLDER;
		}
		const giftCardSameEmailError = strings.PMPCMN_BUY_CREDITS_SAME_EMAIL;
		return isGiftCreditProduct && fieldIndex === 5 ? (
			<>
				<TextInput
					type={fieldType}
					description={description}
					value={displayValue}
					label={displayNameLabel}
					required={required}
					autoComplete={autoCompleteText}
					onChange={this.onTextFieldChange}
					onFocus={this.onTextFieldFocus}
					onBlur={this.onTextFieldBlur}
					errorMessage={null}
				/>
				<LSpan id='user-details-title' className='sub-title'>
					{strings.PMPCMN_ENTER_DETAILS}
				</LSpan>
			</>
		) : (
			<TextInput
				type={fieldType}
				description={description}
				value={displayValue}
				label={displayNameLabel}
				required={required}
				autoComplete={autoCompleteText}
				onChange={this.onTextFieldChange}
				onFocus={this.onTextFieldFocus}
				onBlur={this.onTextFieldBlur}
				errorMessage={
					(isError ? errorMessage : null) ||
					(this.state.showSameEmailValueError &&
						displayName === GIFT_CARD_USER_FIELDS.EMAIL &&
						giftCardSameEmailError)
				}
			/>
		);
	};

	renderPhoneField = () => {
		const { userFields } = this.props;
		const { isTextFieldFocused, textValue, isError } = this.state;
		const { displayName, value, required } = userFields;
		const fieldType = getUserFieldType(userFields);
		const autoCompleteText = getUserFieldAutocompleteText(userFields);
		const displayValue = isTextFieldFocused ? textValue : value;
		const errorMessage = getUserFieldErrorMessage(userFields);
		return (
			<CustomPhoneField
				userFields={userFields}
				type={fieldType}
				value={displayValue}
				label={displayName}
				required={required}
				tryAutoScrollToView={this.tryAutoScrollToView}
				autoComplete={autoCompleteText}
				onPhoneFieldChange={this.onPhoneFieldChange}
				onPhoneFieldBlur={this.onPhoneFieldBlur}
				errorMessage={isError ? errorMessage : null}
			/>
		);
	};

	/**
	 * @NOTE: To make sure of instant feedback as one types,
	 * first the text value is set is the internal component state,
	 * only onBlur the onChange callback is called.
	 */
	renderEmailField = () => {
		const { userFields, isGiftCreditProduct } = this.props;
		const {
			isTextFieldFocused,
			textValue,
			showSameEmailValueError,
		} = this.state;
		const { displayName, value, required } = userFields;
		const displayValue = isTextFieldFocused ? textValue : value;
		const errorMessage = getUserFieldErrorMessage(userFields);
		const description = isGiftCreditProduct
			? strings.GIFT_CREDIT_SECTION.USER_DETAILS.EMAIL_PLACEHOLDER
			: strings.CPUD_YOUR_TICKETS_SENT_HERE;
		const giftCardSameEmailError = strings.PMPCMN_BUY_CREDITS_SAME_EMAIL;
		return (
			<CustomEmailField
				description={description}
				value={displayValue}
				label={displayName}
				required={required}
				onFocus={this.onTextFieldFocus}
				onBlur={this.onEmailFieldBlur}
				validationFunc={checkEmail}
				showSameEmailError={
					showSameEmailValueError && giftCardSameEmailError
				}
				errorMessage={errorMessage}
			/>
		);
	};

	renderNameField = name => {
		switch (name) {
			case 'EMAIL':
				return this.renderEmailField();
			case 'PHONE':
				return this.renderPhoneField();
			default:
				return this.renderTextField();
		}
	};

	render() {
		const { userFields } = this.props;
		const { dataType, name } = userFields;
		switch (dataType) {
			// TODO: use variable instead of static string
			case 'ENUM':
				return this.renderDropdown();
			default: {
				return this.renderNameField(name);
			}
		}
	}
}
export default BookingUserField;
