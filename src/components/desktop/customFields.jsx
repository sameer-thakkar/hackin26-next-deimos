import React from 'react';
import withCookies from 'HOC/withCookies';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import CustomFieldsBase from '../common/customFields';
import { strings } from 'Constants/strings';
import {
	Container,
	ContainerItem,
	DropDown,
	FormElement,
	Input,
	PhoneInput,
	TextBlock,
	TextBlock as Text,
} from '@headout/aer';
import ChevronDown from 'Static/svg/desktop/chevronDown.svg';
import {
	getUserEmailFromUserFields,
	getUserFieldSubText,
	getGiftCreditsUserField,
	getGiftCreditsUserFieldIndexes,
} from 'Utils/bookingUtils';
import {
	FIELD_NAME,
	GIFT_CARD_USER_FIELDS,
	PREFERRED_COUNTRIES_CODES,
} from 'Constants/constants';
import { checkEmail } from 'Utils/validationUtils';
import {
	getProduct,
	getPricing,
	getUser,
	getUserGeoLocation,
	getCurrentCountryCode,
} from 'Utils/stateUtils';
import { setUserDetails } from 'Actions/booking';
import { identifyGuestUser, identifyUser } from 'Utils/analytics';
import { showUserFieldsPlaceholder } from 'Utils/checkoutScreenUtils';
import LSpan from '../common/localizedTags/localizedSpan';

class CustomFields extends CustomFieldsBase {
	state = {
		email: { value: null },
		verifyEmail: { value: null },
		showSameEmailValueError: false,
	};

	componentDidMount() {
		const { user } = this.props;
		if (user) {
			this.autofillFields(this.props);
		}
	}

	componentDidUpdate(prevProps, prevState) {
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
		if (user) {
			this.autofillFields(this.props);
		} else if (email && email !== prevEmail) {
			identifyGuestUser({ email });
		}
		if (userFields !== prevUserFields) {
			identifyGuestUser({ userFields });
		}
	}

	autofillFields = nextProps => {
		const { onUserDetailsChange } = this.props;
		const { userFields } = nextProps.booking;
		if (userFields) {
			let userFieldsName;
			let userFieldsEmail;
			const nameIndex = userFields
				.first()
				.findIndex(item => item.get('name') === 'NAME');
			const nameInStore = userFields.getIn([0, nameIndex, 'value']);
			const emailIndex = userFields
				.first()
				.findIndex(item => item.get('name') === 'EMAIL');
			const emailInStore = userFields.getIn([0, emailIndex, 'value']);
			if (nameInStore === '' || nameInStore === undefined) {
				userFieldsName = userFields.setIn(
					[0, nameIndex, 'value'],
					nextProps.user.get('name'),
				);
				onUserDetailsChange(userFieldsName);
			}
			if (emailInStore === '' || emailInStore === undefined) {
				userFieldsEmail = userFields.setIn(
					[0, emailIndex, 'value'],
					nextProps.user.get('email'),
				);
				onUserDetailsChange(userFieldsEmail);
			}
		}
	};

	identifyUser = emailId => identifyUser({ emailId });

