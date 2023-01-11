import moment from 'moment';
import {
	FIELD_DESCRIPTION,
	FIELD_LEVEL,
	FIELD_NAME,
	FLEXIBLE_START_TIME,
	PAYMENT_FIELD_NAME,
	ZENDESK_VALIDITY_STRING,
} from 'Constants/constants';
import { INPUT_FIELD_IDS } from 'Constants/inputFields';
import { isEmptyString } from './gen';
import { strings } from 'Constants/strings';

export const UNKNOWN_ERROR =
	'Oops. Some error occurred. Try reloading the page';

export const checkCardDetail = (
	number,
	minLength,
	maxLength,
	minValue,
	maxValue,
) => {
	let isValid = true;
	const regex = /^\d+$/;
	isValid = isValid && regex.test(number);
	isValid = isValid && number.length >= minLength;
	isValid = isValid && number.length <= maxLength;
	if (minValue !== null) {
		isValid = isValid && Number(number) >= minValue;
	}
	if (maxValue !== null) {
		isValid = isValid && Number(number) <= maxValue;
	}
	return isValid;
};

export const getCustomerCount = ({ selectionMap, groupSize }) =>
	selectionMap && Object.keys(selectionMap).length !== 0
		? Object.values(selectionMap).reduce(
				(total: number, people: number) => people + total,
		  )
		: groupSize;

export const getTotalPassengersFromBooking = booking => {
	const { selectionMap, groupSize } = booking;
	return getCustomerCount({ selectionMap, groupSize });
};

export const checkFullName = fullName => {
	const parts = fullName && fullName.trim().split(' ');
	const hasAtLeastTwoParts = parts && parts.length >= 2;
	let hasAtLeastOneNonInitial = false;
	for (const part of parts) {
		if (part.length > 1) {
			hasAtLeastOneNonInitial = true;
			break;
		}
	}

	return hasAtLeastTwoParts && hasAtLeastOneNonInitial;
};

export const checkEmail = (email: string) => {
	const structureRegex =
		/^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
	const zendeskValidityRegex = new RegExp(ZENDESK_VALIDITY_STRING);
	const isValidEmail =
		email &&
		zendeskValidityRegex.test(email) &&
		structureRegex.test(email) &&
		!email.endsWith('.con');
	return isValidEmail;
};

export const getZendeskInvalidCharacters = (email: string) => {
	const zendeskValidityRegex = new RegExp(ZENDESK_VALIDITY_STRING);
	const invalidCharacters = email
		.split('')
		.filter(char => !zendeskValidityRegex.test(char));
	// Removing duplicates and converting them to a string by separating them by `, `
	return invalidCharacters
		.filter((item, index) => invalidCharacters.indexOf(item) === index)
		.join(', ');
};

export const checkPhone = phone => {
	const regex = /^[-+ \d]+$/;
	return phone && regex.test(phone);
};

export const checkAmount = amount => {
	const regex = /^[\d]+$/;
	return regex.test(amount) && Number(amount) > 0;
};

export const checkAlphaNumeric = value => {
	let trimmedValue;
	if (value) {
		trimmedValue = value.trim();
		const regex = /^[0-9a-zA-Z\s]+$/;
		return regex.test(trimmedValue);
	}
	return false;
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
			return checkPhone;
		case FIELD_NAME.WEIGHT:
			return isEmptyString;
		default:
			return isEmptyString;
	}
};

export const validatePaymentField = (name, value) => {
	switch (name) {
		case PAYMENT_FIELD_NAME.CARD_HOLDER_NAME:
			return isEmptyString(value);
		case PAYMENT_FIELD_NAME.CARD_NUMBER:
			return checkCardDetail(value, 1, 19, null, null);
		case PAYMENT_FIELD_NAME.MONTH:
			return checkCardDetail(value, 1, 2, 1, 12);
		case PAYMENT_FIELD_NAME.YEAR:
			return checkCardDetail(value, 2, 2, 16, 99);
		case PAYMENT_FIELD_NAME.CVV:
			return checkCardDetail(value, 3, 4, null, null);
		default:
			return isEmptyString(value);
	}
};

