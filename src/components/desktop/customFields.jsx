import React from 'react';
import { withCookies } from 'react-cookie';
import CustomFieldsBase from '../common/customFields';
import { strings } from 'Constants/strings';
import {
	Container,
	ContainerItem,
	FormElement,
	Input,
	PhoneInput,
	TextBlock,
	DropDown,
} from '@headout/aer';
import chevronDown from '../../../static/svg/desktop/chevronDown';
import BookingUtils from 'Utils/bookingUtils';
import {
	BOOKING_FLOW_TYPE,
	PREFERRED_COUNTRIES_CODES,
	PROFILE_TYPE,
	VARIANT_FLOW_TYPE,
} from 'Constants/constants';
import Analytics from 'Utils/analytics';
import { checkEmail } from 'Utils/validationUtils';
import * as BookingFlowUtils from 'Utils/bookingFlowUtils';
import SeatmapUtils from 'Utils/seatmapUtils';
import { hasSeatingChart } from 'Utils/bookingFlowUtils';
import StateUtils from 'Utils/stateUtils';
import { setUserDetails } from 'Actions/booking';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';

class CustomFields extends CustomFieldsBase {
	state = {
		email: { value: null },
		verifyEmail: { value: null },
	};

	componentDidMount() {
		const { user } = this.props;
		if (user) {
			this.autofillFields(this.props);
		}
	}

	componentDidUpdate(prevProps) {
		const {
			user,
			booking: { userFields },
		} = this.props;
		const {
			booking: { userFields: prevUserFields },
		} = prevProps;
		const email = BookingUtils.getUserEmailFromUserFields({ userFields });
		const prevEmail = BookingUtils.getUserEmailFromUserFields({
			userFields: prevUserFields,
		});
		if (user) {
			this.autofillFields(this.props);
		} else if (email && email !== prevEmail) {
			Analytics.identifyGuestUser({ email });
		}
		if (userFields !== prevUserFields) {
			Analytics.identifyGuestUser({ userFields });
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
			if (nameInStore === '') {
				userFieldsName = userFields.setIn(
					[0, nameIndex, 'value'],
					nextProps.user.name,
				);
				onUserDetailsChange(userFieldsName);
			}
			if (emailInStore === '') {
				userFieldsEmail = userFields.setIn(
					[0, emailIndex, 'value'],
					nextProps.user.email,
				);
				onUserDetailsChange(userFieldsEmail);
			}
		}
	};

	identifyUser = email => Analytics.identifyUser({ email });