	handleBlur = ({ index, customerIndex, value, countryCode }) => {
		const { booking, onUserDetailsChange, user } = this.props;
		const { userFields } = booking;
		const { showSameEmailValueError } = this.state;
		const newUserFields = this.isPhoneField(customerIndex, index)
			? userFields
					.setIn(
						[customerIndex, index, 'value'],
						`+${value.replace(/\D+/g, '')}`,
					)
					.setIn([customerIndex, index, 'unFormattedValue'], value)
					.setIn(
						[customerIndex, index, 'countryDialCode'],
						countryCode,
					)
			: userFields
					.setIn([customerIndex, index, 'value'], value)
					.setIn([customerIndex, index, 'edited'], true);
		// Sending the Analytics Checkout Step "Customer Details" Events when user filled the last field
		const emailUserFieldValue = userFields.getIn([0, 2, 'value']);
		const gifteeEmailUserFieldValue = userFields.getIn([0, 3, 'value']);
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
					onUserDetailsChange(newUserFields);
				},
			);
		} else {
			this.setState(
				{
					showSameEmailValueError: false,
				},
				() => {
					onUserDetailsChange(newUserFields);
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

	isEmailField = (customerIndex, userFieldIndex) => {
		const {
			booking: { userFields },
		} = this.props;
		const fieldName = userFields.getIn([
			customerIndex,
			userFieldIndex,
			'name',
		]);
		return fieldName === 'EMAIL';
	};

	isPhoneField = (customerIndex, userFieldIndex) => {
		const {
			booking: { userFields },
		} = this.props;
		const fieldName = userFields.getIn([
			customerIndex,
			userFieldIndex,
			'name',
		]);
		return fieldName === 'PHONE';
	};

	getFieldHTML = (field, index, customerIndex) => {
		const {
			forceValidate,
			productTags,
			isGiftCreditProduct,
			isSelfCreditProduct,
			booking: { userFields },
		} = this.props;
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

		let displayNameLabel = this.getDisplayName(displayName);
		let customID;
		let subText =
			customerIndex === 0 &&
			(showUserFieldsPlaceholder(productTags) ||
				name === FIELD_NAME.EMAIL)
				? getUserFieldSubText({
						name,
						isGiftCreditProduct,
						isSelfCreditProduct,
				  })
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
		const validateFunction = this.getValidateFunction({ name });
		const uniqueIdForLabel = `${fieldID}_${customerIndex}`;

		if (name === 'EMAIL') {
			displayNameLabel = strings.CPCF_EMAIL.displayname;
		} else if (name === 'PHONE') {
			displayNameLabel = strings.CPCF_PHONE.displayname;
		}

		const checkErrorMessage = inputValue => {
			if (name !== 'PHONE' && name !== 'CUSTOM') {
				return ((edited && inputValue && inputValue.length > 0) ||
					forceValidate) &&
					required &&
					!validateFunction(inputValue)
					? errorMessage
					: null;
			} else if (name === 'PHONE') {
				const {
					value,
					countryDialCode,
					unFormattedValue,
				} = userFields.get('0').get('1');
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
			const emailUserFieldValue = userFields.getIn([
				customerIndex,
				2,
				'value',
			]);
			const gifteeEmailUserFieldValue = userFields.getIn([
				customerIndex,
				3,
				'value',
			]);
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
				forceValidate &&
				!(displayName === 'Gift Message')
				? `${displayName} is missing`
				: null;
		};

		const blurHandler = inputValue => {
			const { onUserDetailsChange } = this.props;
			if (name !== 'PHONE') {
				this.handleBlur({
					index,
					customerIndex,
					value: inputValue,
					edited: true,
				});
			}
			const { phoneNumber, countryDialCode } = inputValue;
			if (phoneNumber && countryDialCode) {
				const newUserField = userFields.setIn(
					[0, 1, 'countryDialCode'],
					countryDialCode,
				);
				onUserDetailsChange(newUserField);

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
		if (name === 'NAME') {
			return (
				<ContainerItem
					style={{ width: `calc(50% - 12px)` }}
					tailwind={`mt-4 pb-2.5`}
					key={index}
				>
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
							size='full'
							tailwind={showErrorMessage ? 'border-rhapsody' : ''}
							handleBlur={blurHandler}
							defaultValue={value}
							id={'full-name'}
						/>
					</FormElement>
				</ContainerItem>
			);
		} else if (name === 'PHONE') {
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
				<ContainerItem
					style={{ width: `calc(50% - 12px)` }}
					tailwind={`mt-4 pb-2.5`}
					key={index}
				>
					<FormElement
						size='full'
						title={displayNameLabel}
						subtitle={subText}
						error={showErrorMessage}
					>
						<PhoneInput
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
			const values = field.get('tourUserCustomFieldEnumValues');
			let selectedIndex = null;

			const formattedValues = values
				.map(valueObject => {
					const rawValue = valueObject.toJS();
					rawValue.label = rawValue.value;
					return rawValue;
				})
				.toJS();

			for (let i = 0; i < formattedValues.length; i++) {
				if (formattedValues[i].value === value) {
					selectedIndex = i;
					break;
				}
			}

			const dropDownChangeHandler = optionObject => {
				const selectedValue = optionObject.value;
				this.handleBlur({
					index,
					customerIndex,
					value: selectedValue,
				});
			};

			return (
				<ContainerItem
					style={{ width: `calc(50% - 12px)` }}
					tailwind={`mt-4 pb-2.5`}
					key={index}
				>
					<FormElement
						size='full'
						title={displayNameLabel}
						subtitle={subText}
						id={customID}
						error={showErrorMessage}
					>
						<DropDown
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
		} else if (name === 'EMAIL') {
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
		const isGiftMessageField =
			name === 'CUSTOM' && displayName === 'Gift Message';
		const giftCardSameEmailError = strings.PMPCMN_BUY_CREDITS_SAME_EMAIL;
		if (isGiftCreditProduct && index === 5) {
			return (
				<ContainerItem
					style={{ width: `calc(50% - 12px)` }}
					tailwind={`pb-2.5 flex-col ${
						isGiftMessageField ? 'mr-4' : ''
					}`}
					key={index}
				>
					<ContainerItem
						tailwind={`mt-4 pb-2.5 w-full ${
							isGiftMessageField ? 'mr-4' : ''
						}`}
						key={index}
					>
						<FormElement
							size='full'
							title={displayNameLabel}
							subtitle={subText}
							error={showErrorMessage}
						>
							<Input
								placeholder={
									strings.GIFT_CREDIT_SECTION.USER_DETAILS
										.GIFT_MESSAGE
								}
								height={isGiftMessageField ? 10 : null}
								size='full'
								tailwind={
									showErrorMessage ? 'border-rhapsody' : ''
								}
								handleBlur={blurHandler}
								id={customID}
							/>
						</FormElement>
					</ContainerItem>
					<Text
						size='3'
						family='heading'
						weight='bold'
						tailwind={'mt-6 leading-none'}
					>
						<LSpan style={{ lineHeight: 1 }}>
							{strings.PMPCMN_ENTER_DETAILS}
						</LSpan>
					</Text>
				</ContainerItem>
			);
		}

		return (
			<ContainerItem
				style={{ width: `calc(50% - 12px)` }}
				tailwind={`mt-4 pb-2.5 ${isGiftMessageField ? 'mr-4' : ''}`}
				key={index}
			>
				<FormElement
					size='full'
					title={displayNameLabel}
					subtitle={subText}
					error={
						showErrorMessage ||
						(this.state.showSameEmailValueError &&
							displayName === GIFT_CARD_USER_FIELDS.EMAIL &&
							giftCardSameEmailError)
					}
				>
					<Input
						height={isGiftMessageField ? 100 : null}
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
				<ContainerItem
					style={{ width: `calc(50% - 12px)` }}
					tailwind={`mt-4 pb-2.5`}
					key={index}
				>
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

				<ContainerItem
					style={{ width: `calc(50% - 12px)` }}
					tailwind={`mt-4 pb-2.5`}
					key={`verify`}
				>
					<FormElement
						size='full'
						title={strings.PMPCMN_CONFIRM_EMAIL}
						subtitle={''}
						error={this.verifyEmailError}
					>
						<Input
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
		const {
			booking: { userFields },
			isGiftCreditProduct,
		} = this.props;
		const onlyCustomer = userFields.size > 1;
		const giftCardUserDetails = isGiftCreditProduct
			? getGiftCreditsUserField(userFields)
			: userFields;
		const giftCardUserDetailsIndex = isGiftCreditProduct
			? getGiftCreditsUserFieldIndexes(userFields)
			: null;
		const primaryCustomerFormData = giftCardUserDetails
			.get(0)
			.map((field, index) =>
				this.getFieldHTML(
					field,
					isGiftCreditProduct
						? giftCardUserDetailsIndex[index]
						: index,
					0,
				),
			);
		return (
			<>
				{onlyCustomer ? (
					<ContainerItem tailwind='w-full h-2 mt-4'>
						<TextBlock
							size='2'
							weight='bold'
							color='davy-grey'
						>{`Guest 1`}</TextBlock>
					</ContainerItem>
				) : null}
				<ContainerItem>
					<Container tailwind='flex-wrap' justify='between'>
						{primaryCustomerFormData}
					</Container>
				</ContainerItem>
			</>
		);
	};

	getRemainingCustomerFieldsForm = () => {
		const {
			booking: { userFields },
		} = this.props;
		const allCustomerForm = userFields
			.slice(1)
			.map((customer, customerIndex) => (
				<Container
					key={customerIndex}
					direction='col'
					tailwind='w-full pt-4'
				>
					<ContainerItem tailwind='w-full h-2'>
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

		if (userFields.size > 1 && userFields.get(1).size > 0) {
			return allCustomerForm;
		}
		return null;
	};

	render() {
		const {
			booking: { userFields },
		} = this.props;
		const primaryCustomerFieldsForm = this.getPrimaryCustomerFieldsForm();
		const remainingCustomerFieldsForm = this.getRemainingCustomerFieldsForm();
		if (!userFields) {
			return <div>No user fields present!</div>;
		}

		return (
			<div>
				<form>
					<div className='user-details-wrapper'>
						{primaryCustomerFieldsForm}
					</div>
					<div className='user-details-wrapper'>
						{remainingCustomerFieldsForm}
					</div>
				</form>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const { id } = ownProps.router.query;
	const product = getProduct(state, id);
	const pricing = getPricing(state, id);
	const booking = state.getIn(['bookings', String(id)]);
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

const mapDispatchToProps = (dispatch, ownProps) => ({
	onUserDetailsChange(userDetails) {
		dispatch(setUserDetails(ownProps.router.query.id, userDetails));
	},
});

const CustomFieldsContainer = withRouter(
	withCookies(connect(mapStateToProps, mapDispatchToProps)(CustomFields)),
);

export default CustomFieldsContainer;
