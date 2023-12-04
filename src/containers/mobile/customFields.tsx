import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'loda... Remove this comment to see the full error message
import cloneDeep from 'lodash.clonedeep';
import styled from 'styled-components';

import {
	Container,
	ContainerItem,
	Dropdown,
	FormElement,
	getFontDetailsByLabel,
	Input,
	PhoneInput,
	TextBlock,
} from '@headout/aer';

import withCookies from 'HOC/withCookies';

import CustomTourFields from 'Components/common/customTourFields';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import {
	identifyGuestUser,
	identifyUser,
	trackCheckoutDropdownClicked,
	trackCheckoutFieldAdded,
} from 'Utils/analytics';
import { isComboVariant } from 'Utils/bookingFlowUtils';
import {
	getCommonTourUserFields,
	getNameFromUserFields,
	getPhoneNumberFromUserFields,
	getTourSelectionState,
	getUserEmailFromUserFields,
	getUserFieldSubText,
} from 'Utils/bookingUtils';
import { getUserFieldValidationFunc } from 'Utils/bookingValidationUtils';
import {
	getBooking,
	getCurrentCountryCode,
	getPricing,
	getProduct,
	getUser,
	getUserGeoLocation,
} from 'Utils/stateUtils';
import { capitalizeFirstLetter } from 'Utils/stringUtils';
import {
	checkEmail,
	formatErrorMessage,
	getZendeskInvalidCharacters,
} from 'Utils/validationUtils';

import { setTourUserDetails, setUserDetails } from 'Actions/booking';

