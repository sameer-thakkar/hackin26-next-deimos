import React from 'react';
import PropTypes from 'prop-types';
import { fromJS, List, Map } from 'immutable';
import { browserHistory } from 'react-router';
import { Cookies } from 'react-cookie';
import Gen from 'Utils/gen';
import BookingUtils from 'Utils/bookingUtils';
import {
	getBreakup,
	getCashbackAmount,
	getDiscount,
	getExtraChargesList,
	getOriginalPrice,
	getPricePayable,
	getWalletCreditsUsedForBooking,
} from 'Utils/breakupUtils';
import ProductUtils from 'Utils/productUtils';
import PricingUtils from 'Utils/pricingUtils';
import SeatmapUtils from 'Utils/seatmapUtils';
import PromoUtils from 'Utils/promoUtils';
import Analytics from 'Utils/analytics';
import ImageUtils from 'Utils/imageUtils';
import BookingRequest from 'Models/bookingRequest';
import { BOOKING_FLOW_TYPE } from 'Constants/constants';
import { getErrorMessageFromUrl } from 'Utils/urlUtils';
import { notify } from 'Components/core/common/notify';

export class SeatmapCheckout extends React.PureComponent {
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
		paymentGateway: PropTypes.string,
		fetchUserDetails: PropTypes.func.isRequired,
		onFetchSeatmapBreakup: PropTypes.func.isRequired,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
		host: PropTypes.string.isRequired,
	};

	constructor(props) {
		super(props);
		this.state = {
			forceValidate: false,
		};
	}

	componentDidMount() {
		this.sendPageViewEvent();
		this.sendAnalyticEvents();
		const errorMessageFromURL = getErrorMessageFromUrl(this.props.location);
		if (errorMessageFromURL) {
			notify.show(errorMessageFromURL, 'error', 8000);
		}
	}

	onEditClick = () => {
		browserHistory.goBack();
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
		const address = ProductUtils.getAddressAsString(product);
		const slotDesc = BookingUtils.getSlotDescription(booking, pricing);
		const ticketDesc = BookingUtils.getTicketDescription(booking, pricing);
		const scheduleInfo = BookingUtils.getScheduleInfo(booking, pricing);
		const walletCreditsUsed = getWalletCreditsUsedForBooking(breakup) || 0;
		const totalPrice =
			getOriginalPrice(breakup) || pricePayableClientCurrencyAmount;
		const pricePayable =
			getPricePayable(breakup) || pricePayableClientCurrencyAmount;
		const priceProfile = BookingUtils.getPriceProfile(pricing, booking);
		const pricesWithSelections = SeatmapUtils.getPricesWithSelections(
			booking,
		);
		const priceAsString = Gen.formatPrice(totalPrice, currency);
		const pricePayableAsString = Gen.formatPrice(pricePayable, currency);
		const {
			type: profileType,
			persons: finalProfilePersons,
			groups: finalProfileGroups,
		} = priceProfile;
		const inventory = BookingUtils.getSelectedInventory(pricing, booking);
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
		const {
			maxPax: maxNumber,
			minPax: minNumber,
		} = PricingUtils.getMinMaxPax(inventory, pricing, cookies);
		const cashbackAmount = getCashbackAmount(breakup) || totalCashback;
		const cashbackAmountAsString = Gen.formatPrice(
			cashbackAmount,
			currency,
		);
		const extraChargesList = getExtraChargesList(breakup) || new List();
		if (availableSeatsMap && availableSeatsMap.has(selectedDate)) {
			this.comment = SeatmapUtils.getSeatDetails({
				availableSeatsMap,
				nPeople: BookingUtils.getTotalPassengersFromBooking(booking),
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

	getProductImage() {
		const { product } = this.props;
		const imageUrl = ProductUtils.getPrimaryImageUrl(product);
		return ImageUtils.getImgixImageUrlFixed(imageUrl, 400, 300, 30);
	}

	getBookButtonLockStatus = () =>
		this.props.booking.get('isBookButtonLocked');

	sendPageViewEvent() {
		const { id, name } = this.props.product;
		Analytics.sendPageView({
			pageType: Analytics.PageTypes.CHECKOUT_SCREEN,
			properties: {
				productId: id,
				productName: name,
			},
		});
	}

	sendAnalyticEvents() {
		const {
			id,
			selectedDate,
			selectedTime,
			seatMapInfo,
		} = this.props.booking;
		const structuredSeatsSelected = SeatmapUtils.getStructuredSelectedSeats(
			seatMapInfo,
		);
		// const groupedSeatsSelected = AnalyticsUtils.getGroupedSelectedSeats(structuredSeatsSelected);
		// Analytics Desktop/Mobile Events # Checkout Started: SeatMap Flow
		Analytics.trackEvent({
			eventName: 'Checkout Started',
			tourGroupID: id,
			date: selectedDate,
			time: selectedTime,
			variantId: null,
			seatSelected: structuredSeatsSelected,
			flowType: BOOKING_FLOW_TYPE.SEATMAP,
		});
	}

	handlePromoCodeApply = promoObject => {
		const { booking, onPromoCodeApply } = this.props;
		const { id, selectedDate, selectedTime, selectedTourId } = booking;
		const promoCode = PromoUtils.getPromoCode(booking);
		// Analytics Desktop/Mobile Events # Coupon Applied : SeatMap
		Analytics.trackEvent({
			eventName: 'Coupon Applied',
			tourGroupID: id,
			date: selectedDate,
			time: selectedTime,
			variantId: selectedTourId,
			couponCode: promoCode,
		});
		onPromoCodeApply(promoObject);
	};

	makeSeatmapBooking(callback) {
		const {
			product,
			pricing,
			booking,
			paymentCard,
			user,
			paymentGateway,
			makeSeatmapBooking,
		} = this.props;
		const { id } = product;
		const bookingRequest = new BookingRequest(
			fromJS({
				id,
				product,
				pricing,
				booking,
				paymentCard,
				customerEmail: BookingUtils.getCustomerEmail(user, booking),
				comment: this.comment,
				paymentGateway,
			}),
		);
		return makeSeatmapBooking(bookingRequest, callback);
	}

	componentName = 'product-checkout-page';
}
