import React from 'react';
import withCookies from 'HOC/withCookies';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import { strings } from 'Constants/strings';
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
import ChevronDown from 'Static/svg/desktop/chevronDown.svg';
import {
	getCommonTourUserFields,
	getGiftCreditsUserField,
	getGiftCreditsUserFieldIndexes,
	getNameFromUserFields,
	getPhoneNumberFromUserFields,
	getTourSelectionState,
	getUserEmailFromUserFields,
	getUserFieldSubText,
} from 'Utils/bookingUtils';
import {
	DROPDOWN_TYPES,
	FIELD_NAME,
	GIFT_CARD_USER_FIELDS,
	PREFERRED_COUNTRIES_CODES,
} from 'Constants/constants';
import { checkEmail } from 'Utils/validationUtils';
import {
	getCurrentCountryCode,
	getPricing,
	getProduct,
	getUser,
	getUserGeoLocation,
} from 'Utils/stateUtils';
import { setTourUserDetails, setUserDetails } from 'Actions/booking';
import {
	identifyGuestUser,
	identifyUser,
	trackCheckoutDropdownClicked,
	trackCheckoutFieldAdded,
} from 'Utils/analytics';
import {
	showUserDetailsSubtextElement,
	showUserFieldsPlaceholder,
} from 'Utils/checkoutScreenUtils';
import { isComboVariant } from 'Utils/bookingFlowUtils';
import { getUserFieldValidationFunc } from 'Utils/bookingValidationUtils';
import { CardErrorSvg } from 'Assets/svg/product';
import { capitalizeFirstLetter } from 'Utils/stringUtils';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import Conditional from 'Components/common/conditional';
import styled from 'styled-components';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
import CustomTourFields from 'Components/common/customTourFields';
import cloneDeep from 'lodash.clonedeep';

const CustomFieldsWrapper = styled.div`
	padding-top: 2rem;
`;

const SectionHeading = styled.div`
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
	margin-top: 4rem;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
	color: ${colors.GREY['44']};
`;

class CustomFields extends React.Component {
	state = {
		email: { value: null },
		verifyEmail: { value: null },
		showSameEmailValueError: false,
	};

	componentDidMount() {
		const { user } = this.props;
		if (user) {
			this.autofillFields();
		}
	}

