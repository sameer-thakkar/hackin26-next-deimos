import { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'loda... Remove this comment to see the full error message
import cloneDeep from 'lodash.clonedeep';
import type { Booking } from 'src/types/booking';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Dropdown from '@headout/aer/src/atoms/Dropdown';
import Input from '@headout/aer/src/atoms/Input';
import PhoneInput from '@headout/aer/src/atoms/PhoneInput';
import TextBlock from '@headout/aer/src/atoms/TextBlock';
import Container from '@headout/aer/src/layout/Container';
import ContainerItem from '@headout/aer/src/layout/ContainerItem';
import FormElement from '@headout/aer/src/molecules/FormElement';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { css } from '@headout/pixie/css';

import withCookies from 'HOC/withCookies';

import Conditional from 'Components/common/conditional';
import CustomTourFields from 'Components/common/customTourFields';
import CustomPickupLocationField from 'Components/common/pickupFieldCheckout/customPickupField';
import RenderOneOf from 'Components/common/renderOneOf';

import {
	identifyGuestUser,
	identifyUser,
	trackCheckoutDropdownClicked,
	trackCheckoutFieldAdded,
} from 'Utils/analytics';
import {
	getUserFieldQaMarker,
	getUserFieldQAMarkers,
	isComboVariant,
	UserFieldQAMarkerType,
} from 'Utils/bookingFlowUtils';
import {
	getCommonTourUserFields,
	getGuestList,
	getNameFromUserFields,
	getPhoneNumberFromUserFields,
	getPriceProfile,
	getTourSelectionState,
	getUserEmailFromUserFields,
	getUserFieldSubText,
} from 'Utils/bookingUtils';
import { getUserFieldValidationFunc } from 'Utils/bookingValidationUtils';
import { checkIsCorrectNumType } from 'Utils/gen';
import {
	getCurrentCountryCode,
	getPricing,
	getProduct,
	getUser,
	getUserGeoLocation,
} from 'Utils/stateUtils';
import { getDisplayName, mergeUserFields } from 'Utils/userFieldsUtils';
import {
	checkEmail,
	formatErrorMessage,
	validateUniqueFullName,
} from 'Utils/validationUtils';

import { setTourUserDetails, setUserDetails } from 'Actions/booking';
import { getAllPaxTypes } from 'Reducers/paxStore';

import { TRIGGERED_BY } from 'Constants/analytics';
import {
	DROPDOWN_TYPES,
	FIELD_DATA_TYPE,
	FIELD_NAME,
	PREFERRED_COUNTRIES_CODES,
} from 'Constants/constants';
import { QA_MARKERS } from 'Constants/qaMarkers';
import { strings } from 'Constants/strings';

import ChevronDown from 'Static/svg/desktop/chevronDown.svg';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { EmailField } from './emailField';

/*
found this chromium issue about not respecting autocomplete="off"
https://bugs.chromium.org/p/chromium/issues/detail?id=587466

hence putting arbitrary value in autoComplete attr of each input field, so chrome will not have any suggestions to show for that value.
*/
const RANDOM_STR = 'disable-autocomplete';

/*
  Raising specificity as payment methods have set it to 1 which causes dropdown to underflow placeholders
*/
const Wrapper = styled.div`
	z-index: 2;
`;

const GuestTitle = styled.div<{ $addBuffer?: boolean }>`
	margin-top: ${({ $addBuffer }) => ($addBuffer ? '2.5rem' : 0)};
	height: ${({ $addBuffer }) => ($addBuffer ? '16px' : 'auto')};
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
	color: ${colors.GREY['44']};
`;

const CustomTourFieldsContainer = styled.div`
	display: flex;
	flex-wrap: wrap;
	justify-content: space-between;
	margin-bottom: 1.25rem;
`;

const PhoneInputWrapper = styled.div`
	width: calc(50% - 12px);
	margin-top: 40px;
`;

const HeadingBlock = styled.div<{ $addExtraMargin?: boolean }>`
	display: flex;
	flex-direction: column;
	gap: 4px;
	${({ $addExtraMargin }) => $addExtraMargin && 'margin-top: 6.25rem;'}
`;

const SubHeading = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
	color: ${colors.GREY_DS.G2};
`;

const customTextFieldStyle = (subText: boolean) =>
	css({
		width: '100% !important',
		'& input[id^="phone-model"]': {
			marginBottom: !subText ? '-0.25rem !important' : undefined,
		},
	});

class CustomFields extends Component<any, any> {
	state = {
		hasAutofilledEmail: false,
	};

	componentDidMount() {
		const { user } = this.props;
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

			// Autofill name if it's empty and not edited
			if (
				nameField &&
				name &&
				(nameField.value === '' || nameField.value === undefined) &&
				!nameField.edited
			) {
				const nameFieldIndex = mergedFields[0].findIndex(
					(field: any) => field.name === FIELD_NAME.NAME,
				);
				this.updateMergedUserFields({
					customerIndex: 0,
					fieldUpdates: [
						{
							index: nameFieldIndex,
							value: name,
						},
					],
				});
				trackCheckoutFieldAdded({
					fieldName: nameField.displayName,
					fieldValue: name,
					triggeredBy: TRIGGERED_BY.AUTOMATIC,
				});
			}

			// Autofill email if it's empty and not edited
			if (
				emailField &&
				email &&
				(emailField.value === '' || emailField.value === undefined) &&
				!emailField.edited
			) {
				const emailFieldIndex = mergedFields[0].findIndex(
					(field: any) => field.name === FIELD_NAME.EMAIL,
				);
				this.updateMergedUserFields({
					customerIndex: 0,
					fieldUpdates: [
						{
							index: emailFieldIndex,
							value: email,
						},
					],
				});
				trackCheckoutFieldAdded({
					fieldName: emailField.displayName,
					fieldValue: email,
					triggeredBy: TRIGGERED_BY.AUTOMATIC,
				});

				trackCheckoutFieldAdded({
					fieldName: 'Confirm Email',
					fieldValue: email,
					triggeredBy: TRIGGERED_BY.AUTOMATIC,
				});

				this.setState({ hasAutofilledEmail: true });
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

				const shouldAutofillEmail =
					emailInStore === '' || emailInStore === undefined;

				if (shouldAutofillEmail) {
					shouldCommitToState = true;
					clonedUserFields[0][emailIndex].value = email;
					trackCheckoutFieldAdded({
						fieldName: clonedUserFields[0][emailIndex]?.displayName,
						fieldValue: email,
						triggeredBy: TRIGGERED_BY.AUTOMATIC,
					});

					trackCheckoutFieldAdded({
						fieldName: 'Confirm Email',
						fieldValue: email,
						triggeredBy: TRIGGERED_BY.AUTOMATIC,
					});
				}

				if (shouldCommitToState) {
					onSetTourUserDetails(id, tourId, clonedUserFields);

					if (shouldAutofillEmail) {
						this.setState({ hasAutofilledEmail: true });
					}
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
		countryCode?: string;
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
		countryCode?: string;
	}) => {
		const {
			booking,
			pricing: { tourIds },
			user,
			onSetTourUserDetails,
		} = this.props;
		const { id } = booking;
		const userFieldsList = tourIds.map(
			(tourId: any) =>
				getTourSelectionState(booking, tourId)?.tourUserFields,
		);
		userFieldsList.forEach((userFields: any, i: any) => {
			const tourId = tourIds?.[i];
			const newUserFields = cloneDeep(userFields);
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
			lang,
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
		} = field || {};
		const primaryGuestField = customerIndex === 0;

		// Do not render pickup location field on checkout page
		if (dataType === FIELD_DATA_TYPE.PICKUP_LOCATION) return null;

		// Do not render custom fields on checkout page for combo flow
		if (this.isCombo && name === FIELD_NAME.CUSTOM) return null;

		let displayNameLabel = getDisplayName(displayName, lang);
		let customID;
		let subText = primaryGuestField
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
					userFields?.[0]?.[1] || {};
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
				<ContainerItem
					style={{ width: `calc(50% - 12px)` }}
					tailwind={primaryGuestField ? 'mt-5' : 'mt-4'}
					key={index}
				>
					<FormElement
						size='full'
						title={strings.PMPCMN_FULL_NAME}
						subtitle={subText || strings.CPUD_NAME_HELPER_TEXT}
						error={errorMessage ?? null}
						forElement='full-name'
						qaMarkers={getUserFieldQAMarkers(
							QA_MARKERS.CHECKOUT_PAGE.USER_FIELDS.FULL_NAME,
						)}
					>
						<Input
							size='full'
							className={errorMessage ? 'input-error' : ''}
							tailwind={errorMessage ? 'border-rhapsody' : ''}
							handleBlur={blurHandler}
							defaultValue={value}
							id={'full-name'}
							data-clarity-mask='True'
							autoComplete={RANDOM_STR}
							ariaDescribedBy='full-name-error'
							data-qa-marker={getUserFieldQaMarker(
								displayNameLabel,
								UserFieldQAMarkerType.INPUT_BOX,
							)}
						/>
					</FormElement>
				</ContainerItem>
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
				<PhoneInputWrapper key={index}>
					<FormElement
						size='full'
						title={displayNameLabel}
						subtitle={subText}
						error={showErrorMessage}
						forElement='phone'
						qaMarkers={getUserFieldQAMarkers(
							QA_MARKERS.CHECKOUT_PAGE.USER_FIELDS.PHONE_NUMBER,
						)}
					>
						<PhoneInput
							key={index}
							size='full'
							className={showErrorMessage ? 'input-error' : ''}
							isError={showErrorMessage}
							id={'phone'}
							defaultCountry={defaultCountry}
							defaultValue={value}
							preferredCountries={trimmedPreferredCountries}
							handleBlur={phoneBlurHandler}
							data-clarity-mask='True'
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
				</PhoneInputWrapper>
			);
		} else if (dataType === 'ENUM') {
			const values = field?.userFieldOptions;
			let selectedIndex = null;

			const formattedValues = values?.map((valueObject: any) => {
				const rawValue = valueObject;
				rawValue.label = rawValue.value;

				return rawValue;
			});

			for (let i = 0; i < formattedValues?.length; i++) {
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
				this.handleBlur({
					index,
					customerIndex,
					value: selectedValue,
				});
			};

			const trackDropdownClick = () => {
				trackCheckoutDropdownClicked({
					fieldName: displayNameLabel,
					dropdownType: DROPDOWN_TYPES.CUSTOMER_FIELD,
				});
			};

			return (
				<ContainerItem
					style={{ width: `calc(50% - 12px)` }}
					tailwind={primaryGuestField ? 'mt-5' : 'mt-4'}
					key={index}
				>
					<FormElement
						size='full'
						title={displayNameLabel}
						subtitle={subText}
						id={customID}
						error={showErrorMessage}
					>
						<Dropdown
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
							onFocus={trackDropdownClick}
							wrapperProps={{
								'data-qa-marker': getUserFieldQaMarker(
									displayNameLabel,
									UserFieldQAMarkerType.DROP_DOWN,
									customerIndex,
								),
							}}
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
				primaryGuestField,
			});
		}

		return (
			<ContainerItem
				style={{
					width: `calc(50% - 12px)`,
					alignItems: 'flex-end',
				}}
				tailwind={primaryGuestField ? 'mt-5' : 'mt-4'}
				key={index}
			>
				<FormElement
					title={displayNameLabel}
					subtitle={subText || undefined}
					error={showErrorMessage}
					forElement={customID}
					className={customTextFieldStyle(!!subText)}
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
						data-qa-marker={getUserFieldQaMarker(
							displayNameLabel,
							UserFieldQAMarkerType.INPUT_BOX,
							customerIndex,
						)}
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
			primaryGuestField,
		} = params;

		return (
			<EmailField
				index={index}
				displayNameLabel={displayNameLabel}
				subText={subText}
				value={value}
				uniqueIdForLabel={uniqueIdForLabel}
				forceValidate={this.props.forceValidate}
				validateFunction={validateFunction}
				blurHandler={blurHandler}
				primaryGuestField={primaryGuestField}
				hasAutofilled={this.state.hasAutofilledEmail}
			/>
		);
	};

	getPrimaryCustomerFieldsForm = (showTitle: boolean) => {
		const { booking } = this.props;
		let userFields;

		if (this.isCombo) {
			userFields = getCommonTourUserFields(booking);
		} else {
			userFields = mergeUserFields(this.props.bookings);
		}

		const primaryCustomerFormData = userFields?.[0]?.map(
			(field: any, index: any) => this.getFieldHTML(field, index, 0),
		);

		return (
			<>
				<Conditional if={showTitle}>
					<GuestTitle $addBuffer>{strings.PRIMARY_GUEST}</GuestTitle>
				</Conditional>
				<ContainerItem tailwind='w-full'>
					<Container tailwind='flex-wrap w-full' justify='between'>
						{primaryCustomerFormData}
					</Container>
				</ContainerItem>
			</>
		);
	};

	getRemainingCustomerFieldsForm = () => {
		const {
			booking,
			forceValidate,
			onSetTourUserDetails,
			pricing,
			paxTypes,
		} = this.props;

		if (this.isCombo) {
			// Opting for a function call instead of JSX to prevent the creation of a react object during rendering when null is returned.
			const comboTourUserFields = pricing?.tourIds.map((tourId: any) =>
				CustomTourFields({
					tourId,
					forceValidate,
					booking,
					pricing,
					setUserDetails: onSetTourUserDetails,
					paxTypes,
					lang: this.props.lang,
				}),
			);

			const hasComboTourUserFields = comboTourUserFields?.some(
				(field: any) => !!field,
			);

			if (!hasComboTourUserFields) {
				return null;
			}

			return (
				<CustomTourFieldsContainer>
					{comboTourUserFields}
				</CustomTourFieldsContainer>
			);
		}

		const { selectionMap, groupSize } = booking;
		const priceProfile = getPriceProfile(pricing, booking);
		const guestList = getGuestList({
			priceProfile,
			selectionMap,
			groupSize,
			paxTypes,
		});

		const mergedUserFields = mergeUserFields(this.props.bookings);
		const allCustomerForm = mergedUserFields
			?.slice(1)
			?.map((customer: any, customerIndex: any) => (
				<Container
					key={customerIndex}
					direction='col'
					tailwind='w-full pt-4'
				>
					<ContainerItem tailwind='w-full h-2'>
						<GuestTitle>
							{guestList[customerIndex + 1] ||
								strings.formatString(
									strings.GUEST_NUMBER,
									customerIndex + 2,
								)}
						</GuestTitle>
					</ContainerItem>
					<ContainerItem>
						<Container
							tailwind='flex-wrap w-full'
							justify='between'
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

		if (mergedUserFields?.length > 1 && mergedUserFields?.[1].length > 0) {
			return allCustomerForm;
		}

		return null;
	};

	render() {
		const { booking, addExtraMargin = false } = this.props;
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
			<>
				<RenderOneOf
					positionalConditions={[
						Boolean(remainingCustomerFieldsForm),
					]}
				>
					<HeadingBlock $addExtraMargin={addExtraMargin}>
						<TextBlock
							as='h2'
							className='block'
							color={colors.GREY['44']}
							typeSetLabel={TYPE_LABELS.HEADING_LARGE}
							data-qa-marker={
								QA_MARKERS.CHECKOUT_PAGE.USER_FIELDS.TITLE
							}
						>
							{strings.CPUD_ENTER_DETAILS}
						</TextBlock>
						<SubHeading>
							{strings.USER_FIELDS.SUB_HEADING_REMAINING}
						</SubHeading>
					</HeadingBlock>
					<HeadingBlock $addExtraMargin={addExtraMargin}>
						<TextBlock
							as='h2'
							className='block'
							color={colors.GREY['44']}
							typeSetLabel={TYPE_LABELS.HEADING_LARGE}
							data-qa-marker={
								QA_MARKERS.CHECKOUT_PAGE.USER_FIELDS.TITLE
							}
						>
							{strings.LEAD_GUEST_DETAILS}
						</TextBlock>
						<SubHeading>
							{strings.USER_FIELDS.SUB_HEADING_PRIMARY}
						</SubHeading>
					</HeadingBlock>
				</RenderOneOf>
				<Wrapper>
					<form autoComplete={'off'}>
						<div className='user-details-wrapper'>
							{primaryCustomerFieldsForm}
						</div>
						<div className='user-details-wrapper'>
							{remainingCustomerFieldsForm}
						</div>
					</form>
				</Wrapper>
				<div className='user-details-wrapper'>
					<CustomPickupLocationField
						bookings={this.props.bookings}
						booking={this.props.booking}
						pricing={this.props.pricing}
						onSetUserDetails={this.props.onSetUserDetails}
						onSetTourUserDetails={this.props.onSetTourUserDetails}
						forceValidate={this.props.forceValidate}
						isCombo={this.isCombo}
					/>
				</div>
			</>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => {
	const { id } = ownProps.router.query;
	const product = getProduct(state, id);
	const pricing = getPricing(state, id);
	const booking = state?.bookings?.[String(id)];
	const user = getUser(state);
	const userGeoLocation = getUserGeoLocation(state);
	const currentCountryCode = getCurrentCountryCode(state);
	const paxTypes = getAllPaxTypes(state);

	return {
		product,
		booking,
		bookings: state.bookings,
		user,
		pricing,
		userGeoLocation,
		currentCountryCode,
		paxTypes,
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
