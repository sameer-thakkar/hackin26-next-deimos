import React from 'react';
import Router from 'next/router';
import PropTypes from 'prop-types';
import { fromJS, List, Map } from 'immutable';
import { formatPrice } from 'Utils/gen';
import {
	getCustomerEmail,
	getPriceProfile,
	getScheduleInfo,
	getSelectedInventory,
	getSlotDescription,
	getTicketDescription,
	getTotalPassengersFromBooking,
} from 'Utils/bookingUtils';
import {
	getBreakup,
	getCashbackAmount,
	getCurrency,
	getDiscount,
	getExtraChargesList,
	getOriginalPrice,
	getPricePayable,
	getWalletCreditsUsedForBooking,
} from 'Utils/breakupUtils';
import { getAddressAsString } from 'Utils/productUtils';
import { getMinMaxPax } from 'Utils/pricingUtils';
import { getPricesWithSelections, getSeatDetails } from 'Utils/seatmapUtils';
import { trackEvent, trackPageView } from 'Utils/analytics';
import BookingRequest from 'Models/bookingRequest';
import { PAGE_TYPE } from 'Constants/constants';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';

export class SeatmapCheckout extends React.Component {
	static propTypes = {
		product: PropTypes.object,
		pricing: PropTypes.object,
		booking: PropTypes.object,
		location: PropTypes.object,
		currentCity: PropTypes.object,
		user: PropTypes.object,
		paymentCard: PropTypes.object,
		onDateChange: PropTypes.func.isRequired,
		onPeopleChange: PropTypes.func.isRequired,
		onUserDetailsChange: PropTypes.func.isRequired,
		onPromoCodeApply: PropTypes.func.isRequired,
		onPromoCodeInputChange: PropTypes.func.isRequired,
		onUserNameComplete: PropTypes.func.isRequired,
		onCardHolderNameChange: PropTypes.func.isRequired,
		onCardNumberChange: PropTypes.func.isRequired,
		onMonthChange: PropTypes.func.isRequired,
		onYearChange: PropTypes.func.isRequired,
		onCVVChange: PropTypes.func.isRequired,
		onAddressChange: PropTypes.func.isRequired,
		makeSeatmapBooking: PropTypes.func.isRequired,
		availableSeatsMap: PropTypes.object,
		onContinueToPay: PropTypes.func,
		onStageChange: PropTypes.func.isRequired,
		bookingFlowStage: PropTypes.number,
		paymentGatewayCode: PropTypes.string,
		paymentGatewayType: PropTypes.string,
		paymentGatewayKey: PropTypes.string,
		fetchUserDetails: PropTypes.func.isRequired,
		onFetchSeatmapBreakup: PropTypes.func.isRequired,
		cookies: PropTypes.object.isRequired,
		host: PropTypes.string.isRequired,
		showCashbackInfo: PropTypes.bool.isRequired,
		customPaymentFieldValues: PropTypes.object,
	};

	state = {
		forceValidate: false,
		paymentMethod: null,
	};

	componentDidMount() {
		this.sendAnalyticsEvents();
	}

	onEditClick = () => {
		Router.back();
	};

	onPersonSelectionChange = selectionMap => {
		const { onPeopleChange, booking } = this.props;
		onPeopleChange({ selectionMap, groupSize: booking.get('groupSize') });
	};

	onGroupSizeChange = groupSize => {
		const { onPeopleChange, booking } = this.props;
		onPeopleChange({
			selectionMap: booking.get('selectionMap'),
			groupSize,
		});
	};

