import { parsePhoneNumberFromString } from 'libphonenumber-js';

import { getCommonTourUserFields } from 'Utils/bookingUtils';
import { isCardBinAllowed } from 'Utils/cardUtils';
import { checkIsCorrectNumType, isEmptyString } from 'Utils/gen';
import {
	checkEmail,
	checkFullName,
	formatErrorMessage,
	formatMaxPaxErrorMessage,
	getCustomerCount,
	getFieldId,
	getTotalPassengersFromBooking,
	getUserFieldErrorMessage,
	UNKNOWN_ERROR,
	validateCardDetailsInBookingData,
	validatePromoCodeInBookingData,
	validateRequiredCvvForSavedCard,
	validateUniqueFullName,
} from 'Utils/validationUtils';
import { intlAdapter } from 'I18n/intlAdapter';
import type { TIntlAdapter } from 'I18n/types';

import {
	CARD_DISCOUNT_CODE_BINS_MAPPING,
	COMMON_FIELD_NAME,
	FIELD_NAME,
	MAX_LENGTH_FOR_PHONE_NUMBER,
	PAYMENT_METHOD,
} from 'Constants/constants';

import { validatePaxSelections } from './pricingUtils';
import { getPromoCode } from './promoUtils';

const isNumberExcludedFromValidation = (
	phoneNumber: any,
	startsWith: any,
	minDigits: any,
) => {
	return !!(
		phoneNumber.startsWith(startsWith) &&
		phoneNumber.length >= minDigits &&
		phoneNumber.length <= MAX_LENGTH_FOR_PHONE_NUMBER
	);
};

