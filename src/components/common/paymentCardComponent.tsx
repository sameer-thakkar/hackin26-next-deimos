import React from 'react';

import {
	formatCardNumber,
	formatExpiryText,
	getCardBin,
	getMonthAndYear,
	normalizeCardNumber,
	shouldFetchPaymentGatewayForCard,
} from 'Utils/cardUtils';
import {
	isCardNumberPotentiallyValid,
	isValidCardNo,
} from 'Utils/paymentUtils';
import { getTourCountryCode } from 'Utils/productUtils';
import { checkCardDetail } from 'Utils/validationUtils';

import { strings } from 'Constants/strings';

type Props = {
	booking?: any;
	pricing?: any;
	product?: any;
	paymentCard?: any;
	isCardCheckRequired?: boolean;
	hasAssociatedPaymentGateway?: boolean;
	paymentMethodsInfo?: any[];
	onAddressChange?: (...args: any[]) => any;
	forceValidate?: boolean;
	showAddress?: boolean;
	isSeatMap?: boolean;
	profileType?: string;
	onShowPayment?: (...args: any[]) => any;
	onCardHolderNameChange?: (...args: any[]) => any;
	onCardNumberChange?: (...args: any[]) => any;
	onMonthChange?: (...args: any[]) => any;
	onYearChange?: (...args: any[]) => any;
	onCVVChange?: (...args: any[]) => any;
	fetchPaymentGateway?: (...args: any[]) => any;
};

export default class PaymentCardComponent extends React.Component<Props> {
	componentDidUpdate(prevProps: Props) {
		const {
			isCardCheckRequired,
			hasAssociatedPaymentGateway,
			paymentCard: { cardNumber },
		} = this.props;
		const {
			paymentCard: { cardNumber: prevCardNumber },
		} = prevProps;
		const cardBin = getCardBin(cardNumber);
		const prevCardBin = getCardBin(prevCardNumber);
		if (
			shouldFetchPaymentGatewayForCard(
				isCardCheckRequired,
				hasAssociatedPaymentGateway,
				cardBin,
				prevCardBin,
			)
		) {
			this.fetchPaymentGatewayForCard(cardBin);
		}
	}

	onCardHolderNameChange = (value: any) => {
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		this.props.onCardHolderNameChange(value);
	};

	onExpiryChange = (value: any) => {
		const currentExpiryText = this.getExpiryText();
		let newValue = value;
		if (`${value}/` === currentExpiryText) {
			// if user pressed backspace when text is xx/
			newValue = value.slice(0, 1);
		}
		const formattedExpiryText = formatExpiryText(newValue);
		const { month, year } = getMonthAndYear(formattedExpiryText);
		if (month !== this.props.paymentCard?.month) {
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			this.props.onMonthChange(month);
		}

		if (year !== this.props.paymentCard?.year) {
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			this.props.onYearChange(year);
		}
	};

	onCVVChange = (value: any) => {
		if (value === '' || checkCardDetail(value, 1, 4, null, 9999)) {
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			this.props.onCVVChange(value);
		}
	};

	onAddressChange = (type: any, val: any) => {
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		this.props.onAddressChange(type, val);
	};

	getCardNumberText = () =>
		formatCardNumber(this.props.paymentCard?.cardNumber);

	getExpiryText = () => {
		const {
			paymentCard: { month, year },
		} = this.props;
		return formatExpiryText(`${month}/${year}`);
	};

	fetchPaymentGatewayForCard = (cardBin: any) => {
		const { product, fetchPaymentGateway } = this.props;
		const countryCode = getTourCountryCode(product);
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		fetchPaymentGateway(countryCode, cardBin);
	};

	handleCardNumberChange = (value: any) => {
		const { onCardNumberChange } = this.props;

		if (
			value === '' ||
			checkCardDetail(normalizeCardNumber(value), 1, 16, null, null)
		) {
			const currentCardNumberText = this.getCardNumberText();

			let newValue = value;
			if (`${value}-` === currentCardNumberText) {
				// if user pressed backspace when text is xxxx-
				newValue = value.slice(0, value.length - 1);
			}
			const normalizedNewValue = normalizeCardNumber(newValue);

			if (
				normalizeCardNumber(currentCardNumberText) !==
				normalizedNewValue
			) {
				(this as any).cardError = !isCardNumberPotentiallyValid(
					normalizedNewValue,
				)
					? strings.CPUD_ENTER_VALID_CARD
					: null;

				// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
				onCardNumberChange(normalizedNewValue);
			}

			/**
			 * Instantly validate on 16 digits
			 */
			if (normalizedNewValue.length === 16) {
				(this as any).cardError = !isValidCardNo(normalizedNewValue)
					? strings.CPUD_ENTER_VALID_CARD
					: null;
			}
			(this as any).setPaymentCardIcon(normalizedNewValue);
		}
	};
}
