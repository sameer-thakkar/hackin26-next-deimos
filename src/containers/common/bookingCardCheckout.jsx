import React from 'react';
import PropTypes from 'prop-types';
import { formatPrice } from 'Utils/gen';
import {
	getBillableCurrency,
	getBillablePrice,
	getCashbackAmount,
	getConversionString,
	getCurrency,
	getDiscount,
	getExtraChargesList,
	getInventoryDiscount,
	getOriginalPrice,
	getPricePayable,
	getPriceSaved,
	getWalletCreditsUsedForBooking,
} from 'Utils/breakupUtils';
import { capitalizeFirstLetter } from 'Utils/stringUtils';
import { DISNEY_SHOWS_PRODUCT_IDS, PROFILE_TYPE } from 'Constants/constants';
import {
	getBooking,
	getBreakup,
	getBreakupFetchingStatus,
	getDomainConfig,
	getHost,
	getPricing,
	getProduct,
	getSelectedDate,
	getSelectedTime,
	getUser,
	isDiscountedFutureProductType as isDiscountedFutureProductTypefromStateUtils,
} from 'Utils/stateUtils';
import { getPeopleDisplayDescription } from 'Utils/bookingUtils';
import { fetchBreakup, fetchSeatmapBreakup } from 'Thunks/breakup';
import { setBookingTourId } from 'Actions/booking';

export class BookingCardCheckout extends React.PureComponent {
	static propTypes = {
		product: PropTypes.object,
		pricing: PropTypes.object,
		booking: PropTypes.object,
		user: PropTypes.object,
		onEditClick: PropTypes.func,
		bookingStatus: PropTypes.string,
		onBookNowClick: PropTypes.func,
		breakup: PropTypes.object,
		fetchingStatus: PropTypes.bool,
		onFetchBreakup: PropTypes.func.isRequired,
		onFetchSeatmapBreakup: PropTypes.func.isRequired,
	};

	getLtdFaceValue = price => Math.ceil((price / 1.2) * 4) / 4;

	getBreakupItems = (profileType, pricesWithSelections, currency) => {
		if (profileType === PROFILE_TYPE.PER_PERSON) {
			return pricesWithSelections.map(priceWithSelection => {
				const { number, type, price } = priceWithSelection;
				return {
					left: `${number} ${capitalizeFirstLetter(type)}`,
					center: `x ${formatPrice(price, currency)}`,
					right: `${formatPrice(price * number, currency)}`,
					bottom: this.showFaceValue()
						? `Face Value ${formatPrice(
								this.getLtdFaceValue(price),
								currency,
						  )} (Per Ticket)`
						: null,
				};
			});
		} else if (profileType === PROFILE_TYPE.PER_GROUP) {
			const { number, price } = pricesWithSelections[0];

			return [
				{
					left: `${number} Nos`,
					right: `${formatPrice(price, currency)}`,
				},
			];
		}

		return [];
	};

	getBreakupInfo = () => {
		const { breakup, booking } = this.props;
		const currency = getCurrency(breakup);
		const pricePayable = getPricePayable(breakup);
		const priceAsString = formatPrice(pricePayable, currency);
		const billableCurrency = getBillableCurrency(breakup);
		const billablePrice = getBillablePrice(breakup);
		const billablePriceAsString = formatPrice(
			billablePrice,
			billableCurrency,
		);
		const conversionString = getConversionString(breakup);
		const promoCodeDiscount = getDiscount(breakup);
		const inventoryDiscount = getInventoryDiscount(breakup);
		const priceSaved = getPriceSaved(breakup);
		const discountAsString = formatPrice(promoCodeDiscount, currency);
		const priceSavedAsString = formatPrice(priceSaved, currency);
		const inventoryDiscountAsString = formatPrice(
			inventoryDiscount,
			currency,
		);
		const { localSymbol } = billableCurrency;
		const cashbackAmount = getCashbackAmount(breakup);
		const cashbackAsString = formatPrice(cashbackAmount, currency);
		const walletCreditsUsed = getWalletCreditsUsedForBooking(breakup);
		const walletCreditsAsString = formatPrice(walletCreditsUsed, currency);
		const peopleDisplayDesc = getPeopleDisplayDescription(booking);
		const originalPrice = getOriginalPrice(breakup);
		const originalPriceAsString = formatPrice(originalPrice, currency);
		const creditAndPurchaseDiscount = formatPrice(
			cashbackAmount - pricePayable,
			currency,
		);
		return {
			// Data from breakup
			currency,
			priceAsString,
			billableCurrency,
			billablePriceAsString,
			currencySymbol: localSymbol,
			conversionString,
			promoCodeDiscount,
			discountAsString,
			inventoryDiscount,
			inventoryDiscountAsString,
			cashbackAmount,
			cashbackAsString,
			walletCreditsUsed,
			walletCreditsAsString,
			selectionText: peopleDisplayDesc,
			originalPriceAsString,
			priceSaved,
			priceSavedAsString,
			creditAndPurchaseDiscount,
		};
	};

	getExtraChargesHTML = () => {
		const { breakup } = this.props;
		const currency = getCurrency(breakup);
		const extraChargesList = getExtraChargesList(breakup);
		return extraChargesList
			? extraChargesList.map((item, index) => {
					const { name: itemName, value } = item;
					const valueAsString = formatPrice(value, currency);
					return (
						<div className='breakup-item' key={`extra-${index}`}>
							<span className='breakup-item-left'>
								{itemName}
							</span>
							<span className='breakup-item-right'>
								{valueAsString}
							</span>
						</div>
					);
			  })
			: null;
	};

	showFaceValue = () =>
		DISNEY_SHOWS_PRODUCT_IDS.indexOf(this.props.product.get('id')) >= 0;

	hasUserChanged = prevProps => this.props.user !== prevProps.user;

	hasCustomerCountChanged = prevProps => {
		const { booking } = this.props;
		const { booking: prevBooking } = prevProps;
		return (
			booking.get('selectionMap') !== prevBooking.get('selectionMap') ||
			booking.get('groupSize') !== prevBooking.get('groupSize')
		);
	};

	shallApplyPromoCode = props =>
		props.booking.getIn(['promoObject', 'shallApplyPromoCode']);

	productPageSvg = require('Static/svg/product.svg');
}

export const mapStateToProps = (state, ownProps) => {
	const { id } = ownProps.router.query;
	const product = getProduct(state, id);
	const pricing = getPricing(state, id);
	const booking = getBooking(state, id);
	const user = getUser(state);
	const selectedDate = getSelectedDate(state, id);
	const selectedTime = getSelectedTime(state, id);
	const breakup = getBreakup(state, id);
	const fetchingStatus = getBreakupFetchingStatus(state, id);
	const host = getHost(state);
	const showCashbackInfo = getDomainConfig(state, ['showCashbackInfo']);
	const isDiscountedFutureProductType = isDiscountedFutureProductTypefromStateUtils(
		state,
	);
	return {
		id,
		product,
		pricing,
		booking,
		user,
		breakup,
		fetchingStatus,
		selectedDate,
		selectedTime,
		host,
		showCashbackInfo,
		isDiscountedFutureProductType,
	};
};

export const mapDispatchToProps = dispatch => ({
	onFetchBreakup({ id, booking, pricing }) {
		dispatch(fetchBreakup({ id, booking, pricing }));
	},
	onFetchSeatmapBreakup({ id, booking, pricing }) {
		dispatch(fetchSeatmapBreakup({ id, booking, pricing }));
	},
	onVariantChange({ id, variantId }) {
		dispatch(setBookingTourId({ id, tourId: Number(variantId) }));
	},
});
