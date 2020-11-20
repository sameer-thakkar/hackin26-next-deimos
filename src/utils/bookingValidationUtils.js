import Raven from 'raven-js';
import { strings } from 'Constants/strings';

import { parsePhoneNumberFromString } from 'libphonenumber-js/mobile';

import {
	FIELD_NAME,
	INVALID_PHONE_NUMBER_ERROR,
	MAX_LENGTH_FOR_PHONE_NUMBER,
	PAYMENT_METHOD,
} from 'Constants/constants';

import {
	getGifteeEmailFromUserFields,
	getUserEmailFromUserFields,
} from './bookingUtils';

import {
	checkEmail,
	checkFullName,
	getFieldId,
	getTotalPassengersFromBooking,
	getUserFieldErrorMessage,
	UNKNOWN_ERROR,
	validateCardDetailsInBookingData,
	validatePromoCodeInBookingData,
} from './validationUtils';

import { isEmptyString } from './gen';
import customFields from 'Components/mobile/customFields';

const isNumberExcludedFromValidation = (phoneNumber, startsWith, minDigits) => {
	Raven.captureMessage(INVALID_PHONE_NUMBER_ERROR, {
		extra: {
			countryCode: startsWith,
			phoneNumber,
			Reason: 'Specific Country Issue',
		},
	});
	return !!(
		phoneNumber.startsWith(startsWith) &&
		phoneNumber.length >= minDigits &&
		phoneNumber.length <= MAX_LENGTH_FOR_PHONE_NUMBER
	);
};

export const checkPhoneNumberValidity = field => {
	const { value, countryDialCode, phoneNumber } = field;
	if (phoneNumber && !value && !countryDialCode) {
		return true;
	}

	if (value === countryDialCode || !countryDialCode || !value) {
		Raven.captureMessage(INVALID_PHONE_NUMBER_ERROR, {
			extra: {
				countryCode: countryDialCode,
				phoneNumber: value,
				Reason: 'Incomplete Number',
			},
		});
		return false;
	}
	if (value.length >= 18 || value.length <= countryDialCode.length) {
		Raven.captureMessage(INVALID_PHONE_NUMBER_ERROR, {
			extra: {
				countryCode: countryDialCode,
				phoneNumber: value,
				Reason: 'Out of Range, Incomplete Number',
			},
		});
		return false;
	}
	const unformattedValue = value.replace(/\D+/g, '');

	// Indian Exception for number starting with 6
	if (isNumberExcludedFromValidation(unformattedValue, '916', 10)) {
		return true;
	}

	// Argentina Exception
	if (isNumberExcludedFromValidation(unformattedValue, '54', 10)) {
		return true;
	}

	if (value && parsePhoneNumberFromString(String(value))) {
		if (!parsePhoneNumberFromString(String(value)).isValid()) {
			Raven.captureMessage(INVALID_PHONE_NUMBER_ERROR, {
				extra: {
					countryCode: countryDialCode,
					phoneNumber: value,
					Reason: 'libphonenumber Library Validation',
				},
			});
		}
		return parsePhoneNumberFromString(String(value)).isValid();
	}
	return true;
};

/**
 * @param name the user field or just the name of the user field as an object
 * @returns {function} the validation function for that user field
 */
export const getUserFieldValidationFunc = ({ name }) => {
	switch (name) {
		case FIELD_NAME.NAME:
			return checkFullName;
		case FIELD_NAME.EMAIL:
			return checkEmail;
		case FIELD_NAME.PHONE:
			return checkPhoneNumberValidity;
		case FIELD_NAME.WEIGHT:
			return isEmptyString;
		default:
			return isEmptyString;
	}
};

