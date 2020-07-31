import React from 'react';
import PropTypes from 'prop-types';
import Gen from 'Utils/gen';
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
import StringUtils from 'Utils/stringUtils';
import { DISNEY_SHOWS_PRODUCT_IDS, PROFILE_TYPE } from 'Constants/constants';
import StateUtils, { getDomainConfig } from 'Utils/stateUtils';
import BookingUtils from 'Utils/bookingUtils';
import { fetchBreakup, fetchSeatmapBreakup } from 'Thunks/breakup';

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
					left: `${number} ${StringUtils.capitalizeFirstLetter(
						type,
					)}`,
					center: `x ${Gen.formatPrice(price, currency)}`,
					right: `${Gen.formatPrice(price * number, currency)}`,
					bottom: this.showFaceValue()
						? `Face Value ${Gen.formatPrice(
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
					right: `${Gen.formatPrice(price, currency)}`,
				},
			];
		}

		return [];
	};

	getBreakupInfo = () => {
		const { breakup, booking } = this.props;
		const currency = getCurrency(breakup);
		const pricePayable = getPricePayable(breakup);
		const priceAsString = Gen.formatPrice(pricePayable, currency);
		const billableCurrency = getBillableCurrency(breakup);
		const billablePrice = getBillablePrice(breakup);
		const billablePriceAsString = Gen.formatPrice(
			billablePrice,
			billableCurrency,
		);
		const conversionString = getConversionString(breakup);
		const promoCodeDiscount = getDiscount(breakup);
		const inventoryDiscount = getInventoryDiscount(breakup);
		const priceSaved = getPriceSaved(breakup);
		const discountAsString = Gen.formatPrice(promoCodeDiscount, currency);
		const priceSavedAsString = Gen.formatPrice(priceSaved, currency);
		const inventoryDiscountAsString = Gen.formatPrice(
			inventoryDiscount,
			currency,
		);
		const { localSymbol } = billableCurrency;
		const cashbackAmount = getCashbackAmount(breakup);
		const cashbackAsString = Gen.formatPrice(cashbackAmount, currency);
		const walletCreditsUsed = getWalletCreditsUsedForBooking(breakup);
		const walletCreditsAsString = Gen.formatPrice(
			walletCreditsUsed,
			currency,
		);
		const peopleDisplayDesc = BookingUtils.getPeopleDisplayDescription(
			booking,
		);
		const originalPrice = getOriginalPrice(breakup);
		const originalPriceAsString = Gen.formatPrice(originalPrice, currency);
		const creditAndPurchaseDiscount = Gen.formatPrice(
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
					const valueAsString = Gen.formatPrice(value, currency);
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
	const product = StateUtils.getProduct(state, id);
	const pricing = StateUtils.getPricing(state, id);
	const booking = StateUtils.getBooking(state, id);
	const user = StateUtils.getUser(state);
	const selectedDate = StateUtils.getSelectedDate(state, id);
	const selectedTime = StateUtils.getSelectedTime(state, id);
	const breakup = StateUtils.getBreakup(state, id);
	const fetchingStatus = StateUtils.getBreakupFetchingStatus(state, id);
	const host = StateUtils.getHost(state);
	const showCashbackInfo = getDomainConfig(state, ['showCashbackInfo']);
	const isDiscountedFutureProductType = StateUtils.isDiscountedFutureProductType(
		state,
	);
	return {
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
});
