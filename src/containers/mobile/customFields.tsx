import React, { ReactElement } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'loda... Remove this comment to see the full error message
import cloneDeep from 'lodash.clonedeep';
import { Booking } from 'src/types/booking';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Dropdown from '@headout/aer/src/atoms/Dropdown';
import Input from '@headout/aer/src/atoms/Input';
import PhoneInput from '@headout/aer/src/atoms/PhoneInput';

import withCookies from 'HOC/withCookies';

import { FloatingDropdown } from 'Containers/common/fields/floatingDropdown';
import { FloatingPhoneField } from 'Containers/common/fields/floatingPhoneField';
import { FloatingTextField } from 'Containers/common/fields/floatingTextField';

import Conditional from 'Components/common/conditional';
import CustomTourFields from 'Components/common/customTourFields';

import { ErrorIcon } from 'Assets/svg/checkout/error';

import {
	identifyGuestUser,
	identifyUser,
	trackCheckoutDropdownClicked,
	trackCheckoutFieldAdded,
	trackEvent,
} from 'Utils/analytics';
import { getUserFieldQAMarkers, isComboVariant } from 'Utils/bookingFlowUtils';
import {
	getCommonTourUserFields,
	getGuestList,
	getNameFromUserFields,
	getPhoneNumberFromUserFields,
	getPriceProfile,
	getTourSelectionState,
	getTourUserFields,
	getUserEmailFromUserFields,
	getUserFieldSubText,
} from 'Utils/bookingUtils';
import { getUserFieldValidationFunc } from 'Utils/bookingValidationUtils';
import { checkIsCorrectNumType } from 'Utils/gen';
import {
	getBooking,
	getCurrentCountryCode,
	getPricing,
	getProduct,
	getUser,
	getUserGeoLocation,
} from 'Utils/stateUtils';
import { capitalizeFirstLetter } from 'Utils/stringUtils';
import { mergeUserFields } from 'Utils/userFieldsUtils';
import {
	checkEmail,
	formatErrorMessage,
	getZendeskInvalidCharacters,
	validateUniqueFullName,
} from 'Utils/validationUtils';

import { setTourUserDetails, setUserDetails } from 'Actions/booking';

import { TRIGGERED_BY } from 'Constants/analytics';
import {
	DROPDOWN_TYPES,
	FIELD_NAME,
	PREFERRED_COUNTRIES_CODES,
} from 'Constants/constants';
import { QA_MARKERS } from 'Constants/qaMarkers';
import { strings } from 'Constants/strings';

import {
	CustomFieldsWrapper,
	EmailContainer,
	FormFieldsLayout,
	HeadingSmall,
	UserFieldsLayout,
} from './customFields.style';
import { StyledValidatedEmail } from './styledValidatedEmail';

/*
found this chromium issue about not respecting autocomplete="off"
https://bugs.chromium.org/p/chromium/issues/detail?id=587466

hence putting arbitrary value in autoComplete attr of each input field, so chrome will not have any suggestions to show for that value.
*/
const RANDOM_STR = 'disable-autocomplete';

/*
  Raising specificity as payment methods have set it to 1 which causes dropdown to underflow placeholders
*/
const Form = styled.form`
	z-index: 2;
`;

class CustomFields extends React.Component<any, any> {
	state = {
		email: { value: null },
	};

	componentDidMount() {
		const { user, bookings } = this.props;
		const userFields = mergeUserFields(bookings);
		if (userFields)
			trackEvent({
				eventName: 'Custom Fields Rendered',
				'Number Of Custom Fields': userFields.flat().length,
			});
		if (user) {
			this.autofillFields();
		}

		this.ensureMergedUserFieldsDataParity();
	}

	ensureMergedUserFieldsDataParity = () => {
		const { bookings } = this.props;

		if (Object.keys(bookings).length <= 1) {
			return;
		}

		const userFields = mergeUserFields(bookings);

		userFields?.forEach((userField: any, customerIndex: any) => {
			const fieldUpdates = userField
				.map((field: any, index: any) => {
					const { value } = field;
					if (value !== '' && value !== undefined) {
						return { index, value };
					}
					return null;
				})
				.filter(Boolean);

			if (fieldUpdates.length > 0) {
				this.updateMergedUserFields({
					customerIndex,
					fieldUpdates,
				});
			}
		});
	};

