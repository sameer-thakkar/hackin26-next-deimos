import { CheckoutFieldType } from 'Components/common/paymentFields/interface';

import { fromEntries, isNonEmptyObject } from 'Utils/gen';
import { startsWith } from 'Utils/stringUtils';

import { ADYEN, CARD_BIN_LENGTH } from 'Constants/constants';
import { strings } from 'Constants/strings';

import amex from 'Static/svg/desktop/amex.svg';
import brandCVV from 'Static/svg/desktop/brandCVV.svg';
import creditFront from 'Static/svg/desktop/credit-front.svg';
import creditFrontDark from 'Static/svg/desktop/credit-front-dark.svg';
import diners from 'Static/svg/desktop/diners.svg';
import discover from 'Static/svg/desktop/discover.svg';
import mastercard from 'Static/svg/desktop/mastercard.svg';
import visa from 'Static/svg/desktop/visa.svg';

const AMERICAN_EXPRESS = 'American Express';
const DISCOVER = 'Discover';
const JCB = 'JCB';
const DINERS_CLUB = 'Diners Club';
const VISA = 'Visa';
const MASTERCARD = 'MasterCard';
const UNKNOWN = 'Unknown';

// Based on http://en.wikipedia.org/wiki/Bank_card_number#Issuer_identification_number_.28IIN.29
const PREFIXES_AMERICAN_EXPRESS = ['34', '37'];
const PREFIXES_DISCOVER = ['60', '62', '64', '65'];
const PREFIXES_JCB = ['35'];
const PREFIXES_DINERS_CLUB = [
	'300',
	'301',
	'302',
	'303',
	'304',
	'305',
	'309',
	'36',
	'38',
	'39',
];
const PREFIXES_VISA = ['4'];
const PREFIXES_MASTERCARD = ['50', '51', '52', '53', '54', '55'];

const CARD_LENGTH_STANDARD = 16;
const CARD_LENGTH_AMERICAN_EXPRESS = 15;
const CARD_LENGTH_DINERS_CLUB = 14;

// @ts-expect-error TS(7006): Parameter 'cardNumber' implicitly has an 'any' typ... Remove this comment to see the full error message
export const formatCardNumber = (cardNumber, autoFillSeparator = true) => {
	const cardNumberText = cardNumber?.toString();
	const strippedNumber = normalizeCardNumber(cardNumberText);

	const type = getType(strippedNumber);
	const blockSizes = getNumberBlockSizes(type);

	const numberBlocks = [];
	let cur = 0;

	for (let i = 0; i < blockSizes.length; i++) {
		const end = blockSizes[i] + cur;
		if (end < strippedNumber?.length) {
			numberBlocks.push(strippedNumber.substring(cur, end));
		} else if (end === strippedNumber?.length) {
			numberBlocks.push(strippedNumber.substring(cur));
			if (autoFillSeparator) numberBlocks.push('');
		} else {
			numberBlocks.push(strippedNumber?.substring(cur));
		}
		cur = end;

		if (cur >= strippedNumber?.length) break;
	}

	if (cur < strippedNumber?.length) {
		numberBlocks.push(strippedNumber?.substring(cur));
	}

	return numberBlocks.filter(x => x !== '').join(' ');
};

export const normalizeCardNumber = (cardNumberText: any) => {
	return cardNumberText?.replace(/[-\s]/g, '');
};

export const getType = (number: any) => {
	if (number) {
		if (startsWith(number, PREFIXES_AMERICAN_EXPRESS)) {
			return AMERICAN_EXPRESS;
		} else if (startsWith(number, PREFIXES_DISCOVER)) {
			return DISCOVER;
		} else if (startsWith(number, PREFIXES_JCB)) {
			return JCB;
		} else if (startsWith(number, PREFIXES_DINERS_CLUB)) {
			return DINERS_CLUB;
		} else if (startsWith(number, PREFIXES_VISA)) {
			return VISA;
		} else if (startsWith(number, PREFIXES_MASTERCARD)) {
			return MASTERCARD;
		}
	}

	return UNKNOWN;
};