import {
	DROPDOWN_TYPES,
	FIELD_NAME,
	PREFERRED_COUNTRIES_CODES,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import ChevronDown from 'Static/svg/desktop/chevronDown.svg';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/*
found this chromium issue about not respecting autocomplete="off"
https://bugs.chromium.org/p/chromium/issues/detail?id=587466

hence putting arbitrary value in autoComplete attr of each input field, so chrome will not have any suggestions to show for that value.
*/
const RANDOM_STR = 'disable-autocomplete';

const CustomFieldsWrapper = styled.div`
	padding-top: 0;
`;

const SectionHeading = styled.h2`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
`;

const HeadingBlock = styled.div`
	display: grid;
	grid-row-gap: 0.4rem;
	margin-top: 0.4rem;
`;

const SectionSubtext = styled.div`
	.subtext {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		color: ${colors.GREY['44']};
	}
`;

const GuestTitle = styled.div`
	margin: 2.4rem 0;
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	color: ${colors.GREY['44']};
`;

/*
  Raising specificity as payment methods have set it to 1 which causes dropdown to underflow placeholders
*/
const Form = styled.form`
	z-index: 2;
`;

type CustomFieldsState = any;

class CustomFields extends React.Component<{}, CustomFieldsState> {
	state = {
		email: { value: null },
		verifyEmail: { value: null },
	};

	componentDidMount() {
		// @ts-expect-error TS(2339): Property 'user' does not exist on type 'Readonly<{... Remove this comment to see the full error message
		const { user } = this.props;
		if (user) {
			this.autofillFields();
		}
	}

	componentDidUpdate(prevProps: {}) {
		// @ts-expect-error TS(2339): Property 'user' does not exist on type 'Readonly<{... Remove this comment to see the full error message
		const { user, booking } = this.props;
		// @ts-expect-error TS(2339): Property 'booking' does not exist on type '{}'.
		const { booking: prevBooking } = prevProps;
		let userFields;
		let prevUserFields;
		if (this.isCombo) {
			userFields = getCommonTourUserFields(booking);
			prevUserFields = getCommonTourUserFields(prevBooking);
		} else {
			userFields = booking?.userFields;
			prevUserFields = prevBooking?.userFields;
		}
		const email = getUserEmailFromUserFields({ userFields });
		const prevEmail = getUserEmailFromUserFields({
			userFields: prevUserFields,
		});
		const phone = getPhoneNumberFromUserFields({ userFields });
		const prevPhone = getPhoneNumberFromUserFields({
			userFields: prevUserFields,
		});
		const name = getNameFromUserFields({ userFields });
		const prevName = getNameFromUserFields({ userFields: prevUserFields });
		if (user) {
			// @ts-expect-error TS(2554): Expected 0 arguments, but got 1.
			this.autofillFields(this.props);
		} else if (email && email !== prevEmail) {
			identifyGuestUser({ email });
		}
		if (phone !== prevPhone || email !== prevEmail || name !== prevName) {
			identifyGuestUser({ userFields });
		}
	}

	autofillFieldsForNonComboFlow = () => {
		const {
			// @ts-expect-error TS(2339): Property 'onSetUserDetails' does not exist on type... Remove this comment to see the full error message
			onSetUserDetails,
			// @ts-expect-error TS(2339): Property 'booking' does not exist on type 'Readonl... Remove this comment to see the full error message
			booking: { userFields, id },
			// @ts-expect-error TS(2339): Property 'user' does not exist on type 'Readonly<{... Remove this comment to see the full error message
			user: { name, email },
		} = this.props;
		if (userFields) {
			let userFieldsName;
			let userFieldsEmail;
			const nameIndex = userFields?.[0].findIndex(
				(item: any) => item?.name === FIELD_NAME.NAME,
			);
			const isStoreNameEdited = userFields?.[0]?.[nameIndex]?.edited;
			const nameInStore = userFields?.[0]?.[nameIndex]?.value;
			const emailIndex = userFields?.[0].findIndex(
				(item: any) => item?.name === FIELD_NAME.EMAIL,
			);
			const isMailInStoreEdited = userFields?.[0]?.[emailIndex]?.edited;
			const emailInStore = userFields?.[0]?.[emailIndex]?.value;
			if (
				name &&
				(nameInStore === '' || nameInStore === undefined) &&
				!isStoreNameEdited
			) {
				userFieldsName = cloneDeep(userFields);
				userFieldsName[0][nameIndex].value = name;
				onSetUserDetails(id, userFieldsName);
			}
			if (
				email &&
				(emailInStore === '' || emailInStore === undefined) &&
				!isMailInStoreEdited
			) {
				userFieldsEmail = cloneDeep(userFields);
				userFieldsEmail[0][emailIndex].value = email;
				onSetUserDetails(id, userFieldsEmail);
			}
		}
	};

	autofillFieldsForComboFlow = () => {
		const {
			// @ts-expect-error TS(2339): Property 'onSetTourUserDetails' does not exist on ... Remove this comment to see the full error message
			onSetTourUserDetails,
			// @ts-expect-error TS(2339): Property 'booking' does not exist on type 'Readonl... Remove this comment to see the full error message
			booking,
			// @ts-expect-error TS(2339): Property 'pricing' does not exist on type 'Readonl... Remove this comment to see the full error message
			pricing: { tourIds },
			// @ts-expect-error TS(2339): Property 'product' does not exist on type 'Readonl... Remove this comment to see the full error message
			product: { id },
			// @ts-expect-error TS(2339): Property 'user' does not exist on type 'Readonly<{... Remove this comment to see the full error message
			user: { name, email },
		} = this.props;
		const userFieldsList = tourIds.map(
			(tourId: any) =>
				getTourSelectionState(booking, tourId)?.tourUserFields,
		);
		userFieldsList.forEach((userFields: any, i: any) => {
			const tourId = tourIds?.[i];
			if (userFields) {
				let userFieldsName;
				let userFieldsEmail;
				const nameIndex = userFields?.[0].findIndex(
					(item: any) => item?.name === FIELD_NAME.NAME,
				);
				const nameInStore = userFields?.[0]?.[nameIndex]?.value;
				const emailIndex = userFields?.[0].findIndex(
					(item: any) => item?.name === FIELD_NAME.EMAIL,
				);
				const emailInStore = userFields?.[0]?.[emailIndex]?.value;
				if (nameInStore === '' || nameInStore === undefined) {
					userFieldsName = cloneDeep(userFields);
					userFieldsName[0][nameIndex].value = name;
					onSetTourUserDetails(id, tourId, userFieldsName);
				}
				if (emailInStore === '' || emailInStore === undefined) {
					userFieldsEmail = cloneDeep(userFields);
					userFieldsEmail[0][emailIndex].value = email;
					onSetTourUserDetails(id, tourId, userFieldsEmail);
				}
			}
		});
	};

	identifyUser = (emailId: any) => identifyUser({ emailId });

	isCombo = isComboVariant(
		(this.props as any).pricing,
		(this.props as any).booking?.selectedVariantId,
	);

	handleBlurForNonComboFlow = ({
		// @ts-expect-error TS(7031): Binding element 'index' implicitly has an 'any' ty... Remove this comment to see the full error message
		index,
		// @ts-expect-error TS(7031): Binding element 'customerIndex' implicitly has an ... Remove this comment to see the full error message
		customerIndex,
		// @ts-expect-error TS(7031): Binding element 'value' implicitly has an 'any' ty... Remove this comment to see the full error message
		value,
		// @ts-expect-error TS(7031): Binding element 'countryCode' implicitly has an 'a... Remove this comment to see the full error message
		countryCode,
	}) => {
		const {
			// @ts-expect-error TS(2339): Property 'booking' does not exist on type 'Readonl... Remove this comment to see the full error message
			booking: { id, userFields },
			// @ts-expect-error TS(2339): Property 'user' does not exist on type 'Readonly<{... Remove this comment to see the full error message
			user,
			// @ts-expect-error TS(2339): Property 'onSetUserDetails' does not exist on type... Remove this comment to see the full error message
			onSetUserDetails,
		} = this.props;
		let newUserFields = cloneDeep(userFields);
		if (this.isPhoneField(customerIndex, index)) {
			newUserFields[customerIndex][index].value = `+${value.replace(
				/\D+/g,
				'',
			)}`;
			newUserFields[customerIndex][index].unFormattedValue = value;
			newUserFields[customerIndex][index].countryDialCode = countryCode;
		} else {
			newUserFields[customerIndex][index].value = value;
			newUserFields[customerIndex][index].edited = true;
		}
		onSetUserDetails(id, newUserFields);

		// Identify user
		if (!user && this.isEmailField(customerIndex, index)) {
			if (checkEmail(value)) {
				this.identifyUser(value);
			}
		}
	};

	// @ts-expect-error TS(7031): Binding element 'index' implicitly has an 'any' ty... Remove this comment to see the full error message
	handleBlurForComboFlow = ({ index, customerIndex, value, countryCode }) => {
		const {
			// @ts-expect-error TS(2339): Property 'booking' does not exist on type 'Readonl... Remove this comment to see the full error message
			booking,
			// @ts-expect-error TS(2339): Property 'pricing' does not exist on type 'Readonl... Remove this comment to see the full error message
			pricing: { tourIds },
			// @ts-expect-error TS(2339): Property 'user' does not exist on type 'Readonly<{... Remove this comment to see the full error message
			user,
			// @ts-expect-error TS(2339): Property 'onSetTourUserDetails' does not exist on ... Remove this comment to see the full error message
			onSetTourUserDetails,
		} = this.props;
		const { id } = booking;
		const userFieldsList: any = tourIds.map(
			(tourId: any) =>
				getTourSelectionState(booking, tourId)?.tourUserFields,
		);
		userFieldsList.forEach((userFields: any, i: any) => {
			const tourId = tourIds?.[i];
			let newUserFields = cloneDeep(userFields);
			if (this.isPhoneField(customerIndex, index)) {
				newUserFields[customerIndex][index].value = `+${value.replace(
					/\D+/g,
					'',
				)}`;
				newUserFields[customerIndex][index].unFormattedValue = value;
				newUserFields[customerIndex][index].countryDialCode =
					countryCode;
			} else {
				newUserFields[customerIndex][index].value = value;
				newUserFields[customerIndex][index].edited = true;
			}
			onSetTourUserDetails(id, tourId, newUserFields);
		});

		// Identify user
		if (!user && this.isEmailField(customerIndex, index)) {
			if (checkEmail(value)) {
				this.identifyUser(value);
			}
		}
	};

	handleBlur = this.isCombo
		? this.handleBlurForComboFlow
		: this.handleBlurForNonComboFlow;

	autofillFields = this.isCombo
		? this.autofillFieldsForComboFlow
		: this.autofillFieldsForNonComboFlow;

	isEmailField = (customerIndex: any, userFieldIndex: any) => {
		// @ts-expect-error TS(2339): Property 'booking' does not exist on type 'Readonl... Remove this comment to see the full error message
		const { booking } = this.props;
		let userFields;
		if (this.isCombo) {
			userFields = getCommonTourUserFields(booking);
		} else {
			userFields = booking?.userFields;
		}
		const fieldName = userFields?.[customerIndex]?.[userFieldIndex]?.name;
		return fieldName === FIELD_NAME.EMAIL;
	};

	isPhoneField = (customerIndex: any, userFieldIndex: any) => {
		// @ts-expect-error TS(2339): Property 'booking' does not exist on type 'Readonl... Remove this comment to see the full error message
		const { booking } = this.props;
		let userFields;
		if (this.isCombo) {
			userFields = getCommonTourUserFields(booking);
		} else {
			userFields = booking?.userFields;
		}
		const fieldName = userFields?.[customerIndex]?.[userFieldIndex]?.name;
		return fieldName === FIELD_NAME.PHONE;
	};

	getFieldHTML = (field: any, index: any, customerIndex: any) => {
		const {
			// @ts-expect-error TS(2339): Property 'forceValidate' does not exist on type 'R... Remove this comment to see the full error message
			forceValidate,
			// @ts-expect-error TS(2339): Property 'booking' does not exist on type 'Readonl... Remove this comment to see the full error message
			booking,
			// @ts-expect-error TS(2339): Property 'onSetUserDetails' does not exist on type... Remove this comment to see the full error message
			onSetUserDetails,
			// @ts-expect-error TS(2339): Property 'userGeoLocation' does not exist on type ... Remove this comment to see the full error message
			userGeoLocation,
		} = this.props;
		const { userCountryCode } = userGeoLocation;
		// @ts-expect-error TS(7034): Variable 'userFields' implicitly has type 'any' in... Remove this comment to see the full error message
		let userFields;
		if (this.isCombo) {
			userFields = getCommonTourUserFields(booking);
		} else {
			userFields = booking?.userFields;
		}
		const { id } = booking;
		const {
			displayName,
			dataType,
			fieldID,
			name,
			edited,
			errorMessage,
			required,
			value,
		} = field;

		// Do not render custom fields on checkout page for combo flow
		if (this.isCombo && name === FIELD_NAME.CUSTOM) return null;

		let displayNameLabel = this.getDisplayName(displayName);
		let customID;
		let subText =
			customerIndex === 0
				? getUserFieldSubText({ name, userCountryCode })
				: '';

		if (displayNameLabel) {
			customID = `${displayNameLabel
				.replace(' ', '-')
				.toLowerCase()}-${customerIndex}`;
		}

		const validateFunction = getUserFieldValidationFunc({ name });
		const uniqueIdForLabel = `${fieldID}_${customerIndex}`;

		if (name === FIELD_NAME.EMAIL) {
			displayNameLabel = strings.CPCF_EMAIL.displayname;
		} else if (name === FIELD_NAME.PHONE) {
			displayNameLabel = strings.PHONE_INPUT_FIELD.displayname;
		}

		const checkErrorMessage = (inputValue: any) => {
			if (name !== FIELD_NAME.PHONE && name !== FIELD_NAME.CUSTOM) {
				return ((edited && inputValue && inputValue.length > 0) ||
					forceValidate) &&
					required &&
					!validateFunction(inputValue)
					? formatErrorMessage(errorMessage)
					: null;
			} else if (name === FIELD_NAME.PHONE) {
				const { value, countryDialCode, unFormattedValue } =
					// @ts-expect-error TS(7005): Variable 'userFields' implicitly has an 'any' type... Remove this comment to see the full error message
					userFields?.['0']?.['1'] || {};
				const isValid = validateFunction({
					value: unFormattedValue,
					countryDialCode,
					phoneNumber: value,
				});
				return ((value && value.length > 3) || forceValidate) &&
					!isValid
					? formatErrorMessage(strings.PMPCMN_PHONE_NO_ERROR)
					: null;
			}
			return inputValue?.length < 1 && required && forceValidate
				? `Error: ${displayName} is missing`
				: null;
		};

		const blurHandler = (inputValue: any) => {
			trackCheckoutFieldAdded({
				fieldName: displayNameLabel,
				fieldValue:
					name !== FIELD_NAME.PHONE
						? inputValue
						: inputValue?.phoneNumber,
			});

			if (name !== FIELD_NAME.PHONE) {
				this.handleBlur({
					index,
					customerIndex,
					value: inputValue,
					// @ts-expect-error TS(2345): Argument of type '{ index: any; customerIndex: any... Remove this comment to see the full error message
					edited: true,
				});
			}
			const { phoneNumber, countryDialCode } = inputValue;
			if (countryDialCode) {
				// @ts-expect-error TS(7005): Variable 'userFields' implicitly has an 'any' type... Remove this comment to see the full error message
				const newUserField = cloneDeep(userFields);
				newUserField[0][1].countryDialCode = countryDialCode;
				onSetUserDetails(id, newUserField);

				this.handleBlur({
					index,
					customerIndex,
					value: phoneNumber,
					countryCode: countryDialCode,
				});
			}
		};

		const trackDropdownClick = () => {
			trackCheckoutDropdownClicked({
				fieldName: displayNameLabel,
				dropdownType: DROPDOWN_TYPES.CUSTOMER_FIELD,
			});
		};

		const showErrorMessage = checkErrorMessage(value);
		// Showing nothing on correct HTML
		if (name === FIELD_NAME.NAME) {
			return (
				<ContainerItem
					tailwind={`w-full ${showErrorMessage ? 'mb-6' : 'mb-3'}`}
					key={index}
				>
					<FormElement
						size='full'
						title={strings.PMPCMN_FULL_NAME}
						subtitle={subText}
						error={
							showErrorMessage && showErrorMessage.length > 1
								? formatErrorMessage(
										strings.PMPCMN_ADD_PMPCMN_FULL_NAME,
								  )
								: null
						}
						forElement='full-name'
					>
						<Input
							className={showErrorMessage ? 'input-error' : ''}
							size='full'
							tailwind={showErrorMessage ? 'border-rhapsody' : ''}
							handleBlur={blurHandler}
							defaultValue={value}
							id={'full-name'}
							autoComplete={RANDOM_STR}
							ariaDescribedBy='full-name-error'
						/>
					</FormElement>
				</ContainerItem>
			);
		} else if (name === FIELD_NAME.PHONE) {
			// @ts-expect-error TS(2339): Property 'userGeoLocation' does not exist on type ... Remove this comment to see the full error message
			const { userGeoLocation, currentCountryCode = '' } = this.props;
			const { userCountryCode } = userGeoLocation;
			const defaultCountry = userCountryCode
				? userCountryCode.toLowerCase()
				: currentCountryCode;
			const preferredCountries = userCountryCode
				? [
						defaultCountry,
						currentCountryCode.toLowerCase(),
						...PREFERRED_COUNTRIES_CODES,
				  ]
				: PREFERRED_COUNTRIES_CODES;
			const trimmedPreferredCountries = [
				// @ts-expect-error TS(2802): Type 'Set<any>' can only be iterated through when ... Remove this comment to see the full error message
				...new Set(preferredCountries),
			].slice(0, 4);
			const phoneBlurHandler = (
				phoneNumber: any,
				selectedCountry: any,
			) => {
				const countryDialCode = `+${selectedCountry.dialCode}`;
				const phoneNoObject = { phoneNumber, countryDialCode };
				blurHandler(phoneNoObject);
			};
			return (
				<ContainerItem
					tailwind={`${showErrorMessage ? 'mb-6' : 'mb-3'}`}
					key={index}
				>
					<FormElement
						size='full'
						title={displayNameLabel}
						subtitle={subText}
						error={showErrorMessage}
						forElement='phone'
					>
						<PhoneInput
							className={showErrorMessage ? 'input-error' : ''}
							key={index}
							withDrawer={true}
							size='full'
							isError={showErrorMessage}
							id={'phone'}
							defaultCountry={defaultCountry}
							preferredCountries={trimmedPreferredCountries}
							handleBlur={phoneBlurHandler}
							countryCodePlaceholder={
								strings.PHONE_INPUT_FIELD
									.COUNTRY_CODE_PLACEHOLDER
							}
							countryCodeLabel={
								strings.PHONE_INPUT_FIELD.SEARCH_COUNTRY_CODE
							}
							ariaDescribedBy='phone-error'
						/>
					</FormElement>
				</ContainerItem>
			);
		} else if (dataType === 'ENUM') {
			const values = field?.tourUserCustomFieldEnumValues;
			let selectedIndex = null;

			const formattedValues = values.map((valueObject: any) => {
				const rawValue = valueObject;
				rawValue.label = rawValue.value;
				return rawValue;
			});

			for (let i = 0; i < formattedValues.length; i++) {
				if (formattedValues[i].value === value) {
					selectedIndex = i;
					break;
				}
			}

			const dropDownChangeHandler = (optionObject: any) => {
				const selectedValue = optionObject.value;
				trackCheckoutFieldAdded({
					fieldName: displayNameLabel,
					fieldValue: selectedValue,
				});
				// @ts-expect-error TS(2345): Argument of type '{ index: any; customerIndex: any... Remove this comment to see the full error message
				this.handleBlur({
					index,
					customerIndex,
					value: selectedValue,
				});
			};

			return (
				<ContainerItem tailwind='mb-3 w-full' key={index}>
					<FormElement
						size='full'
						title={displayNameLabel}
						subtitle={subText}
						id={customID}
						error={showErrorMessage}
						onClick={trackDropdownClick}
					>
						<Dropdown
							className={showErrorMessage ? 'input-error' : ''}
							key={index}
							size='full'
							handleChange={dropDownChangeHandler}
							iconSrc={ChevronDown}
							value={
								// @ts-expect-error TS(2531): Object is possibly 'null'.
								selectedIndex >= 0
									? // @ts-expect-error TS(2538): Type 'null' cannot be used as an index type.
									  formattedValues[selectedIndex]
									: null
							}
							placeholder={strings.CPUD_DROPDOWN_HELP}
							isSearchable
							tailwind={showErrorMessage ? 'border-rhapsody' : ''}
							options={formattedValues}
						/>
					</FormElement>
				</ContainerItem>
			);
		} else if (name === FIELD_NAME.EMAIL) {
			return this.getCustomEmailField({
				index,
				displayNameLabel,
				subText,
				errorMessage,
				uniqueIdForLabel,
				blurHandler,
				validateFunction,
				value,
			});
		}

		return (
			<ContainerItem tailwind='mb-3 w-full' key={index}>
				<FormElement
					size='full'
					title={displayNameLabel}
					subtitle={subText}
					error={showErrorMessage}
					forElement={customID}
				>
					<Input
						height={null}
						size='full'
						className={showErrorMessage ? 'input-error' : ''}
						tailwind={showErrorMessage ? 'border-rhapsody' : ''}
						handleBlur={blurHandler}
						id={customID}
						autoComplete={RANDOM_STR}
						ariaDescribedBy={`${customID}-error`}
					/>
				</FormElement>
			</ContainerItem>
		);
	};

	getCustomEmailField = (params: any) => {
		const {
			index,
			displayNameLabel,
			subText,
			uniqueIdForLabel,
			blurHandler,
			validateFunction,
			value,
		} = params;

		if (value && this.state.email.value === null) {
			this.setState({ email: { value }, verifyEmail: { value } });
		}

		const customErrorMessage = formatErrorMessage(strings.CPUD_ERROR_EMAIL);

		const {
			forceValidate,
			changeConfirmEmailFormElementState,
			changeValidCharactersInEmailFieldState,
		} = (this as any).props;
		const getErrorMessage = (inputValue: string) => {
			if (!inputValue) return '';
			const zendeskInvalidCharacters =
				getZendeskInvalidCharacters(inputValue);
			let error;
			if (inputValue.length > 0 && zendeskInvalidCharacters)
				error = `${formatErrorMessage(
					strings.CPUD_ERROR_EMAIL_INVALID_CHARACTERS,
				)}- ${zendeskInvalidCharacters}`;
			else if (inputValue.length > 0) error = customErrorMessage;
			return error;
		};

		const verifyEmail = (inputValue: any) => {
			if (!validateFunction(inputValue)) {
				(this as any).verifyEmailError = getErrorMessage(inputValue);
				blurHandler(inputValue);
			}
			if (
				this.state.email.value &&
				inputValue &&
				inputValue.toLowerCase() !==
					(this.state.email.value as any).toLowerCase()
			) {
				(this as any).verifyEmailError =
					strings.PMPCMN_VERIFY_EMAIL_ERROR;
				blurHandler('');
				changeConfirmEmailFormElementState?.(false);
			}
			if (
				validateFunction(this.state.email.value) &&
				inputValue.toLowerCase() ===
					// @ts-expect-error TS(2531): Object is possibly 'null'.
					this.state.email.value.toLowerCase() &&
				validateFunction(inputValue)
			) {
				blurHandler(inputValue);
				(this as any).verifyEmailError = null;
				(this as any).emailErrorMessage = null;
				changeConfirmEmailFormElementState?.(true);
			}
			this.setState({ verifyEmail: { value: inputValue } });
		};

		const setEmail = (inputValue: any) => {
			if (!validateFunction(inputValue)) {
				(this as any).emailErrorMessage = getErrorMessage(inputValue);
				if (
					this.state.verifyEmail.value &&
					inputValue.toLowerCase() ===
						(this.state.verifyEmail.value as any).toLowerCase()
				)
					(this as any).verifyEmailError =
						getErrorMessage(inputValue);
				blurHandler('');
			} else {
				(this as any).emailErrorMessage = null;
				if (
					this.state.verifyEmail.value &&
					inputValue.toLowerCase() !==
						(this.state.verifyEmail.value as any).toLowerCase()
				) {
					(this as any).verifyEmailError =
						strings.PMPCMN_VERIFY_EMAIL_ERROR;
					blurHandler('');
				} else if (
					this.state.verifyEmail.value &&
					inputValue.toLowerCase() ===
						(this.state.verifyEmail.value as any).toLowerCase()
				) {
					(this as any).verifyEmailError = null;
					blurHandler(inputValue);
				}
			}

			changeValidCharactersInEmailFieldState(
				(this as any).emailErrorMessage,
			);
			this.setState({ email: { value: inputValue } });
		};

		if (forceValidate) {
			if (
				!(this as any).emailErrorMessage &&
				!validateFunction(this.state.email.value)
			) {
				(this as any).emailErrorMessage =
					getErrorMessage((this as any).state.email.value) ||
					customErrorMessage;
			}
			if (
				!(this as any).verifyEmailError &&
				!validateFunction(this.state.verifyEmail.value)
			) {
				(this as any).verifyEmailError =
					getErrorMessage((this as any).state.verifyEmail.value) ||
					customErrorMessage;
			} else if (
				(this.state.verifyEmail.value as any)?.toLowerCase() !==
				(this.state.email.value as any)?.toLowerCase()
			) {
				(this as any).verifyEmailError =
					strings.PMPCMN_VERIFY_EMAIL_ERROR;
			}
		}
		return (
			<React.Fragment key='email'>
				<ContainerItem
					tailwind={`${
						(this as any).emailErrorMessage ? 'mb-6' : 'mb-3'
					}`}
					key={index}
				>
					<FormElement
						size='full'
						title={displayNameLabel}
						subtitle={subText}
						error={(this as any).emailErrorMessage}
						forElement='primary-email'
					>
						<Input
							className={`email-field ${
								(this as any).emailErrorMessage
									? 'input-error'
									: ''
							}`}
							key={index}
							size='full'
							defaultValue={value}
							type='email'
							tailwind={
								(this as any).emailErrorMessage
									? 'border-rhapsody'
									: ''
							}
							id={'primary-email'}
							handleBlur={setEmail}
							autoComplete={RANDOM_STR}
							ariaDescribedBy='primary-email-error'
						/>
					</FormElement>
				</ContainerItem>

				<ContainerItem
					tailwind={`${
						(this as any).emailErrorMessage ? 'mb-6' : 'mb-3'
					}`}
					key={`verify`}
				>
					<FormElement
						size='full'
						title={strings.PMPCMN_CONFIRM_EMAIL}
						subtitle={strings.CPUD_CONFIRM_EMAIL_HELPER_TEXT}
						error={(this as any).verifyEmailError}
						forElement={`verify-${uniqueIdForLabel}`}
					>
						<Input
							className={`email-field ${
								(this as any).verifyEmailError
									? 'input-error'
									: ''
							}`}
							key={index}
							size='full'
							defaultValue={value}
							type='email'
							tailwind={
								(this as any).verifyEmailError
									? 'border-rhapsody'
									: ''
							}
							id={`verify-${uniqueIdForLabel}`}
							handleBlur={verifyEmail}
							autoComplete={RANDOM_STR}
							ariaDescribedBy={`verify-${uniqueIdForLabel}-error`}
						/>
					</FormElement>
				</ContainerItem>
			</React.Fragment>
		);
	};

	getPrimaryCustomerFieldsForm = () => {
		// @ts-expect-error TS(2339): Property 'booking' does not exist on type 'Readonl... Remove this comment to see the full error message
		const { booking } = this.props;
		let userFields;
		if (this.isCombo) {
			userFields = getCommonTourUserFields(booking);
		} else {
			userFields = booking?.userFields;
		}
		const primaryCustomerFormData = userFields?.[0].map(
			(field: any, index: any) => this.getFieldHTML(field, index, 0),
		);
		return (
			<CustomFieldsWrapper>
				<GuestTitle>{strings.PRIMARY_GUEST}</GuestTitle>
				<ContainerItem tailwind='w-full mt-1.5'>
					<Container
						tailwind='w-full flex-col'
						style={{ marginBottom: '-24px' }}
					>
						{primaryCustomerFormData}
					</Container>
				</ContainerItem>
			</CustomFieldsWrapper>
		);
	};

	getRemainingCustomerFieldsForm = () => {
		const {
			// @ts-expect-error TS(2339): Property 'booking' does not exist on type 'Readonl... Remove this comment to see the full error message
			booking,
			// @ts-expect-error TS(2339): Property 'forceValidate' does not exist on type 'R... Remove this comment to see the full error message
			forceValidate,
			// @ts-expect-error TS(2339): Property 'onSetTourUserDetails' does not exist on ... Remove this comment to see the full error message
			onSetTourUserDetails,
			// @ts-expect-error TS(2339): Property 'pricing' does not exist on type 'Readonl... Remove this comment to see the full error message
			pricing: { tourIds },
		} = this.props;
		let userFields;
		if (this.isCombo) {
			return (
				<>
					{tourIds.map((tourId: any) => (
						<CustomTourFields
							tourId={tourId}
							key={tourId}
							forceValidate={forceValidate}
							booking={booking}
							setUserDetails={onSetTourUserDetails}
						/>
					))}
				</>
			);
		} else {
			userFields = booking?.userFields;
		}
		const allCustomerForm = userFields
			?.slice(1)
			?.map((customer: any, customerIndex: any) => (
				<Container
					key={customerIndex}
					direction='col'
					tailwind='w-full pt-4'
				>
					<ContainerItem tailwind='w-full h-2 mt-1.5'>
						<TextBlock
							size='2'
							weight='bold'
							color='davy-grey'
						>{`Guest ${customerIndex + 2}`}</TextBlock>
					</ContainerItem>
					<ContainerItem>
						<Container
							tailwind='flex-wrap w-full'
							justify='between'
							style={{ marginBottom: '-24px' }}
						>
							{customer.map((field: any, index: any) =>
								this.getFieldHTML(
									field,
									index,
									customerIndex + 1,
								),
							)}
						</Container>
					</ContainerItem>
				</Container>
			));

		if (userFields?.length > 1 && userFields?.[1].length > 0) {
			return <CustomFieldsWrapper>{allCustomerForm}</CustomFieldsWrapper>;
		}
		return null;
	};

	getDisplayName = (displayName: any) => {
		const result = capitalizeFirstLetter(displayName);
		if (displayName === FIELD_NAME.WEIGHT) {
			return `${result} in kgs`;
		}
		return result;
	};

	render() {
		// @ts-expect-error TS(2339): Property 'booking' does not exist on type 'Readonl... Remove this comment to see the full error message
		const { booking, addBottomSpacing = false } = this.props;
		let userFields;
		if (this.isCombo) {
			userFields = getCommonTourUserFields(booking);
		} else {
			userFields = booking?.userFields;
		}
		const primaryCustomerFieldsForm = this.getPrimaryCustomerFieldsForm();
		const remainingCustomerFieldsForm =
			this.getRemainingCustomerFieldsForm();

		if (!userFields) return null;

		return (
			<Container
				tailwind={`mr-3 mt-2 ml-3 flex-col ${
					addBottomSpacing ? 'mb-9' : ''
				}`}
			>
				<HeadingBlock>
					<SectionHeading id='user-details-title'>
						{strings.CPUD_YOUR_DETAILS}
					</SectionHeading>
					<SectionSubtext>
						<LSpan className='subtext'>
							{strings.CP_SUBTEXT_DETAILS_FORM}
						</LSpan>
					</SectionSubtext>
				</HeadingBlock>
				<Form autoComplete='off'>
					<div className='user-details-wrapper'>
						{primaryCustomerFieldsForm}
					</div>
					<div className='user-details-wrapper'>
						{remainingCustomerFieldsForm}
					</div>
				</Form>
			</Container>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => {
	const { id } = ownProps.router.query;
	const product = getProduct(state, id);
	const pricing = getPricing(state, id);
	const booking = getBooking(state, id);
	const user = getUser(state);
	const userGeoLocation = getUserGeoLocation(state);
	const currentCountryCode = getCurrentCountryCode(state);

	return {
		product,
		booking,
		user,
		pricing,
		userGeoLocation,
		currentCountryCode,
	};
};

const mapDispatchToProps = {
	onSetUserDetails: setUserDetails,
	onSetTourUserDetails: setTourUserDetails,
};

const CustomFieldsContainer = withRouter(
	// @ts-expect-error TS(2345): Argument of type 'typeof (Anonymous class)' is not... Remove this comment to see the full error message
	withCookies(connect(mapStateToProps, mapDispatchToProps)(CustomFields)),
);

export default CustomFieldsContainer;
