import React from 'react';
import PropTypes from 'prop-types';
import { Cookies } from 'react-cookie';
import { fromJS, List, Map } from 'immutable';
import { browserHistory } from 'react-router';
import Gen from 'Utils/gen';
import { notify } from 'Utils/notify';
import SurveyModal from './surveyModal';
import PromoUtils from 'Utils/promoUtils';
import ProductUtils from 'Utils/productUtils';
import SeatmapUtils from 'Utils/seatmapUtils';
import PricingUtils from 'Utils/pricingUtils';
import BookingUtils from 'Utils/bookingUtils';
import {
	getBreakup,
	getCashbackAmount,
	getDiscount,
	getExtraChargesList,
	getBillableCurrency,
	getBillablePrice,
	getOriginalPrice,
	getPricePayable,
	getWalletCreditsUsedForBooking,
} from 'Utils/breakupUtils';
import Analytics from 'Utils/analytics';
import EnvUtils from 'Utils/envUtils';
import UrlUtils from 'Utils/urlUtils';
import ImageUtils from 'Utils/imageUtils';
import { getCustomFieldEmail } from 'Utils/userFieldUtils';
import { checkEmail } from 'Utils/validationUtils';
import { isSurveyDone, markSurveyShown } from 'Utils/surveyUtils';
import CartAbandonmentUtils from 'Utils/cartAbandonmentUtils';
import BookingRequest from 'Models/bookingRequest';
import * as BookingFlowUtils from 'Utils/bookingFlowUtils';
import { hasSeatingChart } from 'Utils/bookingFlowUtils';
import {
	BOOKING_FLOW_TYPE,
	PAYMENT_METHOD,
	PRODUCT_BOOKING_STAGE,
	PROFILE_TYPE,
	SURVEY,
	VARIANT_FLOW_TYPE,
} from 'Constants/constants';
import { getFlowType } from 'Utils/bookingFlowUtils';

