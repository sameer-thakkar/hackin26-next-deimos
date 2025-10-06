import { Component } from 'react';
// eslint-disable-next-line import/no-named-as-default
import Router from 'next/router';
import type { TSavedCard } from 'src/types/pricing';

import CheckoutPaymentFieldsWrapper from 'Components/common/paymentFields/checkoutPaymentFieldsWrapper';
import BookingPaymentDetails from 'Components/mobile/bookingPaymentDetails';

import {
	doesCurrentTimeslotHaveLikelyToSellOutBooster,
	doesCurrentTimeslotHaveTicketsRemainingBooster,
} from 'Hooks/useScarcityBoosters';
import {
	sendVariableToDataLayer,
	trackEvent,
	trackPageView,
} from 'Utils/analytics';
import { getAnalyticsFlowType, isComboVariant } from 'Utils/bookingFlowUtils';
import {
	getCustomerEmail,
	getPriceProfile,
	getPricesWithSelections,
	getScheduleInfo,
	getSelectedInventory,
	getSelectSlotDateTimeString,
	getTicketDescription,
	getTotalGuestCount,
	getTotalGuestTypeCount,
	getTotalPassengersFromBooking,
} from 'Utils/bookingUtils';
import {
	getBillableCurrency,
	getBillablePrice,
	getCashbackAmount,
	getCurrency,
	getDiscount,
	getExtraChargesList,
	getOriginalPrice,
	getPricePayable,
	getRetailPriceInUSD,
	getUserBillableCurrency,
	getUserBillablePrice,
	getUserBillablePriceV2,
	getWalletCreditsUsedForBooking,
} from 'Utils/breakupUtils';
import {
	computeDaysTillExperience,
	experienceDateTimeToUTC,
} from 'Utils/dateUtils';
import { debounce, formatPrice } from 'Utils/gen';
import { getHostPrimaryDomainName } from 'Utils/hostUtils';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
import { error } from 'Utils/logUtils';
import type { TSupportedPaymentMethods } from 'Utils/mappedProps';
import {
	checkWhichPaymentMethod,
	getGooglePayClient,
	getGooglePayTokenizationSpecifications,
	getPaymentGatewayCredentials,
	getPaymentMethodInfo,
	hasRedirectedFromPaymentFlow,
	identifyCardProvider,
	validateApplePayMerchant,
} from 'Utils/paymentUtils';
import { getTour } from 'Utils/pricingUtils';
import {
	getAddressAsString,
	getTourCityCode,
	getTourCountryCode,
} from 'Utils/productUtils';
import {
	getRecaptchaToken,
	isRecaptchaEnabledTGID,
} from 'Utils/recaptchaUtils';
import { getSeatDetails } from 'Utils/seatmapUtils';
import { isSurveyDone, markSurveyShown } from 'Utils/surveyUtils';
import { isFreeGuidedTour } from 'Utils/tourUtils';
import {
	getQueryFromURLByName,
	getRedirectResultFromUrl,
	getSecureIdFromUrl,
} from 'Utils/urlUtils';

import type { TExternalPaymentSourceInfo } from 'Thunks/booking';
import type { PaxTypes } from 'ReduxTypes/paxStore';

import {
	ANALYTICS_PROPERTIES,
	SELECTED_PAYMENT_TIME_OPTIONS,
	TRIGGERED_BY,
} from 'Constants/analytics';
import type {
	TExpressCheckoutOptions,
	TPaymentGatewayType,
} from 'Constants/constants';
import {
	APPLE_PAY,
	BOOKING_FLOW_TYPE,
	COUNTRY_CODES,
	EXPRESS_CHECKOUT_OPTIONS,
	GOOGLE_PAY,
	PAGE_TYPE,
	PAYMENT_GATEWAY_TYPE,
	PAYMENT_METHOD,
	PROFILE_TYPE,
	QUERY_PARAM,
	SURVEY,
	THREE_DS_REDIRECT_TYPE,
} from 'Constants/constants';

import AdyenPaymentFields from './paymentFields/adyenPaymentFields';
import type { TPaymentCard } from './paymentFields/interface';
import type { TOnSelectPaymentMethodProps } from './paymentMethods/multiPaymentMethodSelection';
import MultiPaymentMethodSelection from './paymentMethods/multiPaymentMethodSelection';
import { AffirmPromotionalMessages } from './affirmPromotionalMessages';

