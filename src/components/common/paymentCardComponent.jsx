import React from 'react';
import PropTypes from 'prop-types';
import { checkCardDetail } from 'Utils/validationUtils';
import CardUtils from 'Utils/cardUtils';
import Analytics from 'Utils/analytics';
import {
	BOOKING_FLOW_TYPE,
	PROFILE_TYPE,
	VARIANT_FLOW_TYPE,
} from 'Constants/constants';
import * as BookingFlowUtils from 'Utils/bookingFlowUtils';
import { hasSeatingChart } from 'Utils/bookingFlowUtils';
import SeatmapUtils from 'Utils/seatmapUtils';
import ProductUtils from 'Utils/productUtils';

export default class PaymentCardComponent extends React.PureComponent {
	static propTypes = {
		booking: PropTypes.object,
		pricing: PropTypes.object,
		product: PropTypes.object,
		paymentCard: PropTypes.object,
		isCardCheckRequired: PropTypes.bool,
		hasAssociatedPaymentGateway: PropTypes.bool,
		onAddressChange: PropTypes.func,
		forceValidate: PropTypes.bool,
		showAddress: PropTypes.bool,
		isSeatMap: PropTypes.bool,
		profileType: PropTypes.string,
		onShowPayment: PropTypes.func,
		onCardHolderNameChange: PropTypes.func.isRequired,
		onCardNumberChange: PropTypes.func.isRequired,
		onMonthChange: PropTypes.func.isRequired,
		onYearChange: PropTypes.func.isRequired,
		onCVVChange: PropTypes.func.isRequired,
		fetchPaymentGateway: PropTypes.func.isRequired,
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
		const cardBin = CardUtils.getCardBin(cardNumber);
		const prevCardBin = CardUtils.getCardBin(prevCardNumber);
		if (
			CardUtils.shouldFetchPaymentGatewayForCard(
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
		const formattedExpiryText = CardUtils.formatExpiryText(newValue);
		const { month, year } = CardUtils.getMonthAndYear(formattedExpiryText);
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
		CardUtils.formatCardNumber(this.props.paymentCard.get('cardNumber'));

	getExpiryText = () => {
		const {
			paymentCard: { month, year },
		} = this.props;
		return CardUtils.formatExpiryText(`${month}/${year}`);
	};

	fetchPaymentGatewayForCard = cardBin => {
		const { product, fetchPaymentGateway } = this.props;
		const countryCode = ProductUtils.getTourCountryCode(product);
		fetchPaymentGateway(countryCode, cardBin);
	};

	handleCardNumberChange = value => {
		const { onCardNumberChange } = this.props;
		if (
			value === '' ||
			checkCardDetail(
				CardUtils.normalizeCardNumber(value),
				1,
				16,
				null,
				null,
			)
		) {
			const currentCardNumberText = this.getCardNumberText();
			let newValue = value;
			if (`${value}-` === currentCardNumberText) {
				// if user pressed backspace when text is xxxx-
				newValue = value.slice(0, value.length - 1);
			}
			const normalizedNewValue = CardUtils.normalizeCardNumber(newValue);
			if (
				CardUtils.normalizeCardNumber(currentCardNumberText) !==
				normalizedNewValue
			) {
				onCardNumberChange(normalizedNewValue);
			}
			this.setPaymentCardIcon(normalizedNewValue);
		}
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
			// Analytics Desktop Events # Checkout Step Card Details Completed: SeatMap Flow
			Analytics.trackEvent({
				eventName: 'Checkout Step Completed',
				step: 'Card Details',
				tourGroupID: id,
				date: selectedDate,
				time: selectedTime,
				variantId: null,
				paxSelected: groupedSeatsSelected,
				flowType: BOOKING_FLOW_TYPE.SEATMAP,
			});
		} else {
			// Analytics Desktop/Mobile Events # Checkout Step Card Details Completed: SVG and Variant Flow
			Analytics.trackEvent({
				eventName: 'Checkout Step Completed',
				step: 'Card Details',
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

	handleCardHolderNameBlur = () => {
		this.sendCheckoutAnalyticEvents();
	};
}
