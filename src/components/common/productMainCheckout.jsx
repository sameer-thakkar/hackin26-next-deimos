import React from 'react';
import PropTypes from 'prop-types';
import { fromJS, List, Map } from 'immutable';
import Router from 'next/router';
import { formatPrice } from 'Utils/gen';
import SurveyModal from './surveyModal';
import {
	getAddressAsString,
	getPrimaryImageUrl,
	getTourCityCode,
} from 'Utils/productUtils';
import { getSeatDetails } from 'Utils/seatmapUtils';
import { getMinMaxPax } from 'Utils/pricingUtils';
import {
	getCustomerEmail,
	getPeopleSelections,
	getPriceProfile,
	getPricesWithSelections,
	getScheduleInfo,
	getSelectedInventory,
	getSlotDescription,
	getTicketDescription,
	getTotalPassengersFromBooking,
} from 'Utils/bookingUtils';
import {
	getBillableCurrency,
	getBillablePrice,
	getBreakup,
	getCashbackAmount,
	getDiscount,
	getExtraChargesList,
	getOriginalPrice,
	getPricePayable,
	getRetailPriceInUSD,
	getWalletCreditsUsedForBooking,
} from 'Utils/breakupUtils';
import {
	sendVariableToDataLayer,
	trackEvent,
	trackPageView,
} from 'Utils/analytics';
import { getImgixImageUrlFixed } from 'Utils/imageUtils';
import { getCustomFieldEmail } from 'Utils/userFieldUtils';
import { checkEmail } from 'Utils/validationUtils';
import { isSurveyDone, markSurveyShown } from 'Utils/surveyUtils';
import BookingRequest from 'Models/bookingRequest';
import {
	getAnalyticsFlowType,
	getBookButtonText,
	getFlowType,
} from 'Utils/bookingFlowUtils';
import {
	BOOKING_FLOW_TYPE,
	PAGE_TYPE,
	PAYMENT_METHOD,
	PROFILE_TYPE,
	SURVEY,
} from 'Constants/constants';
import LP from 'Components/common/localizedTags/localizedParagraph';
import { strings } from 'Constants/strings';
import Conditional from 'Components/common/conditional';
import PaymentMethodSelection from 'Components/mobile/paymentMethodSelection';
import BookingPaymentDetails from 'Components/mobile/bookingPaymentDetails';
import { TrustElementSvg } from 'Assets/svg/boosters';
import CheckoutFootnote from 'Components/common/checkoutFootnote';
import { getCancellationInsuranceTours } from 'Utils/variantUtils';
import {
	computeDaysTillExperience,
	experienceDateTimeToUTC,
} from 'Utils/dateUtils';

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
		paymentGatewayCode: PropTypes.string,
		paymentGatewayType: PropTypes.string,
		paymentGatewayKey: PropTypes.string,
		paymentMethodsInfo: PropTypes.array,
		customPaymentFieldValues: PropTypes.object,
		onSettingCustomPaymentFieldValue: PropTypes.func.isRequired,
		fetchUserDetails: PropTypes.func.isRequired,
		onFetchBreakup: PropTypes.func,
		onFetchSeatmapBreakup: PropTypes.func,
		isApplePayAvailable: PropTypes.bool, // only required on mobile web
		cookies: PropTypes.object.isRequired,
		params: PropTypes.object,
		host: PropTypes.string.isRequired,
		isBot: PropTypes.bool.isRequired,
		productTags: PropTypes.array,
		isSelfCreditProduct: PropTypes.bool,
		isGiftCreditProduct: PropTypes.bool,
		geolocationCurrency: PropTypes.string,
	};

	state = {
		forceValidate: false,
		exitSurveyVisible: false,
		userSubscribed: false,
		checkoutStarted: false,
		paymentMethod: null,
		showBookButton: true,
	};

	componentDidMount() {
		const { pricing, paymentMethodsInfo, geolocationCurrency } = this.props;
		const { paymentMethod } = this.state;
		let isEUCountry = false;
		this.flowType = getFlowType(pricing);
		const analyticsFlowType = getAnalyticsFlowType(pricing);
		trackPageView({
			pageType: PAGE_TYPE.CHECKOUT,
			'Flow Type': analyticsFlowType,
		});
		if (!paymentMethod && paymentMethodsInfo) {
			this.setState({
				paymentMethod:
					paymentMethodsInfo[0]?.paymentMethod || PAYMENT_METHOD.CARD,
			});
		}
		if (geolocationCurrency) {
			isEUCountry =
				geolocationCurrency === 'EUR' || geolocationCurrency === 'GBP';
			this.setState(
				{ userSubscribed: !isEUCountry },
				this.setUserSubscriptionStatus,
			);
		} else {
			this.setUserSubscriptionStatus();
		}
		if (this.flowType === BOOKING_FLOW_TYPE.SEATMAP) {
			return;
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
		Router.back();
	};

	onPersonSelectionChange = selectionMap => {
		const {
			onPeopleChange,
			booking: { groupSize },
			pricing: { tourMap },
		} = this.props;
		const cancellationInsuranceTours = getCancellationInsuranceTours(
			tourMap,
		);
		onPeopleChange({
			selectionMap,
			groupSize,
			preserveOtherQuery:
				cancellationInsuranceTours &&
				cancellationInsuranceTours.length > 0,
		});
	};

	onGroupSizeChange = groupSize => {
		const {
			onPeopleChange,
			booking,
			pricing: { tourMap },
		} = this.props;
		const cancellationInsuranceTours = getCancellationInsuranceTours(
			tourMap,
		);
		onPeopleChange({
			selectionMap: booking.get('selectionMap'),
			groupSize,
			preserveOtherQuery:
				cancellationInsuranceTours &&
				cancellationInsuranceTours.length > 0,
		});
	};

	onSubmitCheckoutSurvey = () => {
		this.setState({ exitSurveyVisible: false });
		Router.back();
	};

	onSkipCheckoutSurvey = () => {
		this.onSubmitCheckoutSurvey();
	};

	onCheckboxToggle = () => {
		this.setState(
			{
				userSubscribed: !this.state.userSubscribed,
			},
			this.setUserSubscriptionStatus,
		);
	};

	setUserSubscriptionStatus = () => {
		const { userSubscribed } = this.state;
		sendVariableToDataLayer({
			name: 'userSubscribed',
			value: userSubscribed,
		});
	};

	sendBookButtonClickedEvent = () => {
		const {
			pricing,
			product: { id },
		} = this.props;
		const { userSubscribed } = this.state;
		const flowType = getAnalyticsFlowType(pricing);
		trackEvent({
			eventName: 'Book Button Clicked',
			'User Subscribed': userSubscribed,
			'Tour Group ID': id,
			'Flow Type': flowType,
		});
	};

	toggleBookButton = () => {
		this.setState({ showBookButton: !this.state.showBookButton });
	};

	getProcessedData = () => {
		const {
			product,
			pricing,
			booking,
			productTags,
			isSelfCreditProduct,
			isGiftCreditProduct,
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
			billablePriceAsString = formatPrice(
				billablePrice,
				billableCurrency,
			);
		}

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
		const peopleSelections = getPeopleSelections(booking);
		const priceProfile = getPriceProfile(pricing, booking);
		const pricesWithSelections = getPricesWithSelections(
			priceProfile,
			peopleSelections,
		);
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
			product,
			selectedTourId,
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
			productTags,
			isSelfCreditProduct,
			isGiftCreditProduct,
		};
	};

	getProductImage() {
		const { product } = this.props;
		const imageUrl = getPrimaryImageUrl(product);
		return getImgixImageUrlFixed(imageUrl, 400, 300, 30);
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

	getPaymentSection = () => {
		const {
			host,
			isGiftCreditProduct,
			isSelfCreditProduct,
			productTags,
			paymentMethodsInfo,
			onSettingCustomPaymentFieldValue,
			customPaymentFieldValues,
		} = this.props;
		const { forceValidate, paymentMethod, userSubscribed } = this.state;
		return (
			<div className='payment-section-wrapper'>
				<LP id='payment-details-title' className='sub-title'>
					{strings.PMPCMN_ENTER_PAYMENT_DETAILS}
				</LP>
				<Conditional if={paymentMethodsInfo?.length > 1}>
					<PaymentMethodSelection
						selectedPaymentMethod={paymentMethod}
						onChange={paymentMethod =>
							this.setState({
								paymentMethod,
								forceValidate: false,
							})
						}
						paymentMethodsInfo={paymentMethodsInfo}
						setFieldValue={onSettingCustomPaymentFieldValue}
						customFieldValues={customPaymentFieldValues}
						forceValidate={forceValidate}
						toggleBookButton={this.toggleBookButton}
					/>
				</Conditional>
				<Conditional if={paymentMethod === PAYMENT_METHOD.CARD}>
					<BookingPaymentDetails />
				</Conditional>
				<div className='booking-payment-trust-wrapper'>
					<TrustElementSvg className='trust-element-svg' />
					<LP className='booking-payment-trust fs-15'>
						{strings.CVRB.TRUST_ELEMENT}
					</LP>
				</div>
				<CheckoutFootnote
					onCheckboxToggle={this.onCheckboxToggle}
					host={host}
					checkboxState={userSubscribed}
					productTags={productTags}
					isGiftCreditProduct={isGiftCreditProduct}
					isSelfCreditProduct={isSelfCreditProduct}
					bookButtonText={getBookButtonText(
						this.props.paymentMethodsInfo,
						this.state.paymentMethod,
					)}
				/>
			</div>
		);
	};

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

	sendCheckoutStartedEvent = () => {
		const { booking, pricing, citiesMap, product } = this.props;
		const { profileType } = this.getProcessedData();
		const { id, selectedDate, selectedTime } = booking;
		const cartValue = getRetailPriceInUSD(getBreakup(booking));
		const timeZone = citiesMap.getIn([
			getTourCityCode(product),
			'timeZone',
		]);
		trackEvent({
			eventName: 'Checkout Started',
			'Tour Group ID': id,
			'Is Group': profileType === PROFILE_TYPE.PER_GROUP,
			'Lead Time Days': computeDaysTillExperience(selectedDate, timeZone),
			'Flow Type': getAnalyticsFlowType(pricing),
			'Cart Value': cartValue,
			'Experience Date Time': experienceDateTimeToUTC({
				dateStr: selectedDate,
				timeStr: selectedTime,
				originalTimezone: timeZone,
				targetTimezone: 'UTC',
			}),
		});
	};

	makeSeatmapBooking = callback => {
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
	};

	handlePromoCodeApply = promoObject => {
		const { onPromoCodeApply } = this.props;
		onPromoCodeApply(promoObject);
	};

	makeBooking = callback => {
		const {
			product,
			pricing,
			booking,
			paymentCard,
			user,
			paymentGatewayCode,
			paymentGatewayType,
			paymentGatewayKey,
			makeBooking,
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
		return makeBooking(bookingRequest, callback);
	};
}