type Props = {
	lang?: string;
	product?: any;
	pricing?: any;
	breakup?: any;
	isFetchingBreakup?: boolean;
	booking?: any;
	location?: any;
	currentCity?: any;
	user?: any;
	paymentCard: TPaymentCard;
	isUserFieldsRevampExperiment?: boolean;
	onDateChange: (...args: any[]) => any;
	onPeopleChange: (...args: any[]) => any;
	onUserDetailsChange: (...args: any[]) => any;
	onPromoCodeApply: (...args: any[]) => any;
	onPromoCodeInputChange: (...args: any[]) => any;
	onSetPromoCode: (...args: any[]) => any;
	onUserNameComplete: (...args: any[]) => any;
	onCardHolderNameChange: (...args: any[]) => any;
	onCardNumberChange: (...args: any[]) => any;
	onCardFirst6Change: (...args: any[]) => any;
	onCardLast4Change: (...args: any[]) => any;
	onCardBinChange: (cardBin: string) => void;
	onMonthChange: (...args: any[]) => any;
	onYearChange: (...args: any[]) => any;
	onCVVChange: (...args: any[]) => any;
	changeEncryptedCardDetails: ({
		encryptedFieldName,
		encryptedFieldValue,
	}: {
		encryptedFieldName: string;
		encryptedFieldValue: string;
	}) => void;
	setCardValidity: (...args: any[]) => any;
	setCheckoutPaymentFieldValidities: (...args: any[]) => any;
	onAddressChange: (...args: any[]) => any;
	makeBooking: (...args: any[]) => any;
	availableSeatsMap?: any;
	onContinueToPay?: (...args: any[]) => any;
	onStageChange: (...args: any[]) => any;
	setPaymentError: (...args: any[]) => any;
	bookingFlowStage?: number;
	supportedPaymentMethods?: TSupportedPaymentMethods;
	paymentGatewayCredentials?: any;
	customPaymentFieldValues?: any;
	isCardCurrencyChargeEnabled: boolean;
	onSettingCustomPaymentFieldValue?: (...args: any[]) => any;
	setCustomFieldValidationError?: ({
		id,
		customFieldValidationError,
	}: {
		id: string;
		customFieldValidationError: boolean;
	}) => void;
	fetchUserDetails?: (...args: any[]) => any;
	onFetchBreakup: (...args: any[]) => any;
	onFetchSeatmapBreakup: (...args: any[]) => any;
	onFetchCheckoutMetadata: (...args: any[]) => any;
	resetBookingStatus: (id: string) => void;
	cookies?: any;
	params?: any;
	host?: string;
	isBot?: boolean;
	productTags?: any[];
	currencies?: any;
	hsid: string;
	shouldFetchBreakup?: boolean;
	onValidateBookingLivePriceBreakup: ({
		booking,
		pricing,
		product,
	}: {
		booking: any;
		pricing: any;
		product: any;
	}) => Promise<{ priceDelta: number }>;
	livePricingReady?: boolean;
	flowType: string;
	numberOfBookingTGIDs: number;
	citiesMap?: any;
	savedCards?: TSavedCard[];
	isCancellableTourId?: boolean;
	paxTypes?: PaxTypes;
	isCheckoutFlowSDKEnabledForCard?: boolean;
};

export type TGetBookingRequestReturn = {
	id: any;
	product: any;
	pricing: any;
	booking: any;
	paymentCard: TPaymentCard;
	customerEmail: any;
	comment: string;
	paymentGateway?: string;
	paymentGatewayType?: TPaymentGatewayType;
	publicKey: any;
	paymentMethod: null;
	externalPaymentSourceInfo: TExternalPaymentSourceInfo | null;
	subscriptions: {
		whatsApp: boolean;
	};
	savedCardId?: string;
};

type State = any;

export class ProductMainCheckout extends Component<Props, State> {
	// Track component mount time for load time measurement (initialized in componentDidMount)
	componentMountTimeRef!: number;

	state = {
		forceValidate: false,
		exitSurveyVisible: false,
		userSubscribed: true,
		checkoutStarted: false,
		paymentMethod: null,
		showBookButton: true,
		isBroadwaySessionExpired: undefined,
		livePricingReady: false,
		showLivePricePopup: false,
		showPriceChangeStrip: false,
		showLoader: true,
		isTimeUpTracked: false,
		livePriceCheckInProgress: false,
		isReserveNowPayLaterDisabled: false,
		savedCardDetails: {
			savedCardId: undefined,
			tokenizedCvv: '',
			isCvvRequired: false,
			cardScheme: '',
			cardBin: '',
		},
		hasSentCheckoutStartedForSavedCards: false,
		checkoutStartedLoadTime: undefined,
	};

	componentDidMount() {
		// Initialize component mount time when component actually mounts
		this.componentMountTimeRef = performance.now();
		const {
			pricing,
			product,
			supportedPaymentMethods,
			booking,
			citiesMap,
			location,
			user,
			savedCards,
		} = this.props;

		const { paymentMethod } = this.state;
		const {
			selectedVariantId,
			id: bookingProductId,
			selectedDate,
			selectedTime,
			selectedTourId,
		} = booking;

		const { id, name: productName } = product;
		(this as any).isCombo = isComboVariant(pricing, selectedVariantId);
		const { profileType } = this.getProcessedData();
		const timeZone = citiesMap?.[getTourCityCode(product)]?.timeZone;

		const analyticsFlowType = getAnalyticsFlowType(product);
		const shouldTrackPageView = !hasRedirectedFromPaymentFlow(location);
		const paxCount = getTotalGuestCount(booking);
		const paxTypeCount = getTotalGuestTypeCount(booking);

		if (shouldTrackPageView) {
			trackPageView({
				pageType: PAGE_TYPE.CHECKOUT,
				[ANALYTICS_PROPERTIES.IS_GROUP]:
					profileType === PROFILE_TYPE.PER_GROUP,
				[ANALYTICS_PROPERTIES.LEAD_TIME_DAYS]:
					computeDaysTillExperience(selectedDate, timeZone),
				[ANALYTICS_PROPERTIES.FLOW_TYPE]: analyticsFlowType,
				[ANALYTICS_PROPERTIES.EXPERIENCE_NAME]: productName,
				[ANALYTICS_PROPERTIES.TOUR_ID]: selectedTourId,
				[ANALYTICS_PROPERTIES.VARIANT_ID]: selectedVariantId,
				[ANALYTICS_PROPERTIES.PAX_COUNT]: paxCount,
				[ANALYTICS_PROPERTIES.PAX_TYPE]: paxTypeCount,
				'Tour Group ID': bookingProductId,
				'Experience Date Time': experienceDateTimeToUTC({
					dateStr: selectedDate,
					timeStr: selectedTime,
					originalTimezone: timeZone,
					targetTimezone: 'UTC',
				}),
			});
		}

		const isSavedCardPresent =
			savedCards?.length &&
			!!supportedPaymentMethods?.some(
				(method: any) =>
					method.paymentMethod === PAYMENT_METHOD.CARD &&
					method?.metadata?.saveCardEnabled,
			) &&
			!!user;

		if (
			!paymentMethod &&
			supportedPaymentMethods &&
			EXPRESS_CHECKOUT_OPTIONS.includes(
				supportedPaymentMethods[0]
					?.paymentMethod as TExpressCheckoutOptions,
			) &&
			!isSavedCardPresent
		) {
			const selectedPaymentMethod =
				supportedPaymentMethods[0]?.paymentMethod;

			this.setState(
				{
					paymentMethod: selectedPaymentMethod,
				},
				() => {
					this.sendPaymentSelectedEvent(
						selectedPaymentMethod,
						supportedPaymentMethods,
						TRIGGERED_BY.AUTOMATIC,
					);
				},
			);
		}

		this.setUserSubscriptionStatus();

		if (product?.flowType === BOOKING_FLOW_TYPE.SEATMAP) {
			return;
		}

		window.addEventListener('popstate', e => {
			// If dropoff, show survey
			if (
				e.state !== null &&
				(this as any).showSurveyOnExit &&
				!isSurveyDone(SURVEY.CHECKOUT_EXIT)
			) {
				this.setState({ exitSurveyVisible: true });
				markSurveyShown(SURVEY.CHECKOUT_EXIT);
			}
			// in case of back button clicked, track the event
			trackEvent({
				eventName: 'Back Button Clicked On Checkout Page',
				'Tour Group ID': Number(id),
			});
		});
	}