	handleBlur = ({ index, customerIndex, value, countryCode }) => {
		const { booking, onUserDetailsChange, user } = this.props;
		const { userFields } = booking;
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
		if (userFields.get(0).size === index + 1) {
			this.sendCheckoutAnalyticEvents();
		}
		onUserDetailsChange(newUserFields);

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

	sendCheckoutAnalyticEvents = () => {
		const { profileType, isSeatMap, booking, pricing } = this.props;
		const {
			id,
			selectedDate,
			selectedTime,
			selectedTourId,
			selectionMap,
			groupSize,
			seatMapInfo,
		} = booking;
		const { inventoryStructure } = pricing;
		const isMultiVariant = !BookingFlowUtils.isSingleVariantProduct(
			inventoryStructure,
		);
		const variantFlowType = isMultiVariant
			? VARIANT_FLOW_TYPE.MULTI_VARIANT_FLOW
			: VARIANT_FLOW_TYPE.SINGLE_VARIANT_FLOW;
		if (isSeatMap) {
			const structuredSeatsSelected = SeatmapUtils.getStructuredSelectedSeats(
				seatMapInfo,
			);
			const groupedSeatsSelected = SeatmapUtils.getGroupedSelectedSeats(
				structuredSeatsSelected,
			);
			// Analytics Desktop Events # Checkout Step Customer Details Completed: SeatMap Flow
			Analytics.trackEvent({
				eventName: 'Checkout Step Completed',
				step: 'Customer Details',
				tourGroupID: id,
				date: selectedDate,
				time: selectedTime,
				variantId: null,
				paxSelected: groupedSeatsSelected,
				flowType: BOOKING_FLOW_TYPE.SEATMAP,
			});
		} else {
			// Analytics Desktop Events # Checkout Step 2 Completed: SVG and Variant Flow / Mobile - SVG
			Analytics.trackEvent({
				eventName: 'Checkout Step Completed',
				step: 'Customer Details',
				tourGroupID: id,
				date: selectedDate,
				time: selectedTime,
				variantId: selectedTourId,
				paxSelected:
					profileType === PROFILE_TYPE.PER_PERSON
						? selectionMap.toJS()
						: {
								groupSize,
						  },
				flowType: hasSeatingChart(pricing)
					? BOOKING_FLOW_TYPE.SVG
					: variantFlowType,
			});
		}
	};

	getFieldHTML = (field, index, customerIndex) => {
		const { forceValidate } = this.props;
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

		const customID = `${displayNameLabel
			.replace(/ /g, '-')
			.toLowerCase()}-${customerIndex}`;

		const subText =
			customerIndex === 0
				? BookingUtils.getUserFieldSubText({ name })
				: '';
		const validateFunction = this.getValidateFunction({ name });
		const uniquieIdForLabel = `${fieldID}_${customerIndex}`;

		if (name === 'EMAIL') {
			displayNameLabel = strings.CPCF_EMAIL.displayname;
		} else if (name === 'PHONE') {
			displayNameLabel = strings.CPCF_PHONE.displayname;
		}

		const checkErrorMessage = inputValue => {
			if (name !== 'PHONE' && name !== 'CUSTOM') {
				return ((edited && inputValue.length > 0) || forceValidate) &&
					required &&
					!validateFunction(inputValue)
					? errorMessage
					: null;
			} else if (name === 'PHONE') {
				const {
					booking: { userFields },
				} = this.props;
				const { value, countryDialCode, unFormattedValue } = userFields //eslint-disable-line
					.get('0')
					.get('1'); //eslint-disable-line
				const isValid = validateFunction({
					value: unFormattedValue,
					countryDialCode,
					phoneNumber: value,
				});
				const error =
					((value && value.length > 3) || forceValidate) && !isValid
						? strings.PMPCMN_PHONE_NO_ERROR
						: null;
				return error;
			}
			return inputValue.length < 1 && required && forceValidate
				? `${displayName} is missing`
				: null;
		};

		const blurHandler = inputValue => {
			const {
				booking: { userFields },
				onUserDetailsChange,
			} = this.props;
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
			const { userGeoLocation, currentCountryCode } = this.props;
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
							iconSrc={chevronDown}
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
				uniquieIdForLabel,
				blurHandler,
				validateFunction,
				value,
			});
		}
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
					<Input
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
			uniquieIdForLabel,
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
						error={this.emailErrorMessage}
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
							id={`verify-${uniquieIdForLabel}`}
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
		} = this.props;
		const onlyCustomer = userFields.size > 1;
		const primaryCustomerFormData = userFields
			.get(0)
			.map((field, index) => this.getFieldHTML(field, index, 0));
		return (
			<React.Fragment>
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
			</React.Fragment>
		);
	};

	getRemainingCustomerFieldsForm = () => {
		const {
			booking: { userFields },
		} = this.props;
		const allCustomerForm = userFields
			.slice(1)
			.map((customer, customerIndex) => (
				<Container direction='col' tailwind='w-full pt-4'>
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
		const primaryCustomerFieldsForm = this.getPrimaryCustomerFieldsForm();
		const remainingCustomerFieldsForm = this.getRemainingCustomerFieldsForm();

		const {
			booking: { userFields },
		} = this.props;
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
	const id = ownProps.params.id;
	const product = StateUtils.getProduct(state, id);
	const pricing = StateUtils.getPricing(state, id);
	const booking = state.getIn(['bookings', String(id)]);
	const user = StateUtils.getUser(state);
	const userGeoLocation = StateUtils.getUserGeoLocation(state);
	const currentCountryCode = StateUtils.getCurrentCountryCode(state);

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
		dispatch(setUserDetails(ownProps.params.id, userDetails));
	},
});

const CustomFieldsContainer = withRouter(
	withCookies(
		connect(
			mapStateToProps,
			mapDispatchToProps,
		)(CustomFields),
	),
);

export default CustomFieldsContainer;