export const getNumberBlockSizes = (type: any) => {
	switch (type) {
		case DINERS_CLUB:
		case AMERICAN_EXPRESS:
			return [4, 6];
		case DISCOVER:
		case MASTERCARD:
		case VISA:
		case JCB:
		default:
			return [4, 4, 4];
	}
};

// @ts-expect-error TS(7023): 'formatExpiryText' implicitly has return type 'any... Remove this comment to see the full error message
export const formatExpiryText = (expiryText, autoFillSeparator = true) => {
	const strippedExpiryText = expiryText.replace(/[^0-9]/g, '');
	if (!strippedExpiryText) {
		return strippedExpiryText;
	}

	if (strippedExpiryText[0] === '0') {
		if (strippedExpiryText.length === 1) {
			return strippedExpiryText;
		} else if (strippedExpiryText.length === 2) {
			return autoFillSeparator
				? `${strippedExpiryText}/`
				: strippedExpiryText;
		}
		return `${strippedExpiryText.slice(0, 2)}/${strippedExpiryText.slice(
			2,
		)}`;
	} else if (strippedExpiryText[0] === '1') {
		if (strippedExpiryText.length === 1) {
			return strippedExpiryText;
		} else if (strippedExpiryText.length === 2) {
			const secondDigit = Number(strippedExpiryText[1]);
			if (secondDigit >= 0 && secondDigit <= 2) {
				return autoFillSeparator
					? `${strippedExpiryText}/`
					: strippedExpiryText;
			}
			return `01/${secondDigit}`;
		}
		// @ts-expect-error TS(7022): 'firstTwoDigitsFormatted' implicitly has type 'any... Remove this comment to see the full error message
		const firstTwoDigitsFormatted = formatExpiryText(
			strippedExpiryText.slice(0, 2),
		);
		const containsSlash = firstTwoDigitsFormatted.indexOf('/') > -1;
		return `${firstTwoDigitsFormatted}${
			containsSlash ? '' : '/'
		}${strippedExpiryText.slice(2)}`;
	}

	return formatExpiryText(`0${strippedExpiryText}`, autoFillSeparator);
};

export const getMonthAndYear = (expiryText: any) => {
	let month = '';
	let year = '';
	if (!expiryText) {
		return { month, year };
	}

	const slashIndex = expiryText.indexOf('/');
	if (slashIndex > 0) {
		month = expiryText.slice(0, slashIndex);
		if (expiryText.length > slashIndex + 1) {
			year = expiryText.slice(slashIndex + 1);
		}
	} else {
		month = expiryText;
	}

	return { month, year };
};

export const isValidCardNumber = (cardNumberText: any) => {
	const normalizedCardNumber = normalizeCardNumber(cardNumberText);
	const type = getType(normalizedCardNumber);
	if (!normalizedCardNumber) {
		return false;
	}

	switch (type) {
		case AMERICAN_EXPRESS:
			return normalizedCardNumber.length === CARD_LENGTH_AMERICAN_EXPRESS;
		case DINERS_CLUB:
			return normalizedCardNumber.length === CARD_LENGTH_DINERS_CLUB;
		default:
			return normalizedCardNumber.length === CARD_LENGTH_STANDARD;
	}
};

export const isValidExpiryText = (expiryText: any) => {
	return isValidExpiry(getMonthAndYear(expiryText));
};

export const isValidExpiry = ({ month, year }: any) => {
	if (!month || !year) {
		return false;
	}

	const today = new Date();
	const currentMonth = today.getMonth() + 1;
	const currentYear = today.getFullYear();
	if (currentYear < Number(`20${year}`)) {
		return Number(month) <= 12;
	}

	return currentMonth <= Number(month) && currentYear === Number(`20${year}`);
};

