import React from 'react';
import PropTypes from 'prop-types';
import { checkCardDetail } from 'Utils/validationUtils';
import {
	formatCardNumber,
	formatExpiryText,
	getCardBin,
	getMonthAndYear,
	normalizeCardNumber,
	shouldFetchPaymentGatewayForCard,
} from 'Utils/cardUtils';
import { getTourCountryCode } from 'Utils/productUtils';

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
		if (month !== this.props.paymentCard.get('month')) {
			this.props.onMonthChange(month);
		}

		if (year !== this.props.paymentCard.get('year')) {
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
		formatCardNumber(this.props.paymentCard.get('cardNumber'));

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

	handleCardNumberChange = (value, event) => {
		const element = event.target;
		let cursor = element.selectionStart;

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

			if (formatCardNumber(newValue) === currentCardNumberText) {
				newValue =
					value.slice(0, cursor - 1) +
					value.slice(cursor, value.length);
				cursor -= 1;
			}

			const normalizedNewValue = normalizeCardNumber(newValue);
			const formattedNewValue = formatCardNumber(newValue);

			// shift cursor position by 1 when the formatting changes the string before cursor
			const valueBeforeCursor = value.slice(0, cursor);
			const formattedValue = formatCardNumber(value);

			if (formattedValue.slice(0, cursor) !== valueBeforeCursor) {
				cursor += 1;
			}

			if (
				normalizeCardNumber(currentCardNumberText) !==
				normalizedNewValue
			) {
				onCardNumberChange(formattedNewValue).then(() => {
					element.selectionStart = cursor;
					element.selectionEnd = cursor;
				});
			}
			this.setPaymentCardIcon(normalizedNewValue);
		}
	};
}