export const validateUserFieldsInBookingData = booking => {
	const { userFields } = booking;
	const errorsArray = [];
	const email = getUserEmailFromUserFields({ userFields });
	const giftRecipientEmail = getGifteeEmailFromUserFields({
		userFields,
	});
	userFields.forEach(user => {
		user.forEach(field => {
			const {
				value: fieldValue,
				name: fieldName,
				countryDialCode,
				unFormattedValue,
				required,
			} = field;
			const fieldId = getFieldId(field);
			const validationFunc = getUserFieldValidationFunc(field);
			const errorMsg = getUserFieldErrorMessage(field);
			const error = (
				fieldValue && fieldName === 'PHONE'
					? checkPhoneNumberValidity({
							value: unFormattedValue,
							countryDialCode,
							phoneNumber: fieldValue,
					  })
					: validationFunc(fieldValue)
			)
				? ''
				: errorMsg;
			if (email === giftRecipientEmail) {
				errorsArray.push({
					isValid: false,
					error: strings.PMPCMN_BUY_CREDITS_SAME_EMAIL,
					fieldId: getFieldId({ name: FIELD_NAME.EMAIL }),
				});
			}
			if (error && required) {
				const isValid = !error;
				errorsArray.push({ isValid, error, fieldId });
			}
		});
	});
	if (errorsArray.length) {
		// for now send first error
		return errorsArray[0];
	}
	return {
		isValid: true,
		fieldId: '',
		error: '',
	};
};

const validateBookingDataOnSelectPage = booking => {
	const bookingError = () => (booking ? '' : UNKNOWN_ERROR);
	const bookingIdError = () => (booking.get('id') ? '' : UNKNOWN_ERROR);
	const tourIdError = () =>
		booking.get('selectedTourId') ? '' : 'Please select a valid variant';
	const dateError = () =>
		booking.get('selectedDate') ? '' : 'Please select a valid date';
	const timeError = () =>
		booking.get('selectedTime') ? '' : 'Please select a valid time';
	const error =
		bookingError() ||
		bookingIdError() ||
		tourIdError() ||
		dateError() ||
		timeError();
	const isValid = !error;
	return { isValid, error };
};

const validateBookingDataOnCheckoutPage = ({
	booking,
	paymentCard,
	finalPrice,
	paymentMethod,
	maxNumber,
	paymentMethodsInfo,
	customPaymentFieldValues,
}) => {
	const bookingError = () => (booking ? '' : UNKNOWN_ERROR);
	const numberOfTixError = () =>
		getTotalPassengersFromBooking(booking) > 0
			? ''
			: 'Please select at least one ticket to continue.';

	const maxNumberOfBookingError = () =>
		getTotalPassengersFromBooking(booking) > maxNumber
			? strings.formatString(strings.CPUD_ERROR_MAX_PAX, maxNumber)
			: '';
	const userFieldsError = () => {
		const userFieldsValidity = validateUserFieldsInBookingData(booking);
		return userFieldsValidity.isValid ? '' : userFieldsValidity.error;
	};
	const promoCodeError = () => {
		const promoCodeValidity = validatePromoCodeInBookingData(booking);
		return promoCodeValidity.isValid ? '' : promoCodeValidity.error;
	};
	const paymentDetailsError = () => {
		if (finalPrice === 0 || paymentMethod !== PAYMENT_METHOD.CARD)
			return '';
		const cardValidity = validateCardDetailsInBookingData(paymentCard);
		return cardValidity.isValid ? '' : cardValidity.error;
	};
	const customPaymentFieldError = () => {
		const customFields = paymentMethodsInfo.find(
			({ paymentMethod: method }) => method === paymentMethod,
		)?.customFields;
		return customFields?.length > 0 &&
			customFields.some(
				({ id }) =>
					!customPaymentFieldValues?.get(paymentMethod)?.get(id),
			)
			? strings.PLEASE_SELECT
			: '';
	};

	const error =
		bookingError() ||
		numberOfTixError() ||
		maxNumberOfBookingError() ||
		userFieldsError() ||
		promoCodeError() ||
		paymentDetailsError() ||
		customPaymentFieldError();

	const isValid = !error;
	return { isValid, error };
};

export const validateBookingData = ({
	booking,
	paymentCard,
	finalPrice,
	paymentMethod,
	maxNumber,
	paymentMethodsInfo,
	customPaymentFieldValues,
}) => {
	const selectPageError = () => {
		const selectPageValidity = validateBookingDataOnSelectPage(booking);
		return selectPageValidity.isValid ? '' : selectPageValidity.error;
	};
	const checkoutPageError = () => {
		const checkoutPageValidity = validateBookingDataOnCheckoutPage({
			booking,
			paymentCard,
			finalPrice,
			paymentMethod,
			maxNumber,
			paymentMethodsInfo,
			customPaymentFieldValues,
		});
		return checkoutPageValidity.isValid ? '' : checkoutPageValidity.error;
	};
	const error = selectPageError() || checkoutPageError();
	const isValid = !error;
	return { isValid, error };
};