	componentDidUpdate(prevProps: any = {}) {
		const { user, booking } = this.props;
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
			this.autofillFields();
		} else if (email && email !== prevEmail) {
			identifyGuestUser({ email });
		}
		if (phone !== prevPhone || email !== prevEmail || name !== prevName) {
			identifyGuestUser({ userFields });
		}
	}

	autofillFieldsForNonComboFlow = () => {
		const {
			bookings,
			user: { name, email },
		} = this.props;

		const mergedFields = mergeUserFields(bookings);

		if (mergedFields && mergedFields[0]) {
			const nameField = mergedFields[0].find(
				(field: any) => field.name === FIELD_NAME.NAME,
			);
			const emailField = mergedFields[0].find(
				(field: any) => field.name === FIELD_NAME.EMAIL,
			);

			const fieldsToUpdate = [];
			const fieldsToTrack = [];

			// Check name field
			if (
				nameField &&
				name &&
				(nameField.value === '' || nameField.value === undefined) &&
				!nameField.edited
			) {
				const nameFieldIndex = mergedFields[0].findIndex(
					(field: any) => field.name === FIELD_NAME.NAME,
				);
				fieldsToUpdate.push({ index: nameFieldIndex, value: name });
				fieldsToTrack.push({
					fieldName: nameField.displayName,
					fieldValue: name,
				});
			}

			// Check email field
			if (
				emailField &&
				email &&
				(emailField.value === '' || emailField.value === undefined) &&
				!emailField.edited
			) {
				const emailFieldIndex = mergedFields[0].findIndex(
					(field: any) => field.name === FIELD_NAME.EMAIL,
				);
				fieldsToUpdate.push({ index: emailFieldIndex, value: email });
				fieldsToTrack.push({
					fieldName: emailField.displayName,
					fieldValue: email,
				});
			}

			// Update fields if there are any to update
			if (fieldsToUpdate.length > 0) {
				this.updateMergedUserFields({
					customerIndex: 0,
					fieldUpdates: fieldsToUpdate,
				});

				// Track each field addition
				fieldsToTrack.forEach(field => {
					trackCheckoutFieldAdded({
						fieldName: field.fieldName,
						fieldValue: field.fieldValue,
						triggeredBy: TRIGGERED_BY.AUTOMATIC,
					});
				});
			}
		}
	};

	autofillFieldsForComboFlow = () => {
		const {
			onSetTourUserDetails,
			booking,
			pricing: { tourIds },
			product: { id },
			user: { name, email },
		} = this.props;
		const userFieldsList = tourIds.map(
			(tourId: any) =>
				getTourSelectionState(booking, tourId)?.tourUserFields,
		);
		userFieldsList.forEach((userFields: any, i: any) => {
			const tourId = tourIds?.[i];
			if (userFields) {
				let shouldCommitToState = false;
				const nameIndex = userFields?.[0].findIndex(
					(item: any) => item?.name === FIELD_NAME.NAME,
				);
				const nameInStore = userFields?.[0]?.[nameIndex]?.value;
				const emailIndex = userFields?.[0].findIndex(
					(item: any) => item?.name === FIELD_NAME.EMAIL,
				);
				const emailInStore = userFields?.[0]?.[emailIndex]?.value;
				const clonedUserFields = cloneDeep(userFields);

				if (nameInStore === '' || nameInStore === undefined) {
					shouldCommitToState = true;
					clonedUserFields[0][nameIndex].value = name;
					trackCheckoutFieldAdded({
						fieldName: clonedUserFields[0][nameIndex]?.displayName,
						fieldValue: name,
						triggeredBy: TRIGGERED_BY.AUTOMATIC,
					});
				}

				if (emailInStore === '' || emailInStore === undefined) {
					shouldCommitToState = true;
					clonedUserFields[0][emailIndex].value = email;
					trackCheckoutFieldAdded({
						fieldName: clonedUserFields[0][emailIndex]?.displayName,
						fieldValue: email,
						triggeredBy: TRIGGERED_BY.AUTOMATIC,
					});
				}

				if (shouldCommitToState) {
					onSetTourUserDetails(id, tourId, clonedUserFields);
				}
			}
		});
	};

	identifyUser = (emailId: any) => identifyUser({ emailId });

	isCombo = isComboVariant(
		(this.props as any).pricing,
		(this.props as any).booking?.selectedVariantId,
	);

	updateMergedUserFields = ({
		customerIndex,
		fieldUpdates,
	}: {
		customerIndex: number;
		fieldUpdates: Array<{
			index: number;
			value: any;
			countryCode?: string | null;
		}>;
	}) => {
		const { bookings, onSetUserDetails } = this.props;

		const bookingsArray = Object.values(
			bookings as Record<number, Booking>,
		);

		const mergedFields = mergeUserFields(bookings);
		if (!mergedFields?.[customerIndex]) return;

		bookingsArray.forEach(booking => {
			let newUserFields = cloneDeep(
				booking.userFields,
			) as Booking['userFields'];

			if (!newUserFields[customerIndex]) return;

			let hasUpdates = false;

			fieldUpdates.forEach(({ index, value, countryCode }) => {
				if (!mergedFields[customerIndex][index]) return;

				const targetMergedField = mergedFields[customerIndex][index];
				const { type, name, dataType, displayName } = targetMergedField;
				const isPhoneField = name === FIELD_NAME.PHONE;

				const matchingField = newUserFields[customerIndex].find(
					field =>
						field.type === type &&
						field.name === name &&
						field.dataType === dataType &&
						field.displayName === displayName &&
						field.description === targetMergedField.description,
				);

				if (!matchingField) return;

				if (isPhoneField) {
					matchingField.value = `+${value.replace(/\D+/g, '')}`;
					matchingField.unFormattedValue = value;
					matchingField.countryDialCode = countryCode || null;
				} else {
					matchingField.value = value;
					matchingField.edited = true;
				}

				hasUpdates = true;
			});

			if (hasUpdates) {
				onSetUserDetails(booking.id, newUserFields);
			}
		});
	};

	handleBlurForNonComboFlow = ({
		index,
		customerIndex,
		value,
		countryCode,
	}: {
		index: number;
		customerIndex: number;
		value: any;
		countryCode: string;
	}) => {
		const { user } = this.props;

		this.updateMergedUserFields({
			customerIndex,
			fieldUpdates: [{ index, value, countryCode }],
		});

		// Identify user
		if (!user && this.isEmailField(customerIndex, index)) {
			if (checkEmail(value)) {
				this.identifyUser(value);
			}
		}
	};

	handleBlurForComboFlow = ({
		index,
		customerIndex,
		value,
		countryCode,
	}: {
		index: number;
		customerIndex: number;
		value: any;
		countryCode: string;
	}) => {
		const {
			booking,
			pricing: { tourIds },
			user,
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
			forceValidate,
			booking,
			bookings,
			onSetUserDetails,
			userGeoLocation,
		} = this.props;
		const { userCountryCode } = userGeoLocation;

		let userFields: any;

		if (this.isCombo) {
			userFields = getCommonTourUserFields(booking);
		} else {
			userFields = mergeUserFields(bookings);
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
			description,
		} = field;

		// Do not render custom fields on checkout page for combo flow
		if (this.isCombo && name === FIELD_NAME.CUSTOM) return null;

		let displayNameLabel = this.getDisplayName(displayName);
		let customID;
		let subText =
			customerIndex === 0
				? getUserFieldSubText({ name, userCountryCode, description })
				: description ?? '';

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
			if (
				name !== FIELD_NAME.PHONE &&
				name !== FIELD_NAME.CUSTOM &&
				name !== FIELD_NAME.ADDRESS
			) {
				return ((edited && inputValue && inputValue.length > 0) ||
					forceValidate) &&
					required &&
					!validateFunction(inputValue)
					? formatErrorMessage(errorMessage)
					: null;
			} else if (name === FIELD_NAME.PHONE) {
				const { value, countryDialCode, unFormattedValue } =
					userFields?.['0']?.['2'] || {};
				const isValid = validateFunction({
					value: unFormattedValue,
					countryDialCode,
					phoneNumber: value,
				});
				return ((value && value.length > 3) || forceValidate) &&
					!isValid
					? strings.PMPCMN_PHONE_NO_ERROR
					: null;
			} else if (
				inputValue &&
				(dataType === 'INT' || dataType === 'FLOAT') &&
				!checkIsCorrectNumType(inputValue, dataType)
			) {
				return strings.PMPCMN_NUMBER_ERROR;
			}

			return inputValue?.trim()?.length < 1 && required && forceValidate
				? strings.ERROR_IS_REQUIRED
				: null;
		};

		// shouldTrack should be handled manually if false is required in case Input from aer as second paramenter becomes a event object
		const blurHandler = (inputValue: any, shouldTrack = true) => {
			if (shouldTrack) {
				trackCheckoutFieldAdded({
					fieldName: displayNameLabel,
					fieldValue:
						name !== FIELD_NAME.PHONE
							? inputValue
							: inputValue?.phoneNumber,
				});
			}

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
			const errorMessage =
				showErrorMessage && showErrorMessage.length > 1
					? strings.PMPCMN_ADD_PMPCMN_FULL_NAME
					: validateUniqueFullName({
							userFields: customerIndex === 0 ? null : userFields,
							currentSelectionIndex: customerIndex,
					  });

			return (
				<FloatingTextField
					title={strings.PMPCMN_FULL_NAME}
					value={value}
					subtitle={subText || strings.CPUD_NAME_HELPER_TEXT}
					error={errorMessage ?? null}
					icon={errorMessage && <ErrorIcon />}
					key={index}
					qaMarkers={getUserFieldQAMarkers(
						QA_MARKERS.CHECKOUT_PAGE.USER_FIELDS.FULL_NAME,
					)}
				>
					<Input
						handleBlur={blurHandler}
						defaultValue={value}
						id={'full-name'}
						autoComplete={RANDOM_STR}
						ariaDescribedBy='full-name-error'
						required
						unStyled
						data-qa-marker='name-input'
					/>
				</FloatingTextField>
			);
		} else if (name === FIELD_NAME.PHONE) {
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
				<PhoneInput
					key={index}
					withDrawer={true}
					id={'phone'}
					defaultCountry={defaultCountry}
					preferredCountries={trimmedPreferredCountries}
					handleBlur={phoneBlurHandler}
					countryCodePlaceholder={
						strings.PHONE_INPUT_FIELD.COUNTRY_CODE_PLACEHOLDER
					}
					countryCodeLabel={
						strings.PHONE_INPUT_FIELD.SEARCH_COUNTRY_CODE
					}
					ariaDescribedBy='phone-error'
					unStyled
					getFloatingInputField={(
						input: (arg?: any) => ReactElement,
						countrySelect: (arg?: any) => ReactElement,
					) => (
						<FloatingPhoneField
							title={displayNameLabel}
							inputEl={input}
							countrySelect={countrySelect}
							error={showErrorMessage ?? null}
							icon={showErrorMessage && <ErrorIcon />}
							value={value}
						/>
					)}
				/>
			);
		} else if (dataType === 'ENUM') {
			const values = field?.userFieldOptions;
			let selectedIndex = null as any;

			const formattedValues = values?.map((valueObject: any) => {
				const rawValue = valueObject;
				rawValue.label = rawValue.value;

				return rawValue;
			});

			for (let i = 0; i < formattedValues.length; i++) {
				if (
					formattedValues[i].enFallbackValue === value ||
					formattedValues[i].value === value
				) {
					selectedIndex = i;
					break;
				}
			}

			const dropDownChangeHandler = (optionObject: any) => {
				// Preference to enFallbackValue not the translated string i.e value which is rendered
				const selectedValue =
					optionObject.enFallbackValue || optionObject.value;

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

			const selectedValue =
				selectedIndex >= 0 ? formattedValues[selectedIndex] : null;

			return (
				<FloatingDropdown
					title={displayNameLabel}
					subtitle={subText}
					error={showErrorMessage}
					onFocusCallback={trackDropdownClick}
					optionSelected={!!selectedValue}
				>
					{({ onBlur, onFocus, chevronStroke }) => (
						<Dropdown
							key={index}
							handleChange={dropDownChangeHandler}
							value={selectedValue}
							isSearchable
							options={formattedValues}
							onFocus={onFocus}
							onBlur={onBlur}
							noOptionsText={
								strings.MWEB_CHECKOUT_PAGE.UNAVAILABLE_OPTION
							}
							chevronStroke={chevronStroke}
							unStyled
						/>
					)}
				</FloatingDropdown>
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
			<FloatingTextField
				title={displayNameLabel}
				subtitle={subText}
				error={showErrorMessage ?? null}
				icon={showErrorMessage && <ErrorIcon />}
				key={index}
				value={value}
			>
				<Input
					handleBlur={blurHandler}
					id={customID}
					autoComplete={RANDOM_STR}
					ariaDescribedBy={`${customID}-error`}
					required
					unStyled
				/>
			</FloatingTextField>
		);
	};

	getCustomEmailField = (params: any) => {
		const {
			index,
			displayNameLabel,
			blurHandler,
			validateFunction,
			value,
		} = params;

		if (value && this.state.email.value === null) {
			this.setState({ email: { value } });
		}

		const { forceValidate } = (this as any).props;

		const getErrorMessage = (inputValue: string) => {
			if (!inputValue) return '';
			const zendeskInvalidCharacters =
				getZendeskInvalidCharacters(inputValue);
			if (inputValue.length > 0 && zendeskInvalidCharacters)
				return `${strings.CPUD_ERROR_EMAIL_INVALID_CHARACTERS}- ${zendeskInvalidCharacters}`;
			else if (inputValue.length > 0) return strings.CPUD_ERROR_EMAIL;
			return null;
		};

		const setEmail = (inputValue: any) => {
			trackCheckoutFieldAdded({
				fieldName: displayNameLabel,
				fieldValue: inputValue,
			});

			if (!validateFunction(inputValue)) {
				(this as any).emailErrorMessage = getErrorMessage(inputValue);
				blurHandler('', false);
			} else {
				(this as any).emailErrorMessage = null;
				blurHandler(inputValue, false);
			}

			this.setState({ email: { value: inputValue } });
		};

		if (forceValidate) {
			if (
				!(this as any).emailErrorMessage &&
				!validateFunction(this.state.email.value)
			) {
				(this as any).emailErrorMessage =
					getErrorMessage((this as any).state.email.value) ||
					strings.CPUD_ERROR_EMAIL;
			}
		}
		return (
			<EmailContainer>
				<FloatingTextField
					title={displayNameLabel}
					error={(this as any).emailErrorMessage ?? null}
					icon={(this as any).emailErrorMessage && <ErrorIcon />}
					key={index}
					value={value}
					qaMarkers={getUserFieldQAMarkers(
						QA_MARKERS.CHECKOUT_PAGE.USER_FIELDS.EMAIL,
					)}
				>
					<Input
						handleBlur={setEmail}
						autoComplete={RANDOM_STR}
						defaultValue={value}
						id='primary-email'
						ariaDescribedBy='primary-email-error'
						required
						unStyled
						data-qa-marker='email-input'
					/>
				</FloatingTextField>
				<Conditional if={!(this as any).emailErrorMessage && value}>
					<StyledValidatedEmail emailValue={value} />
				</Conditional>
			</EmailContainer>
		);
	};

	getPrimaryCustomerFieldsForm = (hasRemainingUserFields: boolean) => {
		const { booking, bookings, children } = this.props;
		let userFields;

		if (this.isCombo) {
			userFields = getCommonTourUserFields(booking);
		} else {
			userFields = mergeUserFields(bookings);
		}
		const primaryCustomerFormData = userFields?.[0]?.map(
			(field: any, index: any) => this.getFieldHTML(field, index, 0),
		);
		const hasSingleUserFields = !hasRemainingUserFields;

		return (
			<FormFieldsLayout
				key='primary-user-field'
				className={hasSingleUserFields ? 'with-promo-code' : ''}
			>
				<HeadingSmall data-qa-markers='guest-details-header'>
					{hasRemainingUserFields
						? strings.LEAD_GUEST
						: strings.LEAD_GUEST_DETAILS}
				</HeadingSmall>
				<UserFieldsLayout>{primaryCustomerFormData}</UserFieldsLayout>
				<Conditional if={hasSingleUserFields}>{children}</Conditional>
			</FormFieldsLayout>
		);
	};

	getRemainingCustomerFieldsForm = () => {
		const {
			booking,
			forceValidate,
			onSetTourUserDetails,
			pricing,
			children,
		} = this.props;

		if (this.isCombo) {
			// Opting for a function call instead of JSX to prevent the creation of a react object during rendering when null is returned.

			const findLastRelevantTourId = (
				pricing: any,
				booking: any,
			): string | null => {
				if (!pricing?.tourIds || !Array.isArray(pricing.tourIds)) {
					return null;
				}

				const tourIds = pricing.tourIds;
				let lastRelevantTourId: string | null = null;

				for (let i = tourIds.length - 1; i >= 0; i--) {
					const tourId = tourIds[i];

					const result = getTourUserFields(booking, tourId);
					if (result) {
						const hasPrimiaryGuestFields =
							Array.isArray(result) &&
							result?.[0].some?.(
								(item: any) => item.name === FIELD_NAME.CUSTOM,
							);
						const hasSecondaryGuestFields =
							result?.length > 1 || result?.[1]?.length > 0;
						if (hasPrimiaryGuestFields) {
							return tourId;
						}
						if (hasSecondaryGuestFields) {
							return tourId;
						}

						if (lastRelevantTourId === null) {
							lastRelevantTourId = tourId;
						}
					}

					if (i === 0) {
						if (lastRelevantTourId !== null) {
							return lastRelevantTourId;
						}
						return tourIds[tourIds.length - 1];
					}
				}

				return null;
			};
			const tourIdToShowPromocodeIn = findLastRelevantTourId(
				pricing,
				booking,
			);

			const comboTourUserFields = pricing?.tourIds.map((tourId: any) => {
				return CustomTourFields({
					tourId,
					forceValidate,
					booking,
					pricing,
					setUserDetails: onSetTourUserDetails,
					isMobile: true,
					children:
						tourId === tourIdToShowPromocodeIn ? children : null,
				});
			});

			const hasComboTourUserFields = comboTourUserFields?.some(
				(field: any) => !!field,
			);

			if (!hasComboTourUserFields) {
				return null;
			}

			return comboTourUserFields;
		}

		const { selectionMap, groupSize } = booking;
		const priceProfile = getPriceProfile(pricing, booking);
		const guestList = getGuestList({
			priceProfile,
			selectionMap,
			groupSize,
		});

		const mergedUserFields = mergeUserFields(this.props.bookings);

		const allCustomerForm = mergedUserFields
			?.slice(1)
			?.map((customer: any, customerIndex: any) => (
				<FormFieldsLayout
					key={`secondary-user-field-${customerIndex + 1}`}
					className={
						customerIndex === mergedUserFields.length - 2
							? 'with-promo-code'
							: ''
					}
				>
					<HeadingSmall>
						{guestList[customerIndex + 1] ||
							strings.formatString(
								strings.GUEST_NUMBER,
								customerIndex + 2,
							)}
					</HeadingSmall>
					<UserFieldsLayout>
						{customer.map((field: any, index: any) =>
							this.getFieldHTML(field, index, customerIndex + 1),
						)}
					</UserFieldsLayout>
					<Conditional
						if={customerIndex === mergedUserFields.length - 2}
					>
						{children}
					</Conditional>
				</FormFieldsLayout>
			));

		if (mergedUserFields?.length > 1 && mergedUserFields?.[1].length > 0) {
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
		const { booking } = this.props;
		let userFields;
		if (this.isCombo) {
			userFields = getCommonTourUserFields(booking);
		} else {
			userFields = booking?.userFields;
		}
		const remainingCustomerFieldsForm =
			this.getRemainingCustomerFieldsForm();

		const primaryCustomerFieldsForm = this.getPrimaryCustomerFieldsForm(
			!!remainingCustomerFieldsForm,
		);

		if (!userFields) {
			return <div>No user fields present!</div>;
		}

		return (
			<Form autoComplete='off'>
				{primaryCustomerFieldsForm}
				{remainingCustomerFieldsForm}
			</Form>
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
		bookings: state.bookings,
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
	withCookies(
		connect(mapStateToProps, mapDispatchToProps)(CustomFields),
	) as any,
) as any;

export default CustomFieldsContainer;
