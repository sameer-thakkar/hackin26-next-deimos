import StringUtils from './stringUtils';
import { CARD_BIN_LENGTH } from 'Constants/constants';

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

class CardUtils {
	static formatCardNumber(cardNumber, autoFillSeparator = true) {
		const cardNumberText = cardNumber.toString();
		const strippedNumber = this.normalizeCardNumber(cardNumberText);

		const type = this.getType(strippedNumber);
		const blockSizes = this.getNumberBlockSizes(type);

		const numberBlocks = [];
		let cur = 0;

		for (let i = 0; i < blockSizes.length; i++) {
			const end = blockSizes[i] + cur;
			if (end < strippedNumber.length) {
				numberBlocks.push(strippedNumber.substring(cur, end));
			} else if (end === strippedNumber.length) {
				numberBlocks.push(strippedNumber.substring(cur));
				if (autoFillSeparator) numberBlocks.push('');
			} else {
				numberBlocks.push(strippedNumber.substring(cur));
			}
			cur = end;

			if (cur >= strippedNumber.length) break;
		}

		if (cur < strippedNumber.length) {
			numberBlocks.push(strippedNumber.substring(cur));
		}

		return numberBlocks.filter(x => x !== '').join(' ');
	}

	static normalizeCardNumber(cardNumberText) {
		return cardNumberText.replace(/[-\s]/g, '');
	}

	static getType(number) {
		if (number) {
			if (StringUtils.startsWith(number, PREFIXES_AMERICAN_EXPRESS)) {
				return AMERICAN_EXPRESS;
			} else if (StringUtils.startsWith(number, PREFIXES_DISCOVER)) {
				return DISCOVER;
			} else if (StringUtils.startsWith(number, PREFIXES_JCB)) {
				return JCB;
			} else if (StringUtils.startsWith(number, PREFIXES_DINERS_CLUB)) {
				return DINERS_CLUB;
			} else if (StringUtils.startsWith(number, PREFIXES_VISA)) {
				return VISA;
			} else if (StringUtils.startsWith(number, PREFIXES_MASTERCARD)) {
				return MASTERCARD;
			}
		}

		return UNKNOWN;
	}

	static getNumberBlockSizes(type) {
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
	}

	static formatExpiryText(expiryText, autoFillSeparator = true) {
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
			return `${strippedExpiryText.slice(
				0,
				2,
			)}/${strippedExpiryText.slice(2)}`;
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
			const firstTwoDigitsFormatted = this.formatExpiryText(
				strippedExpiryText.slice(0, 2),
			);
			const containsSlash = firstTwoDigitsFormatted.indexOf('/') > -1;
			return `${firstTwoDigitsFormatted}${
				containsSlash ? '' : '/'
			}${strippedExpiryText.slice(2)}`;
		}

		return this.formatExpiryText(
			`0${strippedExpiryText}`,
			autoFillSeparator,
		);
	}

	static getMonthAndYear(expiryText) {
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
	}

	static isValidCardNumber(cardNumberText) {
		const normalizedCardNumber = CardUtils.normalizeCardNumber(
			cardNumberText,
		);
		const type = CardUtils.getType(normalizedCardNumber);
		if (!normalizedCardNumber) {
			return false;
		}

		switch (type) {
			case AMERICAN_EXPRESS:
				return (
					normalizedCardNumber.length === CARD_LENGTH_AMERICAN_EXPRESS
				);
			case DINERS_CLUB:
				return normalizedCardNumber.length === CARD_LENGTH_DINERS_CLUB;
			default:
				return normalizedCardNumber.length === CARD_LENGTH_STANDARD;
		}
	}

	static isValidExpiryText(expiryText) {
		return CardUtils.isValidExpiry(CardUtils.getMonthAndYear(expiryText));
	}

	static isValidExpiry({ month, year }) {
		if (!month || !year) {
			return false;
		}

		const today = new Date();
		const currentMonth = today.getMonth() + 1;
		const currentYear = today.getFullYear();
		if (currentYear < Number(`20${year}`)) {
			return Number(month) <= 12;
		}

		return (
			currentMonth <= Number(month) && currentYear === Number(`20${year}`)
		);
	}

	static isValidCvc(cvc, cardNumber) {
		if (!cvc) {
			return false;
		}

		const strippedCvc = cvc.replace(/\s/, '');
		const type = CardUtils.getType(cardNumber);
		const validLength =
			(type === UNKNOWN &&
				strippedCvc.length >= 3 &&
				strippedCvc.length <= 4) ||
			(type === AMERICAN_EXPRESS && strippedCvc.length === 4) ||
			(type !== AMERICAN_EXPRESS && strippedCvc.length === 3);

		return /\d*/.test(strippedCvc) && validLength;
	}

	static isValidName(cardHolderName) {
		return !!(cardHolderName && cardHolderName.length > 0);
	}

	static getCardNumber({ paymentCard }) {
		return paymentCard ? paymentCard.get('cardNumber') : '';
	}

	static getCardBin(cardNumber = '') {
		return String(cardNumber).slice(0, CARD_BIN_LENGTH);
	}

	static shouldFetchPaymentGatewayForCard(
		isCardCheckRequired,
		hasAssociatedPaymentGateway,
		cardBin,
		prevCardBin,
	) {
		return (
			isCardCheckRequired &&
			!hasAssociatedPaymentGateway &&
			cardBin.length === CARD_BIN_LENGTH &&
			cardBin !== prevCardBin
		);
	}
}

export default CardUtils;