	onEditClick = () => {
		Router.back();
	};

	onPersonSelectionChange = (selectionMap: any) => {
		const {
			onPeopleChange,
			booking: { groupSize },
		} = this.props;
		onPeopleChange({
			selectionMap,
			groupSize,
		});
	};

	onGroupSizeChange = (groupSize: any) => {
		const { onPeopleChange, booking } = this.props;
		onPeopleChange({
			selectionMap: booking?.selectionMap,
			groupSize,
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

	sendBookButtonClickedEvent = ({
		isValid,
		position = 'Checkout Form',
	}: {
		isValid: boolean;
		position?: string;
	}) => {
		const {
			product,
			supportedPaymentMethods,
			numberOfBookingTGIDs = 0,
			pricing,
			booking,
			isCancellableTourId,
			paymentCard: { saveCardCheckboxState },
			isCheckoutFlowSDKEnabledForCard,
		} = this.props;
		const { id } = product;
		const { paymentMethod, userSubscribed, savedCardDetails } = this.state;
		const flowType = getAnalyticsFlowType(product);
		const isFGT = isFreeGuidedTour(String(id), booking?.selectedTourId);
		const paymentMethodInfo = getPaymentMethodInfo({
			supportedPaymentMethods,
			paymentMethod,
		});

		const { selectedDate, selectedTime, selectedTourId } = booking;
		const currentTimeslotHasLikelyToSellOutBooster =
			doesCurrentTimeslotHaveLikelyToSellOutBooster({
				pricing,
				selectedDate,
				selectedTourId,
				selectedTime,
			});

		const { shouldShowTicketsRemainingBooster, remaining } =
			doesCurrentTimeslotHaveTicketsRemainingBooster({
				pricing,
				selectedDate,
				selectedTourId,
				selectedTime,
			});
		const inventory = getSelectedInventory(pricing, booking);

		const scarcityBoostersProperties: Record<string, string | number> = {};
		if (currentTimeslotHasLikelyToSellOutBooster) {
			scarcityBoostersProperties[
				ANALYTICS_PROPERTIES.SCARCITY_BOOSTER_TYPE
			] = 'Global Booster';
		}

		if (shouldShowTicketsRemainingBooster) {
			scarcityBoostersProperties[ANALYTICS_PROPERTIES.TICKETS_LEFT] =
				remaining;
			scarcityBoostersProperties[
				ANALYTICS_PROPERTIES.TICKETS_LEFT_BOOSTER_TYPE
			] =
				inventory?.paxAvailability?.length <= 1
					? 'Global Booster'
					: 'Pax Booster';
		}

		const isFlexibleCancellationProduct =
			!!product?.insuranceConfigs?.length;

		trackEvent({
			eventName: 'Confirm & Pay Clicked',
			'User Subscribed': userSubscribed,
			'Tour Group ID': id,
			'Flow Type': flowType,
			'Details Valid': isValid,
			'Payment Method': savedCardDetails?.savedCardId
				? 'SAVED_CARD'
				: paymentMethod,
			'Payment Attempt': 'Original',
			'Is BNPL Variant': isCancellableTourId,
			[ANALYTICS_PROPERTIES.POSITION]: position,
			[ANALYTICS_PROPERTIES.PAYMENT_GATEWAY_TYPE]:
				paymentMethodInfo?.paymentGatewayType,
			[ANALYTICS_PROPERTIES.PAYMENT_GATEWAY]:
				paymentMethodInfo?.paymentGateway,
			[ANALYTICS_PROPERTIES.SELECTED_PAYMENT_TIME]:
				booking?.isReserveNowPayLaterSelected
					? SELECTED_PAYMENT_TIME_OPTIONS.RNPL
					: SELECTED_PAYMENT_TIME_OPTIONS.PAY_NOW,
			[ANALYTICS_PROPERTIES.NUMBER_OF_TGID_IN_CART]: numberOfBookingTGIDs,
			[ANALYTICS_PROPERTIES.HAS_FREE_GT]: isFGT,
			...scarcityBoostersProperties,

			...(isFlexibleCancellationProduct
				? {
						[ANALYTICS_PROPERTIES.FLEXIBLE_CANCELLATION]:
							booking.flexiCancellationOptIn ? 'True' : 'False',
				  }
				: {}),

			[ANALYTICS_PROPERTIES.SAVED_CARD.SAVE_CARD_ATTEMPTED]:
				saveCardCheckboxState ? 'True' : 'False',

			...(paymentMethodInfo?.paymentMethod === PAYMENT_METHOD.CARD &&
				paymentMethodInfo?.paymentGatewayType ===
					PAYMENT_GATEWAY_TYPE.CHECKOUT && {
					[ANALYTICS_PROPERTIES.PAYMENT_SDK_TYPE]:
						isCheckoutFlowSDKEnabledForCard ? 'Flows' : 'Frames',
				}),
		});
	};

	toggleBookButton = () => {
		const { showBookButton } = this.state;
		this.setState({ showBookButton: !showBookButton });
	};

	handlePostRedirectionLoadingState = (location: any) => {
		const { showLoader } = this.state;
		const secureId = getSecureIdFromUrl(location);
		const redirectResult = getRedirectResultFromUrl(location);
		const redirectType = getQueryFromURLByName(
			location,
			QUERY_PARAM.REDIRECT,
		);
		const ckoSessionId = getQueryFromURLByName(
			location,
			QUERY_PARAM.CKO_SESSION_ID,
		);

		const hasAdyenRedirectParams =
			redirectType === THREE_DS_REDIRECT_TYPE.FAILURE &&
			!!secureId &&
			!!redirectResult;
		const hasCheckoutRedirectParams =
			redirectType === THREE_DS_REDIRECT_TYPE.FAILURE &&
			!!secureId &&
			!!ckoSessionId;

		if (
			!hasAdyenRedirectParams &&
			!hasCheckoutRedirectParams &&
			showLoader
		) {
			this.setState({ showLoader: false });
		}
	};

	renderAffirmPromotionalMessage = ({ isMobile }: { isMobile?: boolean }) => {
		const { supportedPaymentMethods, paymentGatewayCredentials } =
			this.props;

		const { paymentGateway, metadata } =
			getPaymentMethodInfo({
				supportedPaymentMethods,
				paymentMethod: PAYMENT_METHOD.AFFIRM,
			}) ?? {};

		const { scriptUrl: affirmScript } = metadata ?? {};
		const { billablePrice } = this.getProcessedData();

		const { affirmPublicKey } = getPaymentGatewayCredentials({
			paymentGatewayCredentials,
			paymentGateway,
		});

		return (
			<AffirmPromotionalMessages
				amount={billablePrice}
				affirmPublicKey={affirmPublicKey}
				affirmScript={affirmScript ?? ''}
				isMobile={isMobile}
				supportedPaymentMethods={supportedPaymentMethods}
			/>
		);
	};

	getProcessedData = () => {
		const {
			product,
			pricing,
			booking,
			productTags,
			availableSeatsMap,
			breakup,
			currencies,
			paxTypes,
			citiesMap,
			currentCity,
		} = this.props;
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
			selectionMap = {},
			groupSize = 0,
		} = booking;
		const { totalCashback, pricePayableClientCurrencyAmount } =
			bookingResponse;

		let billableCurrency = getBillableCurrency(breakup);
		let billablePrice = getBillablePrice(breakup);
		const userBillableCurrencyCode = getUserBillableCurrency(breakup);

		let billablePriceAsString = null;
		if (currency?.code !== userBillableCurrencyCode) {
			// If user billable currency is different from client currency,
			// show user billable currency and price
			billablePrice = getUserBillablePrice(breakup);
			billableCurrency =
				currencies?.currenciesMap?.[userBillableCurrencyCode];
			billablePriceAsString = formatPrice(
				billablePrice,
				billableCurrency,
			);
		} else if (billableCurrency) {
			// Otherwise show default billable currency and price
			billablePriceAsString = formatPrice(
				billablePrice,
				billableCurrency,
			);
		}
		const promoCodeDiscount = getDiscount(breakup) || 0;
		const address = getAddressAsString(product);
		const slotDesc = getSelectSlotDateTimeString(booking, pricing);
		const ticketDesc = getTicketDescription(booking, pricing);
		const scheduleInfo = getScheduleInfo(booking, pricing);
		const walletCreditsUsed = getWalletCreditsUsedForBooking(breakup) || 0;
		const totalPrice =
			getOriginalPrice(breakup) || pricePayableClientCurrencyAmount;
		const pricePayable =
			getPricePayable(breakup) || pricePayableClientCurrencyAmount;
		const priceProfile = getPriceProfile(pricing, booking);
		const pricesWithSelections = getPricesWithSelections(
			booking,
			pricing,
			priceProfile,
			paxTypes,
		);
		const priceAsString = formatPrice(totalPrice, currency);
		const pricePayableAsString = formatPrice(pricePayable, currency);
		const {
			priceProfileType: profileType,
			persons: finalProfilePersons,
			groups: finalProfileGroups,
		} = priceProfile;
		const inventory = getSelectedInventory(pricing, booking);
		const { paxValidation, paxAvailability, tourId } = inventory ?? {};
		const tour = getTour(pricing, tourId);

		const cashbackAmount = getCashbackAmount(breakup) || totalCashback;
		const cashbackAmountAsString = formatPrice(cashbackAmount, currency);
		const extraChargesList = getExtraChargesList(breakup) || [];
		if (availableSeatsMap && availableSeatsMap?.[selectedDate]) {
			(this as any).comment = getSeatDetails({
				availableSeatsMap,
				nPeople: getTotalPassengersFromBooking(booking),
				date: selectedDate,
				time: selectedTime,
				tourId: selectedTourId,
			});
		}

		const userBillableCurrency = userBillableCurrencyCode
			? currencies?.currenciesMap?.[userBillableCurrencyCode]
			: {};
		const userBillablePrice = getUserBillablePrice(breakup);
		const userBillablePriceAsString = formatPrice(
			userBillablePrice,
			userBillableCurrency,
		);
		const userBillablePriceV2 = getUserBillablePriceV2(breakup);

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
			tour,
			selectionMap,
			groupSize,
			walletCreditsUsed,
			cashbackAmount,
			cashbackAmountAsString,
			extraChargesList,
			reviewCount,
			billableCurrency,
			billablePrice,
			billablePriceAsString,
			productTags,
			paxValidation,
			paxAvailability,
			breakup,
			userBillableCurrency,
			userBillablePrice,
			userBillablePriceAsString,
			userBillableCurrencyCode,
			userBillablePriceV2,
		};
	};

	getBreakupInfo() {
		const { booking, breakup } = this.props;
		if (!booking) return;
		const currency = getCurrency(breakup);
		if (!currency || !breakup) return;

		const pricePayable = getPricePayable(breakup);
		const priceAsString = formatPrice(pricePayable, currency);
		const billableCurrency = getBillableCurrency(breakup);

		return {
			currency,
			priceAsString,
			billableCurrency,
		};
	}

	getBookButtonLockStatus = () => this.props.booking?.isBookButtonLocked;

	debouncedTrackPaymentDetailsAdded = debounce(
		({ paymentMethod, paymentCard, triggeredBy }: any) => {
			const {
				product,
				booking,
				breakup,
				isCheckoutFlowSDKEnabledForCard,
				supportedPaymentMethods,
			} = this.props;
			const { id } = booking;
			const cartValue = getRetailPriceInUSD(breakup);
			const isPaymentMethod = checkWhichPaymentMethod(paymentMethod);
			const isParticularPaymentMethod =
				isPaymentMethod.isCard || isPaymentMethod.isFpx;
			const paymentMethodInfo = getPaymentMethodInfo({
				supportedPaymentMethods,
				paymentMethod: paymentMethod ?? null,
			});

			trackEvent({
				eventName: 'Checkout Payment Details Added',
				'Tour Group ID': id,
				'Flow Type': getAnalyticsFlowType(product),
				'Cart Value': cartValue,
				'Payment Type': paymentMethod,
				[ANALYTICS_PROPERTIES.TRIGGERED_BY]:
					triggeredBy ??
					(isParticularPaymentMethod
						? TRIGGERED_BY.USER
						: TRIGGERED_BY.AUTOMATIC),
				...(isPaymentMethod.isCard && {
					'Card Name': identifyCardProvider(paymentCard?.cardNumber),
					'Name On Card': paymentCard?.cardHolderName,
				}),
				[ANALYTICS_PROPERTIES.SELECTED_PAYMENT_TIME]:
					booking?.isReserveNowPayLaterSelected
						? SELECTED_PAYMENT_TIME_OPTIONS.RNPL
						: SELECTED_PAYMENT_TIME_OPTIONS.PAY_NOW,
				...(isPaymentMethod.isCard &&
					paymentMethodInfo?.paymentGatewayType ===
						PAYMENT_GATEWAY_TYPE.CHECKOUT && {
						[ANALYTICS_PROPERTIES.PAYMENT_SDK_TYPE]:
							isCheckoutFlowSDKEnabledForCard
								? 'Flows'
								: 'Frames',
					}),
			});
		},
		1000,
	);

	getPaymentCardSection = () => {
		const {
			lang,
			onCardHolderNameChange,
			onCardFirst6Change,
			onCardLast4Change,
			changeEncryptedCardDetails,
			setCardValidity,
			setCheckoutPaymentFieldValidities,
			onStageChange,
			paymentCard,
			supportedPaymentMethods,
			paymentGatewayCredentials,
			booking,
			isCheckoutFlowSDKEnabledForCard,
		} = this.props;
		const {
			forceValidate,
			paymentMethod: selectedPaymentMethod,
			savedCardDetails: { savedCardId },
		} = this.state;
		const paymentMethodInfo = getPaymentMethodInfo({
			supportedPaymentMethods,
			paymentMethod: PAYMENT_METHOD.CARD,
		});
		const { publicKey } = getPaymentGatewayCredentials({
			paymentGatewayCredentials,
			paymentGateway: paymentMethodInfo?.paymentGateway,
		});

		const deSelectSavedCard = () => {
			if (selectedPaymentMethod === PAYMENT_METHOD.CARD && savedCardId) {
				this.setState({
					paymentMethod: PAYMENT_METHOD.CARD,
					savedCardDetails: {
						savedCardId: undefined,
						tokenizedCvv: undefined,
						isCvvRequired: false,
						cardScheme: undefined,
						cardBin: undefined,
					},
				});
			}
		};

		const resetCardDetails = () =>
			selectedPaymentMethod === PAYMENT_METHOD.CARD && !!savedCardId;

		if (
			paymentMethodInfo?.paymentGatewayType === PAYMENT_GATEWAY_TYPE.ADYEN
		) {
			return (
				<AdyenPaymentFields
					lang={lang}
					paymentCard={paymentCard}
					paymentGateway={paymentMethodInfo?.paymentGateway}
					onCardHolderNameChange={onCardHolderNameChange}
					changeEncryptedCardDetails={changeEncryptedCardDetails}
					setCardValidity={setCardValidity}
					onCardFirst6Change={onCardFirst6Change}
					onCardLast4Change={onCardLast4Change}
					forceValidate={forceValidate}
					clientKey={publicKey}
					getBookingRequest={this.getBookingRequest}
					onPaymentCapture={onStageChange}
					isMobile
				/>
			);
		}

		if (
			paymentMethodInfo?.paymentGatewayType ===
			PAYMENT_GATEWAY_TYPE.CHECKOUT
		) {
			return (
				<CheckoutPaymentFieldsWrapper
					paymentCard={paymentCard}
					onCardHolderNameChange={onCardHolderNameChange}
					setCardValidity={setCardValidity}
					setCheckoutPaymentFieldValidities={
						setCheckoutPaymentFieldValidities
					}
					forceValidate={forceValidate && !resetCardDetails()}
					publicKey={publicKey}
					paymentGateway={paymentMethodInfo?.paymentGateway}
					isMobile
					onFieldFocusCb={deSelectSavedCard}
					resetCardDetails={resetCardDetails()}
					disableSaveCardsCheckbox={
						!!booking?.isReserveNowPayLaterSelected
					}
					useFlow={isCheckoutFlowSDKEnabledForCard}
					checkoutStartedLoadTime={this.state.checkoutStartedLoadTime}
				/>
			);
		}

		return (
			<BookingPaymentDetails
				forceValidate={forceValidate}
				paymentGateway={paymentMethodInfo?.paymentGateway}
				paymentGatewayType={paymentMethodInfo?.paymentGatewayType}
			/>
		);
	};

	getPaymentSection = () => {
		const {
			supportedPaymentMethods,
			onSettingCustomPaymentFieldValue,
			customPaymentFieldValues,
			savedCards,
			booking,
			onCardBinChange,
		} = this.props;
		const { forceValidate, paymentMethod, savedCardDetails } = this.state;

		return (
			<div>
				<MultiPaymentMethodSelection
					// @ts-expect-error TS(2322): Type 'null' is not assignable to type 'string | un... Remove this comment to see the full error message
					selectedPaymentMethod={paymentMethod}
					selectedSavedCardId={savedCardDetails.savedCardId}
					userInputCvv={savedCardDetails.tokenizedCvv}
					onChange={({
						paymentMethod,
						triggeredBy = TRIGGERED_BY.USER,
						savedCardId,
						tokenizedCvv,
						isCvvRequired,
						cardScheme,
						cardBin,
					}: TOnSelectPaymentMethodProps) => {
						// Check if payment method or saved card has changed before sending event
						const currentPaymentMethod = this.state.paymentMethod;
						const currentSavedCardId =
							this.state.savedCardDetails?.savedCardId;
						const hasPaymentMethodChanged =
							paymentMethod !== currentPaymentMethod;
						const hasSavedCardChanged =
							savedCardId !== currentSavedCardId;

						this.setState({
							paymentMethod,
							forceValidate: false,
							savedCardDetails: {
								savedCardId,
								tokenizedCvv,
								isCvvRequired,
								cardScheme,
								cardBin,
							},
						});

						// if last selection was card, reset the card bin & breakup store
						if (
							(hasPaymentMethodChanged || hasSavedCardChanged) &&
							currentPaymentMethod === PAYMENT_METHOD.CARD
						) {
							onCardBinChange(cardBin ?? '');
						}

						// Only send the event if there's a change in payment method or saved card
						if (hasPaymentMethodChanged || hasSavedCardChanged) {
							this.sendPaymentSelectedEvent(
								paymentMethod,
								supportedPaymentMethods,
								triggeredBy,
								savedCardId ? 'SAVED_CARD' : paymentMethod,
							);
						}
					}}
					supportedPaymentMethods={supportedPaymentMethods}
					setFieldValue={onSettingCustomPaymentFieldValue}
					customFieldValues={customPaymentFieldValues}
					forceValidate={forceValidate}
					trackPaymentDetailsAdded={
						this.debouncedTrackPaymentDetailsAdded
					}
					renderCardDetails={this.getPaymentCardSection}
					renderAffirmPromotionalMessage={
						this.renderAffirmPromotionalMessage
					}
					checkoutAmount={this.getProcessedData().billablePrice}
					isMobile
					savedCards={savedCards}
					isReserveNowPayLaterSelected={
						booking?.isReserveNowPayLaterSelected
					}
				/>
			</div>
		);
	};

	sendCheckoutStartedEvent = () => {
		const {
			booking,
			citiesMap,
			product,
			breakup,
			pricing,
			savedCards,
			user,
			supportedPaymentMethods,
		} = this.props;
		const { profileType } = this.getProcessedData();
		const { id, selectedDate, selectedTime } = booking;
		const cartValue = getRetailPriceInUSD(breakup);
		const timeZone = citiesMap?.[getTourCityCode(product)]?.timeZone;
		const paxCount = getTotalGuestCount(booking);
		const paxTypeCount = getTotalGuestTypeCount(booking);
		const selectedTourId = booking?.selectedTourId;
		const isFGT = isFreeGuidedTour(String(id), booking?.selectedTourId);

		const isSavedCardPresent =
			savedCards?.length &&
			!!supportedPaymentMethods?.some(
				method =>
					method.paymentMethod === PAYMENT_METHOD.CARD &&
					method?.metadata?.saveCardEnabled,
			) &&
			!!user;

		const currentTimeslotHasLikelyToSellOutBooster =
			doesCurrentTimeslotHaveLikelyToSellOutBooster({
				pricing,
				selectedDate,
				selectedTourId,
				selectedTime,
			});

		const { shouldShowTicketsRemainingBooster, remaining } =
			doesCurrentTimeslotHaveTicketsRemainingBooster({
				pricing,
				selectedDate,
				selectedTourId,
				selectedTime,
			});

		const scarcityBoostersProperties = {
			'Booster Type': currentTimeslotHasLikelyToSellOutBooster
				? 'Likely To Sell Out'
				: 'Tickets Remaining',
			...(shouldShowTicketsRemainingBooster && {
				[ANALYTICS_PROPERTIES.TICKETS_LEFT]: remaining,
			}),
		};

		// Calculate load time from component mount to checkout started
		const loadTime = performance.now() - this.componentMountTimeRef;

		// Save load time in state for later use
		this.setState({ checkoutStartedLoadTime: loadTime });

		trackEvent({
			eventName: 'Checkout Started',
			'Tour Group ID': id,
			'Is Group': profileType === PROFILE_TYPE.PER_GROUP,
			'Lead Time Days': computeDaysTillExperience(selectedDate, timeZone),
			'Flow Type': getAnalyticsFlowType(product),
			'Cart Value': cartValue,
			'Experience Date Time': experienceDateTimeToUTC({
				dateStr: selectedDate,
				timeStr: selectedTime,
				originalTimezone: timeZone,
				targetTimezone: 'UTC',
			}),
			[ANALYTICS_PROPERTIES.TOUR_ID]: booking?.selectedTourId,
			[ANALYTICS_PROPERTIES.VARIANT_ID]: booking?.selectedVariantId,
			[ANALYTICS_PROPERTIES.PAX_COUNT]: paxCount,
			[ANALYTICS_PROPERTIES.PAX_TYPE]: paxTypeCount,
			[ANALYTICS_PROPERTIES.HAS_FREE_GT]: isFGT,
			[ANALYTICS_PROPERTIES.FLEXIBLE_CANCELLATION]: product
				?.insuranceConfigs?.length
				? 'True'
				: 'False',
			...((currentTimeslotHasLikelyToSellOutBooster ||
				shouldShowTicketsRemainingBooster) &&
				scarcityBoostersProperties),
			[ANALYTICS_PROPERTIES.SAVED_CARD.IS_SAVED_CARD]: isSavedCardPresent
				? 'True'
				: 'False',
			[ANALYTICS_PROPERTIES.LOAD_TIME]: loadTime,
		});
	};

	sendPaymentSelectedEvent = (
		selectedPaymentMethod: any,
		supportedPaymentMethods: any,
		triggeredBy = TRIGGERED_BY.USER,
		eventPaymentType?: string,
	) => {
		const { isCheckoutFlowSDKEnabledForCard } = this.props;
		const index = supportedPaymentMethods?.findIndex(
			({ paymentMethod }: any) => paymentMethod === selectedPaymentMethod,
		);
		const paymentMethodInfo = getPaymentMethodInfo({
			supportedPaymentMethods,
			paymentMethod: selectedPaymentMethod,
		});

		trackEvent({
			eventName: 'Payment Option Selected',
			[ANALYTICS_PROPERTIES.PAYMENT_TYPE]:
				eventPaymentType ?? selectedPaymentMethod,
			[ANALYTICS_PROPERTIES.PAYMENT_GATEWAY_TYPE]:
				paymentMethodInfo?.paymentGatewayType,
			[ANALYTICS_PROPERTIES.PAYMENT_GATEWAY]:
				paymentMethodInfo?.paymentGateway,
			[ANALYTICS_PROPERTIES.RANKING]: index + 1,
			[ANALYTICS_PROPERTIES.NO_OF_PAYMENT_OPTIONS]:
				supportedPaymentMethods?.length,
			[ANALYTICS_PROPERTIES.TRIGGERED_BY]: triggeredBy,
			...(paymentMethodInfo?.paymentMethod === PAYMENT_METHOD.CARD &&
				paymentMethodInfo?.paymentGatewayType ===
					PAYMENT_GATEWAY_TYPE.CHECKOUT && {
					[ANALYTICS_PROPERTIES.PAYMENT_SDK_TYPE]:
						isCheckoutFlowSDKEnabledForCard ? 'Flows' : 'Frames',
				}),
		});
	};

	handlePromoCodeApply = (promoObject: any) => {
		const { onPromoCodeApply } = this.props;
		onPromoCodeApply(promoObject);
	};

	makeGooglePayBooking = async ({
		totalAmount,
		currencyCode,
		callback,
		onError,
	}: any) => {
		const { host, supportedPaymentMethods, paymentGatewayCredentials } =
			this.props;
		const paymentMethodInfo = getPaymentMethodInfo({
			supportedPaymentMethods,
			paymentMethod: PAYMENT_METHOD.GOOGLE_PAY,
		});
		const { publicKey, googlePayMerchantID, googlePaySignedJwt } =
			getPaymentGatewayCredentials({
				paymentGatewayCredentials,
				paymentGateway: paymentMethodInfo?.paymentGateway,
			});
		const {
			API_VERSION,
			API_VERSION_MINOR,
			CARD_PAYMENT_METHOD: GPAY_CARD_PAYMENT_METHOD,
			HEADOUT_ACQUIRER_BANK_COUNTRY_CODE: COUNTRY_CODE,
			MERCHANT_NAME,
		} = GOOGLE_PAY;
		const merchantOrigin = host;

		const gPayPaymentRequest = {
			apiVersion: API_VERSION,
			apiVersionMinor: API_VERSION_MINOR,
			allowedPaymentMethods: [
				{
					...GPAY_CARD_PAYMENT_METHOD,
					tokenizationSpecification:
						getGooglePayTokenizationSpecifications(publicKey),
				},
			],
			transactionInfo: {
				totalPriceStatus: 'FINAL',
				totalPrice: totalAmount.toString(),
				currencyCode,
				countryCode: COUNTRY_CODE, // This is the acquirer bank country code and not the users country code
			},
			merchantInfo: {
				merchantName: MERCHANT_NAME,
				merchantId: googlePayMerchantID,
				authJwt: googlePaySignedJwt,
				merchantOrigin,
			},
		};
		const googlePayClient = getGooglePayClient();
		try {
			const gPayResponse = await googlePayClient.loadPaymentData(
				gPayPaymentRequest,
			);
			const gPayInfo = JSON.parse(
				gPayResponse.paymentMethodData.tokenizationData.token,
			);

			// TODO: Add gpay success/failure events
			callback(
				() => {},
				() => {},
				gPayInfo,
			);
		} catch (err) {
			onError?.();
			error(err);
		}
	};

	getApplePayRequestObject = () => {
		const { product, userGeoLocation, host } = this.props as any;
		const { userCountryCode } = userGeoLocation || {};
		const tourCountry = getTourCountryCode(product);
		const merchantLabel = getHostPrimaryDomainName(host) || 'Headout';
		const { billablePrice, billableCurrency } = this.getProcessedData();
		const { code } = billableCurrency ?? {};

		return {
			countryCode:
				userCountryCode || tourCountry || COUNTRY_CODES.US.ISO2,
			currencyCode: code,
			supportedNetworks: APPLE_PAY.SUPPORTED_NETWORKS,
			merchantCapabilities: APPLE_PAY.MERCHANT_CAPABILITIES,
			total: { label: merchantLabel, amount: billablePrice },
		};
	};

	makeApplePayBooking = ({
		totalAmount,
		currencyCode,
		applePaySession,
		callback,
		onError,
	}: any) => {
		const { product, host, supportedPaymentMethods } = this.props;
		const { id } = product;
		const tourCountry = getTourCountryCode(product);
		const paymentMethodInfo = getPaymentMethodInfo({
			supportedPaymentMethods,
			paymentMethod: PAYMENT_METHOD.APPLE_PAY,
		});
		const merchantLabel = getHostPrimaryDomainName(host) || 'Headout';
		const request = this.getApplePayRequestObject();
		let session = applePaySession;

		try {
			if (!session) {
				session = new (window as any).ApplePaySession(
					APPLE_PAY.VERSION,
					request,
				);
			}
			session.onvalidatemerchant = validateApplePayMerchant({
				session,
				tourCountry,
				merchantLabel,
				paymentGateway: paymentMethodInfo?.paymentGateway,
			});
			session.begin();
			const onSuccess = () =>
				session.completePayment({
					status: 0,
				});
			const onFailure = () => {
				onError?.();
				session.completePayment({
					status: 1,
				});
			};
			session.onpaymentauthorized = (event: any) => {
				const externalPaymentSourceInfo = {
					applePayInfo: JSON.stringify(
						event.payment.token.paymentData,
					),
				};
				trackEvent({
					eventName: 'Apple Pay Auth Successful',
					'Tour Group ID': id,
					'Currency Code': currencyCode,
					'Cart Value': totalAmount,
				});
				callback(onSuccess, onFailure, externalPaymentSourceInfo);
			};
			session.oncancel = () => {
				onError?.();
				trackEvent({
					eventName: 'Apple Pay UI Dismissed',
					'Tour Group ID': id,
					'Currency Code': currencyCode,
					'Cart Value': totalAmount,
				});
			};
		} catch (e) {
			onError?.();
			error(e);
		}
	};

	getBookingRequest = (): TGetBookingRequestReturn => {
		const {
			product,
			pricing,
			booking,
			paymentCard,
			user,
			supportedPaymentMethods,
			paymentGatewayCredentials,
			customPaymentFieldValues,
		} = this.props;

		const {
			paymentMethod,
			userSubscribed,
			savedCardDetails: { savedCardId, tokenizedCvv },
		} = this.state;

		const paymentMethodInfo = getPaymentMethodInfo({
			supportedPaymentMethods,
			paymentMethod,
		});
		const { publicKey } = getPaymentGatewayCredentials({
			paymentGatewayCredentials,
			paymentGateway: paymentMethodInfo?.paymentGateway,
		});

		const externalPaymentSourceInfo = {
			...(paymentMethod && customPaymentFieldValues?.[paymentMethod]
				? customPaymentFieldValues[paymentMethod]
				: {}),
			...(tokenizedCvv ? { tokenizedCvv } : {}),
		};
		const subscriptions = {
			whatsApp: userSubscribed,
		};

		return {
			id: product?.id,
			product,
			pricing,
			booking,
			paymentCard,
			customerEmail: getCustomerEmail(user, booking),
			comment: (this as any).comment,
			paymentGateway: paymentMethodInfo?.paymentGateway,
			paymentGatewayType: paymentMethodInfo?.paymentGatewayType,
			publicKey,
			paymentMethod,
			externalPaymentSourceInfo:
				Object.keys(externalPaymentSourceInfo).length === 0
					? null
					: externalPaymentSourceInfo,
			subscriptions,
			savedCardId,
		};
	};

	initiateBooking = async (applePaySession: any = null) => {
		const { product, makeBooking, onStageChange, resetBookingStatus } =
			this.props;
		const { paymentMethod } = this.state;
		const { livePricingSupported } = product;
		const { billableCurrency, billablePrice } = this.getProcessedData();
		const { code } = billableCurrency ?? {};

		const isLivePricingEnabled = checkIsLivePricingEnabled(
			PAGE_TYPE.CHECKOUT,
			livePricingSupported,
		);

		let securityParam = null;
		if (
			isRecaptchaEnabledTGID(product?.id) &&
			paymentMethod !== PAYMENT_METHOD.APPLE_PAY
		) {
			const recaptchaToken = await getRecaptchaToken();
			securityParam = {
				recaptchaToken,
			};
		}

		const bookingRequest = { ...this.getBookingRequest(), securityParam };

		const makeCustomBooking = (
			onSuccess: any,
			onFailure: any,
			externalPaymentSourceInfo: TExternalPaymentSourceInfo | null,
		) =>
			makeBooking({
				bookingRequest: {
					...bookingRequest,
					externalPaymentSourceInfo,
				},
				successCallback: () => {
					onSuccess();
					onStageChange();
				},
				failureCallback: onFailure,
			});

		if (paymentMethod === PAYMENT_METHOD.APPLE_PAY) {
			this.makeApplePayBooking({
				totalAmount: billablePrice,
				currencyCode: code,
				callback: makeCustomBooking,
				applePaySession,
				onError: () => {
					if (isLivePricingEnabled) {
						resetBookingStatus?.(bookingRequest.id);
					}
				},
			});
		} else if (paymentMethod === PAYMENT_METHOD.GOOGLE_PAY) {
			this.makeGooglePayBooking({
				totalAmount: billablePrice,
				currencyCode: code,
				callback: makeCustomBooking,
				onError: () => {
					if (isLivePricingEnabled) {
						resetBookingStatus?.(bookingRequest.id);
					}
				},
			});
		} else if (
			paymentMethod === PAYMENT_METHOD.PAYPAL ||
			paymentMethod === PAYMENT_METHOD.PAYPAL_PAY_LATER
		) {
			return new Promise((resolve, reject) => {
				makeBooking({
					bookingRequest,
					successCallback: (json: any) => resolve(json),
					failureCallback: () => reject(null),
				});
			});
		} else {
			makeBooking({ bookingRequest, successCallback: onStageChange });
		}
	};
}