export class ProductMainCheckout extends React.Component {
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
		onSetPromoCode: PropTypes.func.isRequired,
		onUserNameComplete: PropTypes.func.isRequired,
		onCardHolderNameChange: PropTypes.func.isRequired,
		onCardNumberChange: PropTypes.func.isRequired,
		onMonthChange: PropTypes.func.isRequired,
		onYearChange: PropTypes.func.isRequired,
		onCVVChange: PropTypes.func.isRequired,
		onAddressChange: PropTypes.func.isRequired,
		makeBooking: PropTypes.func,
		makeSeatmapBooking: PropTypes.func,
		availableSeatsMap: PropTypes.object,
		onContinueToPay: PropTypes.func,
		onStageChange: PropTypes.func.isRequired,
		bookingFlowStage: PropTypes.number,
		paymentGateway: PropTypes.string,
		fetchUserDetails: PropTypes.func.isRequired,
		onFetchBreakup: PropTypes.func,
		onFetchSeatmapBreakup: PropTypes.func,
		isApplePayAvailable: PropTypes.bool, // only required on mobile web
		cookies: PropTypes.instanceOf(Cookies).isRequired,
		params: PropTypes.object,
		host: PropTypes.string.isRequired,
		isBot: PropTypes.bool.isRequired,
	};

	state = {
		forceValidate: false,
		exitSurveyVisible: false,
		userSubscribed: true,
	};

	componentDidMount() {
		const { pricing } = this.props;
		this.flowType = getFlowType(pricing);
		this.sendAnalyticEvents();
		if (this.flowType === BOOKING_FLOW_TYPE.SEATMAP) {
			this.sendPageViewEvent();
			return;
		}
		this.setUserSubscriptionStatusInDataLayer();
		const { booking, location } = this.props;
		const { selectedDate, selectedTourId } = booking;
		if (!EnvUtils.isServer()) {
			if (!selectedDate) {
				browserHistory.replace(
					UrlUtils.getBookingStageUrl(
						location,
						PRODUCT_BOOKING_STAGE.SELECT,
					),
				);
			} else if (!selectedTourId) {
				browserHistory.replace(
					UrlUtils.getBookingStageUrl(
						location,
						PRODUCT_BOOKING_STAGE.VARIANT,
					),
				);
			}
		}
		const errorMessageFromURL = UrlUtils.getErrorMessageFromUrl(location);
		if (errorMessageFromURL) {
			notify.show(errorMessageFromURL, 'error', 8000);
		}
		window.addEventListener('popstate', e => {
			// If dropoff, show survey
			if (
				e.state !== null &&
				this.showSurveyOnExit &&
				!isSurveyDone(SURVEY.CHECKOUT_EXIT)
			) {
				this.setState({ exitSurveyVisible: true });
				markSurveyShown(SURVEY.CHECKOUT_EXIT);
			}
		});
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

	onSubmitCheckoutSurvey = () => {
		this.setState({ exitSurveyVisible: false });
		browserHistory.goBack();
	};

	onSkipCheckoutSurvey = () => {
		this.onSubmitCheckoutSurvey();
	};

	onCheckboxToggle = () => {
		this.setState(
			{
				userSubscribed: !this.state.userSubscribed,
			},
			this.setUserSubscriptionStatusInDataLayer,
		);
	};

	setUserSubscriptionStatusInDataLayer = () => {
		Analytics.sendVariableToDataLayer({
			name: 'userSubscribed',
			value: this.state.userSubscribed,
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
		const {
			name,
			averageRating: avgRating,
			currency,
			reviewCount,
		} = product;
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

		const billableCurrency = getBillableCurrency(breakup);
		const billablePrice = getBillablePrice(breakup);
		let billablePriceAsString = null;
		if (billableCurrency) {
			billablePriceAsString = Gen.formatPrice(
				billablePrice,
				billableCurrency,
			);
		}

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
		const peopleSelections = BookingUtils.getPeopleSelections(booking);
		const priceProfile = BookingUtils.getPriceProfile(pricing, booking);
		const pricesWithSelections = BookingUtils.getPricesWithSelections(
			priceProfile,
			peopleSelections,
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
			reviewCount,
			billableCurrency,
			billablePrice,
			billablePriceAsString,
		};
	};

	getProductImage() {
		const { product } = this.props;
		const imageUrl = ProductUtils.getPrimaryImageUrl(product);
		return ImageUtils.getImgixImageUrlFixed(imageUrl, 400, 300, 30);
	}

	getCheckoutSurveyModal() {
		return (
			<SurveyModal
				onClose={() => this.onSkipCheckoutSurvey()}
				onSubmit={() => this.onSubmitCheckoutSurvey()}
				isOpen={this.state.exitSurveyVisible}
				choiceList={[
					'I found a better deal.',
					'I was just looking around.',
					"I didn't get enough information about the experience",
					'The booking process is too long and confusing',
					"Your site didn't seem trustworthy/legitimate ",
					"It's something else ...",
				]}
				title='Oh Snap!'
				subtitle='Did we screw up? Please tell us where. '
				surveyName={SURVEY.CHECKOUT_EXIT}
			/>
		);
	}

	getBookButtonLockStatus = () =>
		this.props.booking.get('isBookButtonLocked');

	// Existed only in send page view.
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

	makeSettingsForSurvey(nextProps) {
		const { booking: nextBooking } = nextProps;
		const emailField = getCustomFieldEmail(nextBooking);
		if (
			emailField &&
			checkEmail(emailField) &&
			!this.showSurveyOnExit &&
			!isSurveyDone(SURVEY.CHECKOUT_EXIT)
		) {
			const state = { key: 'showExitSurvey' }; // state object
			history.pushState(state, 'showExitSurvey', '');
			this.showSurveyOnExit = true;
		}
	}

	sendAnalyticEvents() {
		const { booking, pricing } = this.props;
		const { id, selectedDate, selectedTime, selectedTourId } = booking;
		const { inventoryStructure } = pricing;
		const isMultiVariant = !BookingFlowUtils.isSingleVariantProduct(
			inventoryStructure,
		);
		const variantFlowType = isMultiVariant
			? VARIANT_FLOW_TYPE.MULTI_VARIANT_FLOW
			: VARIANT_FLOW_TYPE.SINGLE_VARIANT_FLOW;
		// Analytics Desktop/Mobile Events # Checkout Started: SVG and Variant Flow
		Analytics.trackEvent({
			eventName: 'Checkout Started',
			tourGroupID: id,
			date: selectedDate,
			time: selectedTime,
			variantId: selectedTourId,
			seatSelected: null,
			flowType: hasSeatingChart(pricing)
				? BOOKING_FLOW_TYPE.SVG
				: variantFlowType,
		});
	}

	sendCheckoutAnalyticEvents(profileType) {
		const { booking, pricing } = this.props;
		const {
			id,
			selectedDate,
			selectedTime,
			selectedTourId,
			selectionMap,
			groupSize,
		} = booking;
		const { inventoryStructure } = pricing;
		const isMultiVariant = !BookingFlowUtils.isSingleVariantProduct(
			inventoryStructure,
		);
		const variantFlowType = isMultiVariant
			? VARIANT_FLOW_TYPE.MULTI_VARIANT_FLOW
			: VARIANT_FLOW_TYPE.SINGLE_VARIANT_FLOW;
		// Analytics Desktop/Mobile Events # Checkout Step Completed: SVG and Variant Flow
		Analytics.trackEvent({
			eventName: 'Checkout Step Completed',
			step: 'pax',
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

	makeSeatmapBooking = callback => {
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
	};

	handlePromoCodeApply = promoObject => {
		const { booking } = this.props;
		const { id, selectedDate, selectedTime, selectedTourId } = booking;
		const promoCode = PromoUtils.getPromoCode(booking);
		// Analytics Desktop/Mobile Events # Coupon Applied : Variant/SVG Flow
		Analytics.trackEvent({
			eventName: 'Coupon Applied',
			tourGroupID: id,
			date: selectedDate,
			time: selectedTime,
			variantId: selectedTourId,
			couponCode: promoCode,
		});
		this.props.onPromoCodeApply(promoObject);
	};

	checkAndEnableAbandonmentTracker = ({ booking }) => {
		// Enable tracker, if not already enabled, valid phone number and email.
		if (
			!CartAbandonmentUtils.isTrackerAlreadyEnabled() &&
			CartAbandonmentUtils.isSufficientDetailsPresent(booking)
		) {
			CartAbandonmentUtils.reportUserForTracking(booking);
			CartAbandonmentUtils.markTrackerEnabled();
		}
	};

	makeBooking = (callback, paymentMethod = PAYMENT_METHOD.CARD) => {
		const {
			product,
			pricing,
			booking,
			paymentCard,
			user,
			paymentGateway,
			makeBooking,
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
				paymentMethod,
			}),
		);
		return makeBooking(bookingRequest, callback);
	};

	componentName = 'product-checkout-page';
}