export const getUserFieldErrorMessage = field => {
	const { name } = field;
	switch (name) {
		case FIELD_NAME.NAME:
			return strings.CPUD_ERROR_NAME;
		case FIELD_NAME.EMAIL:
			return strings.CPUD_ERROR_EMAIL;
		case FIELD_NAME.PHONE:
			return strings.CPUD_ERROR_PHONE;
		case FIELD_NAME.WEIGHT:
			return strings.CPUD_ERROR_WEIGHT;
		default:
			return strings.CPUD_ERROR_VALUE;
	}
};

export const getUserFieldDescription = ({ name }) => {
	switch (name) {
		case FIELD_NAME.PHONE:
			return FIELD_DESCRIPTION.PHONE;
		default:
			return '';
	}
};

export const getUserFieldType = ({ name }) => {
	switch (name) {
		case FIELD_NAME.EMAIL:
			return 'email';
		case FIELD_NAME.PHONE:
			return 'tel';
		case FIELD_NAME.WEIGHT:
			return 'number';
		default:
			return 'text';
	}
};

export const getFieldId = ({ name }) => {
	switch (name) {
		case FIELD_NAME.EMAIL:
			return INPUT_FIELD_IDS.USER_FIELD_EMAIL;
		case FIELD_NAME.PHONE:
			return INPUT_FIELD_IDS.USER_FIELD_PHONE;
		case PAYMENT_FIELD_NAME.CARD_HOLDER_NAME:
			return INPUT_FIELD_IDS.PAYMENT_FIELD_CARD_NAME;
		case PAYMENT_FIELD_NAME.CARD_NUMBER:
			return INPUT_FIELD_IDS.PAYMENT_FIELD_CARD_NUMBER;
		case PAYMENT_FIELD_NAME.MONTH:
			return INPUT_FIELD_IDS.PAYMENT_FIELD_EXP_MONTH;
		case PAYMENT_FIELD_NAME.YEAR:
			return INPUT_FIELD_IDS.PAYMENT_FIELD_EXP_YEAR;
		case PAYMENT_FIELD_NAME.CVV:
			return INPUT_FIELD_IDS.PAYMENT_FIELD_CVV;
		default:
			return '';
	}
};

export const getUserFieldAutocompleteText = ({ name }) => {
	switch (name) {
		case FIELD_NAME.NAME:
			return 'name';
		case FIELD_NAME.EMAIL:
			return 'email';
		case FIELD_NAME.PHONE:
			return 'tel';
		default:
			return '';
	}
};

export const getPaymentFieldErrorMessage = name => {
	switch (name) {
		case PAYMENT_FIELD_NAME.CARD_HOLDER_NAME:
			return strings.CPUD_CARD_ERROR_NAME;
		case PAYMENT_FIELD_NAME.CARD_NUMBER:
			return strings.CPUD_CARD_ERROR_NUMBER;
		case PAYMENT_FIELD_NAME.MONTH:
			return strings.CPUD_CARD_ERROR_MONTH;
		case PAYMENT_FIELD_NAME.YEAR:
			return strings.CPUD_CARD_ERROR_YEAR;
		case PAYMENT_FIELD_NAME.CVV:
			return strings.CPUD_CARD_ERROR_CVV;
		default:
			return '';
	}
};

export const validatePromoCodeInBookingData = _booking => ({
	isValid: true,
	error: '',
});