	getProcessedData = () => {
		const {
			product,
			pricing,
			booking,
			availableSeatsMap,
			cookies,
		} = this.props;
		const breakup = getBreakup(booking);
		const { name, averageRating: avgRating, currency } = product;
		const {
			selectedDate,
			selectedTime,
			selectedTourId,
			bookingResponse,
			selectionMap = new Map(),
			groupSize = 0,
		} = booking;
		const {
			totalCashback,
			pricePayableClientCurrencyAmount,
		} = bookingResponse;

		const promoCodeDiscount = getDiscount(breakup) || 0;
		const address = getAddressAsString(product);
		const slotDesc = getSlotDescription(booking, pricing, product);
		const ticketDesc = getTicketDescription(booking, pricing);
		const scheduleInfo = getScheduleInfo(booking, pricing);
		const walletCreditsUsed = getWalletCreditsUsedForBooking(breakup) || 0;
		const totalPrice =
			getOriginalPrice(breakup) || pricePayableClientCurrencyAmount;
		const pricePayable =
			getPricePayable(breakup) || pricePayableClientCurrencyAmount;
		const priceProfile = getPriceProfile(pricing, booking);
		const pricesWithSelections = getPricesWithSelections(booking);
		const priceAsString = formatPrice(totalPrice, currency);
		const pricePayableAsString = formatPrice(pricePayable, currency);
		const {
			type: profileType,
			persons: finalProfilePersons,
			groups: finalProfileGroups,
		} = priceProfile;
		const inventory = getSelectedInventory(pricing, booking);
		const { originalPriceProfileId } = inventory;
		const originalProfilePersons = pricing.getIn([
			'priceProfileMap',
			String(originalPriceProfileId),
			'persons',
		]);
		const originalProfileGroups = pricing.getIn([
			'priceProfileMap',
			String(originalPriceProfileId),
			'groups',
		]);
		const { maxPax: maxNumber, minPax: minNumber } = getMinMaxPax(
			inventory,
			pricing,
			cookies,
		);
		const cashbackAmount = getCashbackAmount(breakup) || totalCashback;
		const cashbackAmountAsString = formatPrice(cashbackAmount, currency);
		const extraChargesList = getExtraChargesList(breakup) || new List();
		if (availableSeatsMap && availableSeatsMap.has(selectedDate)) {
			this.comment = getSeatDetails({
				availableSeatsMap,
				nPeople: getTotalPassengersFromBooking(booking),
				date: selectedDate,
				time: selectedTime,
				tourId: selectedTourId,
			});
		}

		return {
			product,
			pricing,
			booking,
			breakup,
			name,
			address,
			avgRating,
			slotDesc,
			ticketDesc,
			scheduleInfo,
			totalPrice,
			pricePayable,
			pricePayableAsString,
			priceAsString,
			pricesWithSelections,
			profileType,
			currency,
			promoCodeDiscount,
			priceProfile,
			finalProfilePersons,
			finalProfileGroups,
			selectionMap,
			groupSize,
			minNumber,
			maxNumber,
			originalProfilePersons,
			originalProfileGroups,
			walletCreditsUsed,
			cashbackAmount,
			cashbackAmountAsString,
			extraChargesList,
		};
	};

	sendAnalyticsEvents() {
		const { booking, pricing } = this.props;
		const { id } = booking;
		const breakup = getBreakup(booking);
		let cartValue;
		if (breakup) {
			const currency = getCurrency(breakup);
			cartValue = formatPrice(getOriginalPrice(breakup), currency);
		}
		const analyticsFlowType = getAnalyticsFlowType(pricing);
		trackPageView({
			pageType: PAGE_TYPE.CHECKOUT,
			'Flow Type': analyticsFlowType,
		});
		trackEvent({
			eventName: 'Checkout Started',
			'Tour Group ID': id,
			'Is Group': false,
			'Flow Type': getAnalyticsFlowType(pricing),
			'Cart Value': cartValue,
		});
	}

	makeSeatmapBooking(callback) {
		const {
			product,
			pricing,
			booking,
			paymentCard,
			user,
			paymentGatewayCode,
			paymentGatewayType,
			paymentGatewayKey,
			makeSeatmapBooking,
			customPaymentFieldValues,
		} = this.props;
		const { paymentMethod } = this.state;
		const { id } = product;
		const externalPaymentSourceInfo =
			customPaymentFieldValues?.get(paymentMethod) || null;
		const bookingRequest = new BookingRequest(
			fromJS({
				id,
				product,
				pricing,
				booking,
				paymentCard,
				customerEmail: getCustomerEmail(user, booking),
				comment: this.comment,
				paymentGatewayCode,
				paymentGatewayType,
				paymentGatewayKey,
				paymentMethod,
				externalPaymentSourceInfo,
			}),
		);
		return makeSeatmapBooking(bookingRequest, callback);
	}

	componentName = 'product-checkout-page';
}
