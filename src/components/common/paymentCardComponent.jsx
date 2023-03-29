import React from 'react';
import PropTypes from 'prop-types';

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

export default class PaymentCardComponent extends React.Component {
	static propTypes = {
		booking: PropTypes.object,
		pricing: PropTypes.object,
		product: PropTypes.object,
		paymentCard: PropTypes.object,
		isCardCheckRequired: PropTypes.bool,
		hasAssociatedPaymentGateway: PropTypes.bool,
		paymentMethodsInfo: PropTypes.array,
		onAddressChange: PropTypes.func,
		forceValidate: PropTypes.bool,
		showAddress: PropTypes.bool,
		isSeatMap: PropTypes.bool,
		profileType: PropTypes.string,
		onShowPayment: PropTypes.func,
		onCardHolderNameChange: PropTypes.func,
		onCardNumberChange: PropTypes.func,
		onMonthChange: PropTypes.func,
		onYearChange: PropTypes.func,
		onCVVChange: PropTypes.func,
		fetchPaymentGateway: PropTypes.func,
	};

	componentDidUpdate(prevProps) {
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

	onCardHolderNameChange = value => {
		this.props.onCardHolderNameChange(value);
	};

	onExpiryChange = value => {
		const currentExpiryText = this.getExpiryText();
		let newValue = value;
		if (`${value}/` === currentExpiryText) {
			// if user pressed backspace when text is xx/
			newValue = value.slice(0, 1);
		}
		const formattedExpiryText = formatExpiryText(newValue);
		const { month, year } = getMonthAndYear(formattedExpiryText);
		if (month !== this.props.paymentCard?.month) {
			this.props.onMonthChange(month);
		}

		if (year !== this.props.paymentCard?.year) {
			this.props.onYearChange(year);
		}
	};

	onCVVChange = value => {
		if (value === '' || checkCardDetail(value, 1, 4, null, 9999)) {
			this.props.onCVVChange(value);
		}
	};

	onAddressChange = (type, val) => {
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

	fetchPaymentGatewayForCard = cardBin => {
		const { product, fetchPaymentGateway } = this.props;
		const countryCode = getTourCountryCode(product);
		fetchPaymentGateway(countryCode, cardBin);
	};

	handleCardNumberChange = value => {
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
				this.cardError = !isCardNumberPotentiallyValid(
					normalizedNewValue,
				)
					? strings.CPUD_ENTER_VALID_CARD
					: null;

				onCardNumberChange(normalizedNewValue);
			}

			/**
			 * Instantly validate on 16 digits
			 */
			if (normalizedNewValue.length === 16) {
				this.cardError = !isValidCardNo(normalizedNewValue)
					? strings.CPUD_ENTER_VALID_CARD
					: null;
			}
			this.setPaymentCardIcon(normalizedNewValue);
		}
	};
}