export const isValidCvc = (cvc: any, cardNumber: any) => {
	if (!cvc) {
		return false;
	}

	const strippedCvc = cvc.replace(/\s/, '');
	const type = getType(cardNumber);
	const validLength =
		(type === UNKNOWN &&
			strippedCvc.length >= 3 &&
			strippedCvc.length <= 4) ||
		(type === AMERICAN_EXPRESS && strippedCvc.length === 4) ||
		(type !== AMERICAN_EXPRESS && strippedCvc.length === 3);

	return /\d*/.test(strippedCvc) && validLength;
};

export const isValidName = (cardHolderName: any) => {
	return !!(cardHolderName && cardHolderName.length > 0);
};

export const getCardNumber = ({ paymentCard }: any) => {
	return paymentCard ? paymentCard?.cardNumber : '';
};

export const getCardBin = (cardNumber = '') => {
	return String(cardNumber).slice(0, CARD_BIN_LENGTH);
};

export const getBrandIcon = (brand: string, useNewIcon = false) => {
	switch (brand?.toLowerCase()) {
		case 'mc':
		case 'mastercard':
			return mastercard;
		case 'visa':
			return visa;
		case 'diners':
		case 'diners club':
		case 'diners-club':
		case 'diners_club':
			return diners;
		case 'amex':
		case 'american express':
		case 'american-express':
		case 'american_express':
			return amex;
		case 'discover':
			return discover;
		case 'hobrandcvv':
			return brandCVV;
		default:
			return useNewIcon ? creditFrontDark : creditFront;
	}
};

export const mapBrandToBackendReceivedBrand = (brand: string) => {
	if (!brand) return brand;

	switch (brand.toLowerCase()) {
		case 'mc':
		case 'mastercard':
			return 'mastercard';
		case 'amex':
		case 'american express':
		case 'american-express':
		case 'american_express':
			return 'american_express';
		case 'diners':
		case 'diners club':
		case 'diners-club':
		case 'diners_club':
			return 'diners_club';
		case 'discover':
			return 'discover';
		case 'jcb':
			return 'jcb';
		case 'visa':
			return 'visa';
		default:
			return 'other';
	}
};

export const getDefaultPaymentFieldErrorLabel = (fieldType: string) => {
	switch (fieldType) {
		case ADYEN.FIELD_TYPE.CARD_NUMBER:
		case CheckoutFieldType.CARD_NUMBER:
			return strings.CPUD_ENTER_VALID_CARD;

		case ADYEN.FIELD_TYPE.EXPIRY_DATE:
		case CheckoutFieldType.EXPIRY_DATE:
			return strings.CPUD_EXPIRED_CARD_ERROR;

		case ADYEN.FIELD_TYPE.CVV:
		case CheckoutFieldType.CVV:
			return strings.CPUD_MIN_CVV_ERROR;
		default:
			return null;
	}
};

export const getAdyenPaymentFieldErrors = (errorState: any) =>
	isNonEmptyObject(errorState)
		? fromEntries(
				Object.entries(errorState)
					.filter(
						([_fieldType, fieldErrorInfo]: any) =>
							!!fieldErrorInfo && !fieldErrorInfo.isValid,
					)
					.map(([fieldType, fieldErrorInfo]: any) => [
						fieldType,
						fieldErrorInfo?.['errorI18n'] ||
							getDefaultPaymentFieldErrorLabel(fieldType),
					]),
		  )
		: null;

export const isCardBinAllowed = (
	cardBin: string,
	allowedBins: string[],
): boolean => {
	if (!cardBin) return false;

	const length = cardBin.length;

	if (length === 8) {
		return (
			allowedBins.includes(cardBin) ||
			allowedBins.includes(cardBin.slice(0, 6))
		);
	}

	if (length === 6) {
		return allowedBins.includes(cardBin);
	}

	return false;
};