	componentDidUpdate(prevProps, prevState) {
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
			onSetUserDetails,
			booking: { userFields, id },
			user: { name, email },
		} = this.props;
		if (userFields) {
			let userFieldsName;
			let userFieldsEmail;
			const nameIndex = userFields?.[0].findIndex(
				item => item?.name === FIELD_NAME.NAME,
			);
			const isStoreNameEdited = userFields?.[0]?.[nameIndex]?.edited;
			const nameInStore = userFields?.[0]?.[nameIndex]?.value;
			const emailIndex = userFields?.[0].findIndex(
				item => item?.name === FIELD_NAME.EMAIL,
			);
			const isMailInStoreEdited = userFields?.[0]?.[emailIndex]?.edited;
			const emailInStore = userFields?.[0]?.[emailIndex]?.value;
			if (
				name &&
				(nameInStore === '' ||
					(nameInStore === undefined && !isStoreNameEdited))
			) {
				userFieldsName = cloneDeep(userFields);
				userFieldsName[0][nameIndex].value = name;
				onSetUserDetails(id, userFieldsName);
			}
			if (
				email &&
				(emailInStore === '' ||
					(emailInStore === undefined && !isMailInStoreEdited))
			) {
				userFieldsEmail = cloneDeep(userFields);
				userFieldsEmail[0][emailIndex].value = email;
				onSetUserDetails(id, userFieldsEmail);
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
			tourId => getTourSelectionState(booking, tourId)?.tourUserFields,
		);
		userFieldsList.forEach((userFields, i) => {
			const tourId = tourIds?.[i];
			if (userFields) {
				let userFieldsName;
				let userFieldsEmail;
				const nameIndex = userFields?.[0].findIndex(
					item => item?.name === FIELD_NAME.NAME,
				);
				const nameInStore = userFields?.[0]?.[nameIndex]?.value;
				const emailIndex = userFields?.[0].findIndex(
					item => item?.name === FIELD_NAME.EMAIL,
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

	identifyUser = emailId => identifyUser({ emailId });

	isCombo = isComboVariant(
		this.props.pricing,
		this.props.booking?.selectedVariantId,
	);

	handleBlurForNonComboFlow = ({
		index,
		customerIndex,
		value,
		countryCode,
	}) => {
		const {
			booking: { id, userFields },
			user,
			onSetUserDetails,
		} = this.props;
		const { showSameEmailValueError } = this.state;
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
		const emailUserFieldValue = userFields?.[0]?.[2]?.value;
		const gifteeEmailUserFieldValue = userFields?.[0]?.[3]?.value;
		if (
			emailUserFieldValue &&
			emailUserFieldValue === gifteeEmailUserFieldValue &&
			!showSameEmailValueError
		) {
			this.setState(
				{
					showSameEmailValueError: true,
				},
				() => {
					onSetUserDetails(id, newUserFields);
				},
			);
		} else {
			this.setState(
				{
					showSameEmailValueError: false,
				},
				() => {
					onSetUserDetails(id, newUserFields);
				},
			);
		}

		// Identify user
		if (!user && this.isEmailField(customerIndex, index)) {
			if (checkEmail(value)) {
				this.identifyUser(value);
			}
		}
	};

	handleBlurForComboFlow = ({ index, customerIndex, value, countryCode }) => {
		const {
			booking,
			pricing: { tourIds },
			user,
			onSetTourUserDetails,
		} = this.props;
		const { id } = booking;
		const userFieldsList = tourIds.map(
			tourId => getTourSelectionState(booking, tourId)?.tourUserFields,
		);
		const { showSameEmailValueError } = this.state;
		userFieldsList.forEach((userFields, i) => {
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
			const emailUserFieldValue = userFields?.[0]?.[2]?.value;
			const gifteeEmailUserFieldValue = userFields?.[0]?.[3]?.value;
			if (
				emailUserFieldValue &&
				emailUserFieldValue === gifteeEmailUserFieldValue &&
				!showSameEmailValueError
			) {
				this.setState(
					{
						showSameEmailValueError: true,
					},
					() => {
						onSetTourUserDetails(id, tourId, newUserFields);
					},
				);
			} else {
				this.setState(
					{
						showSameEmailValueError: false,
					},
					() => {
						onSetTourUserDetails(id, tourId, newUserFields);
					},
				);
			}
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

	isEmailField = (customerIndex, userFieldIndex) => {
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

	isPhoneField = (customerIndex, userFieldIndex) => {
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

	getFieldHTML = (field, index, customerIndex) => {
		const {
			forceValidate,
			productTags,
			booking,
			onSetUserDetails,
			userGeoLocation,
		} = this.props;
		const { userCountryCode } = userGeoLocation;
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
			customerIndex === 0 &&
			(showUserFieldsPlaceholder(productTags) ||
				name === FIELD_NAME.EMAIL)
				? getUserFieldSubText({ name, userCountryCode })
				: '';

		if (displayNameLabel) {
			customID = `${displayNameLabel
				.replace(' ', '-')
				.toLowerCase()}-${customerIndex}`;
		}

		if (displayName === GIFT_CARD_USER_FIELDS.EMAIL) {
			subText =
				strings.GIFT_CREDIT_SECTION.USER_DETAILS.GIFT_EMAIL_PLACEHOLDER;
		}
		const validateFunction = getUserFieldValidationFunc({ name });
		const uniqueIdForLabel = `${fieldID}_${customerIndex}`;

		if (name === FIELD_NAME.EMAIL) {
			displayNameLabel = strings.CPCF_EMAIL.displayname;
		} else if (name === FIELD_NAME.PHONE) {
			displayNameLabel = strings.CPCF_PHONE.displayname;
		}

		const checkErrorMessage = inputValue => {
			if (name !== FIELD_NAME.PHONE && name !== FIELD_NAME.CUSTOM) {
				return ((edited && inputValue && inputValue.length > 0) ||
					forceValidate) &&
					required &&
					!validateFunction(inputValue)
					? errorMessage
					: null;
			} else if (name === FIELD_NAME.PHONE) {
				const { value, countryDialCode, unFormattedValue } =
					userFields?.['0']?.['1'] || {};
				const isValid = validateFunction({
					value: unFormattedValue,
					countryDialCode,
					phoneNumber: value,
				});
				return ((value && value.length > 3) || forceValidate) &&
					!isValid
					? strings.PMPCMN_PHONE_NO_ERROR
					: null;
			}
			const emailUserFieldValue = userFields?.[customerIndex]?.[2]?.value;
			const gifteeEmailUserFieldValue =
				userFields?.[customerIndex]?.[3]?.value;
			const { showSameEmailValueError } = this.state;
			if (
				emailUserFieldValue &&
				emailUserFieldValue === gifteeEmailUserFieldValue &&
				!showSameEmailValueError
			) {
				this.setState({
					showSameEmailValueError: true,
				});
			}
			return inputValue &&
				inputValue.length < 1 &&
				required &&
				forceValidate
				? `${displayName} is missing`
				: null;
		};

		const blurHandler = inputValue => {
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
					edited: true,
				});
			}
			const { phoneNumber, countryDialCode } = inputValue;
			if (phoneNumber && countryDialCode) {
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
				<ContainerItem tailwind={`mb-3 w-full`} key={index}>
					<FormElement
						size='full'
						title={strings.PMPCMN_FULL_NAME}
						subtitle={subText}
						error={
							showErrorMessage && showErrorMessage.length > 1
								? strings.PMPCMN_ADD_PMPCMN_FULL_NAME
								: null
						}
					>
						<Input
							className={showErrorMessage ? 'input-error' : ''}
							size='full'
							tailwind={showErrorMessage ? 'border-rhapsody' : ''}
							handleBlur={blurHandler}
							defaultValue={value}
							id={'full-name'}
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
				...new Set(preferredCountries),
			].slice(0, 4);
			const phoneBlurHandler = (phoneNumber, selectedCountry) => {
				const countryDialCode = `+${selectedCountry.dialCode}`;
				const phoneNoObject = { phoneNumber, countryDialCode };
				blurHandler(phoneNoObject);
			};
			return (
				<ContainerItem tailwind='mb-3' key={index}>
					<FormElement
						size='full'
						title={displayNameLabel}
						subtitle={subText}
						error={showErrorMessage}
					>
						<PhoneInput
							className={showErrorMessage ? 'input-error' : ''}
							key={index}
							size='full'
							isError={showErrorMessage}
							id={'phone'}
							defaultCountry={defaultCountry}
							preferredCountries={trimmedPreferredCountries}
							handleBlur={phoneBlurHandler}
						/>
					</FormElement>
				</ContainerItem>
			);
		} else if (dataType === 'ENUM') {
			const values = field?.tourUserCustomFieldEnumValues;
			let selectedIndex = null;

			const formattedValues = values.map(valueObject => {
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

			const dropDownChangeHandler = optionObject => {
				const selectedValue = optionObject.value;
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

			return (
				<ContainerItem tailwind={`mb-3 w-full`} key={index}>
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
								selectedIndex >= 0
									? formattedValues[selectedIndex]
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
				>
					<Input
						height={null}
						size='full'
						tailwind={showErrorMessage ? 'border-rhapsody' : ''}
						handleBlur={blurHandler}
						id={customID}
					/>
				</FormElement>
			</ContainerItem>
		);
	};

	getCustomEmailField = params => {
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

		const customErrorMessage = strings.CPUD_ERROR_EMAIL;

		const { forceValidate } = this.props;
		const verifyEmail = inputValue => {
			if (!validateFunction(inputValue)) {
				this.verifyEmailError =
					inputValue.length > 0 ? customErrorMessage : null;
				blurHandler(inputValue);
			} else if (
				this.state.email.value &&
				inputValue.toLowerCase() !==
					this.state.email.value.toLowerCase()
			) {
				this.verifyEmailError = strings.PMPCMN_VERIFY_EMAIL_ERROR;
				blurHandler('');
			}
			if (
				validateFunction(this.state.email.value) &&
				inputValue.toLowerCase() ===
					this.state.email.value.toLowerCase() &&
				validateFunction(inputValue)
			) {
				blurHandler(inputValue);
				this.verifyEmailError = null;
				this.emailErrorMessage = null;
			}
			this.setState({ verifyEmail: { value: inputValue } });
		};

		const setEmail = inputValue => {
			if (!validateFunction(inputValue)) {
				this.emailErrorMessage =
					inputValue.length > 0 ? customErrorMessage : null;
				blurHandler('');
			} else {
				this.emailErrorMessage = null;
				if (
					this.state.verifyEmail.value &&
					inputValue.toLowerCase() !==
						this.state.verifyEmail.value.toLowerCase()
				) {
					this.verifyEmailError = strings.PMPCMN_VERIFY_EMAIL_ERROR;
					blurHandler('');
				} else if (
					this.state.verifyEmail.value &&
					inputValue.toLowerCase() ===
						this.state.verifyEmail.value.toLowerCase()
				) {
					this.verifyEmailError = null;
					blurHandler(inputValue);
				}
			}
			this.setState({ email: { value: inputValue } });
		};

		if (forceValidate) {
			if (!validateFunction(this.state.email.value)) {
				this.emailErrorMessage = customErrorMessage;
			}
			if (!validateFunction(this.state.verifyEmail.value)) {
				this.verifyEmailError = customErrorMessage;
			} else if (
				this.state.verifyEmail.value &&
				this.state.verifyEmail.value.toLowerCase() !==
					this.state.email.value.toLowerCase()
			) {
				this.verifyEmailError = strings.PMPCMN_VERIFY_EMAIL_ERROR;
			}
		}
		const giftCardSameEmailError = strings.PMPCMN_BUY_CREDITS_SAME_EMAIL;
		return (
			<React.Fragment key='email'>
				<ContainerItem tailwind={`mb-3`} key={index}>
					<FormElement
						size='full'
						title={displayNameLabel}
						subtitle={subText}
						error={
							this.emailErrorMessage ||
							(this.state.showSameEmailValueError &&
								giftCardSameEmailError)
						}
					>
						<Input
							className={
								this.emailErrorMessage ? 'input-error' : ''
							}
							key={index}
							size='full'
							defaultValue={value}
							type='email'
							tailwind={
								this.emailErrorMessage ? 'border-rhapsody' : ''
							}
							id={'primary-email'}
							handleBlur={setEmail}
						/>
					</FormElement>
				</ContainerItem>

				<ContainerItem tailwind={`mb-3`} key={`verify`}>
					<FormElement
						size='full'
						title={strings.PMPCMN_CONFIRM_EMAIL}
						subtitle={strings.CPUD_CONFIRM_EMAIL_HELPER_TEXT}
						error={this.verifyEmailError}
					>
						<Input
							className={
								this.verifyEmailError ? 'input-error' : ''
							}
							key={index}
							size='full'
							defaultValue={value}
							type='email'
							tailwind={
								this.verifyEmailError ? 'border-rhapsody' : ''
							}
							id={`verify-${uniqueIdForLabel}`}
							handleBlur={verifyEmail}
						/>
					</FormElement>
				</ContainerItem>
			</React.Fragment>
		);
	};

	getPrimaryCustomerFieldsForm = () => {
		const { booking, isGiftCreditProduct } = this.props;
		let userFields;
		if (this.isCombo) {
			userFields = getCommonTourUserFields(booking);
		} else {
			userFields = booking?.userFields;
		}
		const requiresMultipleGuestDetails = userFields.length > 1;
		userFields = isGiftCreditProduct
			? getGiftCreditsUserField(userFields)
			: userFields;
		const giftCardUserDetailsIndex = isGiftCreditProduct
			? getGiftCreditsUserFieldIndexes(userFields)
			: null;
		const primaryCustomerFormData = userFields?.[0].map((field, index) =>
			this.getFieldHTML(
				field,
				isGiftCreditProduct ? giftCardUserDetailsIndex[index] : index,
				0,
			),
		);
		return (
			<CustomFieldsWrapper>
				<Conditional if={requiresMultipleGuestDetails && !this.isCombo}>
					<GuestTitle>{strings.PRIMARY_GUEST}</GuestTitle>
				</Conditional>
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
			booking,
			forceValidate,
			onSetTourUserDetails,
			pricing: { tourIds },
		} = this.props;
		let userFields;
		if (this.isCombo) {
			return (
				<>
					{tourIds.map(tourId => (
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
			.slice(1)
			.map((customer, customerIndex) => (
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
							{customer.map((field, index) =>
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

		if (userFields.length > 1 && userFields?.[1].length > 0) {
			return <CustomFieldsWrapper>{allCustomerForm}</CustomFieldsWrapper>;
		}
		return null;
	};

	getIncorrectHTML = name => {
		if (name === FIELD_NAME.EMAIL || name === FIELD_NAME.PHONE) {
			return strings.INPUT_SECTION.INVALID;
		}
		return <CardErrorSvg />;
	};

	getDisplayName = displayName => {
		const result = capitalizeFirstLetter(displayName);
		if (displayName === FIELD_NAME.WEIGHT) {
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

	render() {
		const { booking, productTags } = this.props;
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
			<Container tailwind='mr-3 mt-6 ml-3 flex-col'>
				<HeadingBlock>
					<SectionHeading id='user-details-title'>
						{strings.CPUD_YOUR_DETAILS}
					</SectionHeading>
					<Conditional
						if={showUserDetailsSubtextElement(productTags)}
					>
						<SectionSubtext>
							<LSpan className='subtext'>
								{strings.CP_SUBTEXT_DETAILS_FORM}
							</LSpan>
						</SectionSubtext>
					</Conditional>
				</HeadingBlock>
				<form>
					<div className='user-details-wrapper'>
						{primaryCustomerFieldsForm}
					</div>
					<div className='user-details-wrapper'>
						{remainingCustomerFieldsForm}
					</div>
				</form>
			</Container>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const { id } = ownProps.router.query;
	const product = getProduct(state, id);
	const pricing = getPricing(state, id);
	const booking = state?.bookings?.[String(id)];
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
	withCookies(connect(mapStateToProps, mapDispatchToProps)(CustomFields)),
);

export default CustomFieldsContainer;