export const validateCardDetailsInBookingData = cardDetails => {
	const { cardHolderName, cardNumber, month, year, cvv } = cardDetails;
	const numberError = () =>
		checkCardDetail(cardNumber, 1, 19, null, null)
			? ''
			: strings.CPUD_CARD_ERROR_NUMBER;
	const monthError = () =>
		checkCardDetail(month, 1, 2, 1, 12)
			? ''
			: strings.CPUD_CARD_ERROR_MONTH;
	const yearError = () =>
		checkCardDetail(year, 2, 2, 17, 99) ? '' : strings.CPUD_CARD_ERROR_YEAR;
	const cvvError = () =>
		checkCardDetail(cvv, 3, 4, null, null)
			? ''
			: strings.CPUD_CARD_ERROR_CVV;
	const nameError = () =>
		cardHolderName && cardHolderName.length > 0
			? ''
			: strings.CPUD_CARD_ERROR_NAME;
	const error =
		numberError() ||
		monthError() ||
		yearError() ||
		cvvError() ||
		nameError();
	const isValid = !error;
	return { isValid, error };
};

export const validateDate = dateString => {
	const dateMoment = moment(dateString, 'YYYY-MM-DD');
	const yesterdayMoment = moment().subtract(1, 'days').startOf('day');
	return (
		dateMoment.isValid() && dateMoment.isSameOrAfter(yesterdayMoment, 'd')
	);
};

export const validateTime = timeString =>
	moment(timeString, 'HH:mm:ss').isValid() ||
	moment(timeString, 'HH:mm').isValid();

export const isValidAmount = amount => {
	const regex = /^\d*(\.\d{0,2})?$/;
	return regex.test(amount);
};

export const parseValidatedAmount = (validatedAmount, scale) => {
	if (validatedAmount) {
		return scale === 2
			? parseFloat(validatedAmount).toFixed(2)
			: Math.floor(validatedAmount).toString();
	}
	return '';
};

export const isParsedAmountValid = (parsedAmount, scale) => {
	const regex = scale === 2 ? /^[0-9]\d*((\.\d{0,2})?)$/ : /^[1-9][0-9]*$/;
	return parsedAmount && regex.test(parsedAmount);
};

export const getInvalidCustomFields = userFields =>
	userFields.map(
		(userField, guestIndex) =>
			userField.filter(
				field =>
					(field?.name === FIELD_NAME.CUSTOM ||
						(field?.level === FIELD_LEVEL.ALL_CUSTOMER &&
							guestIndex > 0)) &&
					field?.required &&
					field?.value?.length === 0,
			)?.length > 0,
	);

export const validateTourPaxSelections = (tourSelectionMap, tourGroupSize) => {
	const initPaxCount = tourGroupSize ? tourGroupSize : 0;
	const totalPax = Object.values(tourSelectionMap || {}).reduce(
		(acc: number, val: number) => acc + val,
		initPaxCount,
	);

	return totalPax > 0;
};

export const validateAllSelections = ({ booking, pricing }) => {
	const { comboSelections, selectedDate, selectedTime, selectedTourId } =
		booking;
	const { inventoryMapByTourDate } = pricing;
	const isCombo = Object.keys(comboSelections || {}).length;

	if (isCombo) {
		return Object.entries(comboSelections || {}).every(
			([tourId, selections]: any) => {
				const { selectedTourDate, selectedTourTime } = selections;
				const inventoryTimeSlots =
					inventoryMapByTourDate?.[tourId]?.[selectedTourDate] ?? [];
				const isDateValid = inventoryTimeSlots?.length > 0;
				const isTimeValid =
					selectedTourTime === FLEXIBLE_START_TIME ||
					inventoryTimeSlots.find(
						slot => slot.startTime === selectedTourTime,
					);
				return isDateValid && isTimeValid;
			},
		);
	} else {
		const inventoryTimeSlots =
			inventoryMapByTourDate?.[selectedTourId]?.[selectedDate];
		const isDateValid = inventoryTimeSlots?.length > 0;
		const isTimeValid =
			selectedTime === FLEXIBLE_START_TIME ||
			inventoryTimeSlots?.find(slot => slot.startTime === selectedTime);

		return isDateValid && isTimeValid;
	}
};