const checkPhoneNumberValidity = (field: any) => {
	const { value, countryDialCode, phoneNumber } = field ?? {};
	if (phoneNumber && !value && !countryDialCode) {
		return true;
	}

	if (value === countryDialCode || !countryDialCode || !value) {
		return false;
	}

	if (value.length > 18 || value.length <= countryDialCode.length) {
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

	return value && parsePhoneNumberFromString(String(value))?.isValid();
};

const checkNameFieldValidity = ({
	userFields,
	currentIndex,
	currentValue,
	intl,
}: {
	userFields: any;
	currentIndex: number;
	currentValue: string;
	intl: any;
}) => {
	const hasFullName = checkFullName(currentValue);

	if (!hasFullName) {
		return false;
	}

	return !validateUniqueFullName({
		userFields,
		currentSelectionIndex: currentIndex,
		intl,
	});
};

const checkBookingEmail = (value?: string) => {
	if (value) return checkEmail(value, true);
};

/**
 * @param name the user field or just the name of the user field as an object
 * @returns {function} the validation function for that user field
 */
export const getUserFieldValidationFunc = ({ name, dataType, value }: any) => {
	switch (name) {
		case FIELD_NAME.NAME:
			return checkFullName;
		case FIELD_NAME.EMAIL:
			return checkBookingEmail;
		case FIELD_NAME.PHONE:
			return checkPhoneNumberValidity;
		case FIELD_NAME.WEIGHT:
			if (value && (dataType === 'INT' || dataType === 'FLOAT'))
				return (fieldValue: any) =>
					checkIsCorrectNumType(fieldValue, dataType);
			return isEmptyString;
		default:
			if (value && (dataType === 'INT' || dataType === 'FLOAT'))
				return (fieldValue: any) =>
					checkIsCorrectNumType(fieldValue, dataType);
			return isEmptyString;
	}
};

const getCombosUserFields = (booking: any) => {
	const { comboSelections } = booking;
	let userFields: any = [];

	Object.values(comboSelections).forEach(
		(tourSelectionData: any, tourIndex: number) => {
			const { tourUserFields: tourUserFieldsArray } = tourSelectionData;
			/* `tourUserFields` variable is an array of arrays, 
			each index contains the user fields for one pax type. */
			tourUserFieldsArray.forEach((tourUserFields: any) => {
				const tourCustomUserFields = tourUserFields.filter(
					(field: any) =>
						field.name !== COMMON_FIELD_NAME.NAME &&
						field.name !== COMMON_FIELD_NAME.EMAIL &&
						field.name !== COMMON_FIELD_NAME.PHONE,
				);
				const userFieldsForCurrentIndex = userFields?.[tourIndex] || [];

				/* The first tour's common user fields (i.e. name, email and phone) are common
			 	to all tours, so we only need to add them once. */
				if (tourIndex === 0) {
					userFields[tourIndex] = [
						...userFieldsForCurrentIndex,
						...tourUserFields,
					];
				} else {
					userFields[tourIndex] = [
						...userFieldsForCurrentIndex,
						...tourCustomUserFields,
					];
				}
			});
		},
	);

	return userFields;
};

const validateUserField = ({
	field,
	currentIndex,
	userFields,
	errorsArray,
	intl,
}: {
	field: Record<string, any>;
	currentIndex: number;
	userFields: any;
	errorsArray: {
		isValid: boolean;
		error: string;
		fieldId: string;
		userFieldsSize: number | null;
	}[];
	intl: any;
}) => {
	const {
		value: fieldValue,
		name: fieldName,
		countryDialCode,
		unFormattedValue,
		required,
	} = field;
	const fieldId = getFieldId(field);
	const validationFunc =
		fieldName === FIELD_NAME.NAME
			? () =>
					checkNameFieldValidity({
						userFields,
						currentIndex,
						currentValue: fieldValue,
						intl,
					})
			: getUserFieldValidationFunc(field);
	const errorMsg = getUserFieldErrorMessage(field, intl);
	const error = (
		fieldValue && fieldName === FIELD_NAME.PHONE
			? checkPhoneNumberValidity({
					value: unFormattedValue,
					countryDialCode,
					phoneNumber: fieldValue,
			  })
			: validationFunc(fieldValue)
	)
		? ''
		: errorMsg;
	if (error && required) {
		const isValid = !error;
		errorsArray.push({
			isValid,
			error,
			fieldId,
			userFieldsSize: null,
		});
	}
};

export const validateUserFieldsInBookingData = (
	booking: any,
	isCombo: any,
	intl: any,
) => {
	const errorsArray: {
		isValid: boolean;
		error: string;
		fieldId: string;
		userFieldsSize: number;
	}[] = [];
	let userFieldsSize: number;
	if (isCombo) {
		const { comboSelections } = booking;
		const userFields = getCombosUserFields(booking);
		userFieldsSize = userFields?.length;
		Object.values(comboSelections).forEach((tourSelectionData: any) => {
			const { tourUserFields: comboUserFields } = tourSelectionData;

			comboUserFields?.forEach((user: any, currentIndex: number) => {
				user.forEach((field: any) =>
					validateUserField({
						field,
						currentIndex,
						userFields: comboUserFields,
						errorsArray,
						intl,
					}),
				);
			});
		});
	} else {
		const userFields = booking?.userFields;
		userFieldsSize = userFields?.length;

		userFields?.forEach((user: any, currentIndex: number) => {
			user.forEach((field: any) =>
				validateUserField({
					field,
					currentIndex,
					userFields,
					errorsArray,
					intl,
				}),
			);
		});
	}

	if (errorsArray.length) {
		// for now send first error
		return errorsArray[0];
	}
	return {
		isValid: true,
		fieldId: '',
		error: '',
		userFieldsSize,
	};
};

const validateBookingDataOnSelectPage = (booking: any) => {
	const bookingError = () => (booking ? '' : UNKNOWN_ERROR);
	const bookingIdError = () => (booking?.id ? '' : UNKNOWN_ERROR);
	const tourIdError = () =>
		booking?.selectedTourId ? '' : 'Please select a valid tour';
	const dateError = () =>
		booking?.selectedDate ? '' : 'Please select a valid date';
	const timeError = () =>
		booking?.selectedTime ? '' : 'Please select a valid time';
	const error =
		bookingError() ||
		bookingIdError() ||
		tourIdError() ||
		dateError() ||
		timeError();
	const isValid = !error;
	return { isValid, error };
};

const validateCombosBookingDataOnSelectPage = (booking: any, intl: any) => {
	const bookingError = () => (booking ? '' : UNKNOWN_ERROR);
	const { comboSelections, id } = booking;
	const bookingIdError = () => (id ? '' : UNKNOWN_ERROR);
	const comboSelectionError = () => {
		return (
			Object.values(comboSelections)
				.map(tourSelections => {
					const {
						// @ts-expect-error TS(2339): Property 'selectedTourDate' does not exist on type... Remove this comment to see the full error message
						selectedTourDate,
						// @ts-expect-error TS(2339): Property 'selectedTourTime' does not exist on type... Remove this comment to see the full error message
						selectedTourTime,
						// @ts-expect-error TS(2339): Property 'tourSelectionMap' does not exist on type... Remove this comment to see the full error message
						tourSelectionMap,
						// @ts-expect-error TS(2339): Property 'tourGroupSize' does not exist on type 'u... Remove this comment to see the full error message
						tourGroupSize,
					} = tourSelections;
					const customerCount = getCustomerCount({
						selectionMap: tourSelectionMap,
						groupSize: tourGroupSize,
					});
					switch (true) {
						case !selectedTourDate:
							return 'Please select a valid date';
						case !selectedTourTime:
							return 'Please select a valid time';
						case customerCount === 0:
							return formatErrorMessage(
								intl,
								intl.t('PMPCMN_NO_TICKETS_ERROR'),
							);
						default:
							return '';
					}
				})
				.find(err => !!err) || ''
		);
	};
	const variantIdError = () =>
		booking?.selectedVariantId ? '' : 'Please select a valid variant';
	const error =
		bookingError() ||
		bookingIdError() ||
		variantIdError() ||
		comboSelectionError();
	const isValid = !error;
	return { isValid, error };
};

const validateBookingDataOnCheckoutPage = ({
	booking,
	paymentCard,
	finalPrice,
	paymentMethod,
	paxValidation,
	paxAvailability,
	supportedPaymentMethods,
	customPaymentFieldValues,
	isCombo,
	tour,
	savedCardDetails,
	isCheckoutFlowSDKEnabledForCard = false,
	isPaymentPage = false,
	lang: _lang,
	messages,
	intl: providedIntl,
}: any): { isValid: boolean; error: string } => {
	const intlResolved: TIntlAdapter =
		providedIntl ?? intlAdapter({ messages });
	const bookingError = () => (booking ? '' : UNKNOWN_ERROR);

	const numberOfTixError = () => {
		return isCombo || getTotalPassengersFromBooking(booking) > 0
			? ''
			: formatErrorMessage(
					intlResolved,
					intlResolved.t('PMPCMN_NO_TICKETS_ERROR'),
			  );
	};

	const maxNumberOfBookingError = () => {
		const { selectionMap } = booking;
		const { isValid, invalidPaxDetails, insufficientPaxCount } =
			validatePaxSelections({
				selectionMap,
				paxAvailability,
				paxValidation,
				isCombo,
				tour,
			}) ?? {};
		const { maxPax } = invalidPaxDetails ?? {};

		return !isCombo && !isValid && !insufficientPaxCount && maxPax != null
			? formatMaxPaxErrorMessage(maxPax, intlResolved)
			: '';
	};

	const userFieldsError = () => {
		const userFieldsValidity = validateUserFieldsInBookingData(
			booking,
			isCombo,
			intlResolved,
		);

		return userFieldsValidity.isValid ? '' : userFieldsValidity.error;
	};

	const promoCodeError = () => {
		const promoCodeValidity = validatePromoCodeInBookingData();

		return promoCodeValidity.isValid ? '' : promoCodeValidity.error;
	};

	const paymentDetailsError = () => {
		// Check if user is using a previously saved card for payment
		const isUsingSavedCard =
			!!savedCardDetails?.savedCardId &&
			paymentMethod === PAYMENT_METHOD.CARD;

		// Skip validation for non-card payments or zero-value transactions
		if (finalPrice === 0 || paymentMethod !== PAYMENT_METHOD.CARD) {
			return '';
		}

		// For checkout flow SDK, only validate paymentCard.isValid
		if (
			isCheckoutFlowSDKEnabledForCard &&
			paymentMethod === PAYMENT_METHOD.CARD &&
			!isUsingSavedCard
		) {
			return paymentCard?.isValid
				? ''
				: intlResolved.t('ENTER_VALID_CARD_DETAILS_TO_CONTINUE');
		}

		if (isUsingSavedCard) {
			// For saved cards, validate CVV only if it's required
			if (savedCardDetails?.isCvvRequired) {
				const cvvValidity = validateRequiredCvvForSavedCard(
					savedCardDetails.tokenizedCvv,
					savedCardDetails.cardScheme,
					intlResolved,
				);
				return cvvValidity.isValid ? '' : cvvValidity.error;
			}
			return '';
		}

		// For new card payments, validate all card details
		const cardValidity = validateCardDetailsInBookingData({
			cardDetails: paymentCard,
			isCheckoutFlowSDKEnabledForCard:
				isCheckoutFlowSDKEnabledForCard &&
				paymentMethod === PAYMENT_METHOD.CARD,
			intl: intlResolved,
		});
		return cardValidity.isValid ? '' : cardValidity.error;
	};

	const customPaymentFieldError = () => {
		if (finalPrice === 0) return '';

		const customFields = supportedPaymentMethods?.find(
			(paymentMethodInfo: any) =>
				paymentMethodInfo.paymentMethod === paymentMethod,
		)?.customFields;

		return customFields?.length > 0 &&
			customFields.some(
				({ id }: any) =>
					!customPaymentFieldValues?.[paymentMethod]?.[id],
			)
			? intlResolved.t('PLEASE_SELECT')
			: '';
	};

	const couponCodeDiscountError = () => {
		const userEnteredPromoCode = getPromoCode(booking);

		// Skip validation if no promo code entered
		if (!userEnteredPromoCode) return '';

		// Skip validation if promo code is not a card discount code
		if (
			!Object.prototype.hasOwnProperty.call(
				CARD_DISCOUNT_CODE_BINS_MAPPING,
				userEnteredPromoCode,
			)
		)
			return '';

		// Check if using valid card payment method
		const isUsingSavedCard =
			!!savedCardDetails?.savedCardId &&
			paymentMethod === PAYMENT_METHOD.CARD;
		const isValidPaymentMethodForDiscount =
			paymentMethod === PAYMENT_METHOD.CARD || isUsingSavedCard;

		if (paymentMethod && !isValidPaymentMethodForDiscount) {
			return intlResolved.getMessage<string>(
				'COUPON_CODE_DISCOUNT_ERROR.INVALID_PAYMENT_METHOD',
			);
		}

		// Get card BIN based on payment type
		const cardBin = isUsingSavedCard
			? savedCardDetails?.cardBin
			: paymentCard?.cardBin;

		// Validate card BIN against allowed BINs for this promo code
		const allowedBins =
			CARD_DISCOUNT_CODE_BINS_MAPPING[
				userEnteredPromoCode as keyof typeof CARD_DISCOUNT_CODE_BINS_MAPPING
			];

		if (cardBin && !isCardBinAllowed(cardBin, allowedBins)) {
			return intlResolved.getMessage<string>(
				'COUPON_CODE_DISCOUNT_ERROR.INVALID_CARD',
			);
		}

		return '';
	};

	if (isPaymentPage) {
		const error =
			bookingError() ||
			paymentDetailsError() ||
			customPaymentFieldError();
		return { isValid: !error, error };
	}

	const error =
		bookingError() ||
		numberOfTixError() ||
		maxNumberOfBookingError() ||
		userFieldsError() ||
		promoCodeError() ||
		paymentDetailsError() ||
		customPaymentFieldError() ||
		couponCodeDiscountError();

	const isValid = !error;

	return { isValid, error };
};

export const validateBookingData = ({
	booking,
	paymentCard,
	finalPrice,
	paymentMethod,
	paxValidation,
	paxAvailability,
	supportedPaymentMethods,
	customPaymentFieldValues,
	isCombo,
	tour,
	savedCardDetails,
	isCheckoutFlowSDKEnabledForCard = false,
	isPaymentPage = false,
	lang,
	messages,
	intl: providedIntl,
}: any & { intl?: TIntlAdapter }): { isValid: boolean; error: any } => {
	const intlResolved: TIntlAdapter =
		providedIntl ?? intlAdapter({ messages });
	const selectPageError = () => {
		const selectPageValidity = isCombo
			? validateCombosBookingDataOnSelectPage(booking, intlResolved)
			: validateBookingDataOnSelectPage(booking);
		return selectPageValidity.isValid ? '' : selectPageValidity.error;
	};
	const checkoutPageError = () => {
		const checkoutPageValidity = validateBookingDataOnCheckoutPage({
			booking,
			paymentCard,
			finalPrice,
			paymentMethod,
			paxValidation,
			paxAvailability,
			supportedPaymentMethods,
			customPaymentFieldValues,
			isCombo,
			tour,
			savedCardDetails,
			isCheckoutFlowSDKEnabledForCard,
			isPaymentPage,
			lang,
			messages,
			intl: intlResolved,
		});
		return checkoutPageValidity.isValid ? '' : checkoutPageValidity.error;
	};
	const error = selectPageError() || checkoutPageError();
	const isValid = !error;
	return { isValid, error };
};

export const getUpdatedUserFieldCount = ({
	booking,
	prevBooking,
	isCombo,
}: any) => {
	let userFields, prevUserFields;
	if (isCombo) {
		userFields = getCommonTourUserFields(booking);
		prevUserFields = getCommonTourUserFields(prevBooking);
	} else {
		userFields = booking?.userFields;
		prevUserFields = prevBooking?.userFields;
	}
	const jsUserFields = userFields;
	const jsPrevUserFields = prevUserFields;
	const updatedUserCount = jsUserFields?.filter(
		(user: any, userIndex: any) =>
			user.filter(
				(field: any, fieldIndex: any) =>
					field.value !==
						jsPrevUserFields?.[userIndex]?.[fieldIndex]?.value &&
					field.required,
			).length,
	).length;
	const updatedOptionalFieldsCount = jsUserFields?.filter(
		(user: any, userIndex: any) =>
			user.filter(
				(field: any, fieldIndex: any) =>
					field.value !==
						jsPrevUserFields?.[userIndex]?.[fieldIndex]?.value &&
					!field.required,
			).length,
	).length;
	return { updatedUserCount, updatedOptionalFieldsCount };
};
