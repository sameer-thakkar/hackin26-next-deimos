import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import Cookies from 'js-cookie';

import { notify } from 'Components/common/notify';
import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';
import { useBreakupContext } from 'Components/desktop/bookingItineraryCard/hooks/useBreakupContext';

import type { TSavedCardState } from 'Hooks/paymentRetry/useSavedCardStateHandler';
import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { useItineraryInfo } from 'Hooks/useItineararyInfo';
import { identifyGuestUser, trackEvent } from 'Utils/analytics';
import { getBookingFlowUrl, isComboVariant } from 'Utils/bookingFlowUtils';
import {
	getCustomerEmail,
	getManageBookingUrl,
	getSelectedInventory,
	getTotalPassengersFromBooking,
} from 'Utils/bookingUtils';
import { validateBookingData } from 'Utils/bookingValidationUtils';
import { getUserBillablePrice } from 'Utils/breakupUtils';
import { getHostPrimaryDomainName } from 'Utils/hostUtils';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
import { read } from 'Utils/localStorageUtils';
import { error } from 'Utils/logUtils';
import {
	getGooglePayClient,
	getGooglePayTokenizationSpecifications,
	getPaymentGatewayCredentials,
	getPaymentMethodInfo,
	validateApplePayMerchant,
} from 'Utils/paymentUtils';
import { getTour } from 'Utils/pricingUtils';
import { getTourCountryCode } from 'Utils/productUtils';
import { scrollToFirstInputError } from 'Utils/scrollUtils';
import { getSeatDetails } from 'Utils/seatmapUtils';
import {
	getCustomPaymentFieldValues,
	getPaymentGatewayCredentials as getPaymentGatewayCredentialsFromState,
	getSupportedPaymentMethods,
	hasCheckoutFlowSDKEnabledForCard,
} from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	makeBooking,
	makePayment,
	validateBookingLivePriceBreakup,
} from 'Thunks/booking';
import {
	setShouldRemoveUrgencyBanner,
	setUrgencyBannerCouponApplied,
} from 'Actions/biLink';
import { madeBooking, setBookingStage } from 'Actions/booking';
import type { TRootState } from 'ReduxTypes/rootState';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	SELECTED_PAYMENT_TIME_OPTIONS,
} from 'Constants/analytics';
import {
	APPLE_PAY,
	BOOKING_FLOW_STAGE,
	COOKIE,
	COUNTRY_CODES,
	GOOGLE_PAY,
	LIVE_PRICING,
	PAGE_TYPE,
	PAYMENT_METHOD,
	POST_CHECKOUT_STAGES,
	type TPaymentMethod,
} from 'Constants/constants';

export type TLivePricingState = {
	livePricingReady: boolean;
	showLivePricePopup: boolean;
	livePriceCheckInProgress: boolean;
};

export const useInvokeBookingRequest = ({
	paymentMethod,
	setForceValidate,
	savedCardDetails,
	whatsappOptIn,
	shouldSkipStageChange = false,
	isPaymentPage = false,
}: {
	paymentMethod?: TPaymentMethod;
	applePaySession?: any;
	setForceValidate: (arg: boolean) => void;
	savedCardDetails: TSavedCardState;
	whatsappOptIn: boolean;
	shouldSkipStageChange?: boolean;
	isPaymentPage?: boolean;
}) => {
	const intl = useIntlAdapter();
	const dispatch = useAppDispatch();
	const { query, push } = useRouter();
	const {
		booking,
		pricing,
		selectedVariantId,
		product,
		user,
		host,
		userCountryCode,
	} = useBookingState();
	const {
		pricePayable: pricePayableFromBreakup,
		billablePrice: billablePriceFromBreakup,
		billableCurrency: billableCurrencyFromBreakup,
		userBillableCurrencyCode,
		currencyMap,
		currency,
		breakup,
	} = useBreakupContext();
	const {
		pricePayable: pricePayableFromItinerary,
		currency: currencyFromItinerary,
	} = useItineraryInfo({ id: product?.id });
	const pricePayable = isPaymentPage
		? pricePayableFromItinerary
		: pricePayableFromBreakup;
	let billablePrice = isPaymentPage
		? pricePayableFromItinerary
		: billablePriceFromBreakup;
	let billableCurrency = isPaymentPage
		? currencyFromItinerary
		: billableCurrencyFromBreakup;
	if (currency?.code !== userBillableCurrencyCode) {
		// If user billable currency is different from client currency,
		// show user billable currency and price
		billablePrice = getUserBillablePrice(breakup);
		billableCurrency = currencyMap?.[userBillableCurrencyCode];
	}

	const { code } = billableCurrency ?? {};

	const isCombo = isComboVariant(pricing, selectedVariantId);
	const { paxValidation, paxAvailability, tourId } =
		getSelectedInventory(pricing, booking) ?? {};
	const tour = getTour(pricing, tourId);
	const isLivePricingEnabled = checkIsLivePricingEnabled(
		PAGE_TYPE.CHECKOUT,
		product?.livePricingSupported,
	);

	const {
		paymentCard,
		supportedPaymentMethods,
		customPaymentFieldValues,
		paymentGatewayCredentials,
		availableSeatsMap,
		isCheckoutFlowSDKEnabledForCard,
	} = useAppSelector((state: TRootState) => ({
		paymentCard: state?.paymentCard,
		supportedPaymentMethods: getSupportedPaymentMethods(state),
		customPaymentFieldValues: getCustomPaymentFieldValues(state),
		paymentGatewayCredentials: getPaymentGatewayCredentialsFromState(state),
		availableSeatsMap: ((
			state as TRootState & {
				seatMap?: Record<number, Record<string, unknown>>;
			}
		)?.seatMap?.[Number(product?.id)] ?? null) as Record<
			string,
			unknown
		> | null,
		isCheckoutFlowSDKEnabledForCard:
			hasCheckoutFlowSDKEnabledForCard(state),
	}));

	const bookingRequestRef = useRef<any>(null);
	const [livePricingState, setLivePricingState] = useState<TLivePricingState>(
		{
			livePricingReady: false,
			showLivePricePopup: false,
			livePriceCheckInProgress: false,
		},
	);

	const validateBookingRequest = () =>
		validateBookingData({
			booking,
			paymentCard,
			finalPrice: pricePayable,
			paymentMethod,
			paxValidation,
			paxAvailability,
			supportedPaymentMethods,
			customPaymentFieldValues,
			isCombo,
			tour,
			savedCardDetails,
			isCheckoutFlowSDKEnabledForCard,
			isPaymentPage,
			intl,
		});

	const getApplePayRequestObject = () => {
		const tourCountry = getTourCountryCode(product);
		const merchantLabel = getHostPrimaryDomainName(host) || 'Headout';

		return {
			countryCode:
				userCountryCode || tourCountry || COUNTRY_CODES.US.ISO2,
			currencyCode: code,
			supportedNetworks: APPLE_PAY.SUPPORTED_NETWORKS,
			merchantCapabilities: APPLE_PAY.MERCHANT_CAPABILITIES,
			total: { label: merchantLabel, amount: billablePrice },
		};
	};

	const performLivePriceCheck = async () => {
		let applePaySession: any = null;

		if (paymentMethod === PAYMENT_METHOD.APPLE_PAY) {
			const request = getApplePayRequestObject();
			applePaySession = new (window as any).ApplePaySession(
				APPLE_PAY.VERSION,
				request,
			);

			setLivePricingState(prev => ({
				...prev,
				livePriceCheckInProgress: true,
			}));
		}

		const { priceDelta } = (await dispatch(
			validateBookingLivePriceBreakup({ booking, pricing, product }),
		)) as any;

		if (typeof priceDelta === 'number' && priceDelta !== 0) {
			setLivePricingState(prev => ({
				...prev,
				showLivePricePopup: true,
				livePricingReady: true,
				livePriceCheckInProgress: false,
			}));

			return LIVE_PRICING.PRICE_CHANGED;
		} else {
			setLivePricingState(prev => ({
				...prev,
				livePricingReady: true,
				livePriceCheckInProgress: false,
			}));

			if (!user) {
				identifyGuestUser(booking);
			}

			return initiateBookingRequest(applePaySession);
		}
	};

	const getSecureId = () => {
		const { secureId: secureIdFromQuery } = query ?? {};
		const { secureId: secureIdFromBookingResponse } =
			booking?.bookingResponse ?? {};
		if (!secureIdFromQuery && !secureIdFromBookingResponse) {
			return null;
		}
		return isPaymentPage ? secureIdFromQuery : secureIdFromBookingResponse;
	};
	const getBookingRequest = (): any & {
		securityParam: null;
	} => {
		const paymentMethodInfo = getPaymentMethodInfo({
			supportedPaymentMethods,
			paymentMethod: paymentMethod as TPaymentMethod,
		});
		const { publicKey } = getPaymentGatewayCredentials({
			paymentGatewayCredentials,
			paymentGateway: paymentMethodInfo?.paymentGateway,
		});

		const externalPaymentSourceInfo = {
			...(paymentMethod && customPaymentFieldValues?.[paymentMethod]
				? customPaymentFieldValues[paymentMethod]
				: {}),
			...(savedCardDetails?.tokenizedCvv
				? { tokenizedCvv: savedCardDetails?.tokenizedCvv }
				: {}),
		};
		const subscriptions = {
			whatsApp: !!whatsappOptIn,
		};

		let comment = '';

		if (
			booking &&
			availableSeatsMap &&
			availableSeatsMap?.[booking?.selectedDate]
		) {
			comment = getSeatDetails({
				availableSeatsMap,
				nPeople: getTotalPassengersFromBooking(booking),
				date: booking?.selectedDate,
				time: booking?.selectedTime,
				tourId: booking?.selectedTourId,
			});
		}

		return {
			id: product?.id,
			product,
			pricing,
			booking,
			paymentCard,
			customerEmail: getCustomerEmail(user, booking),
			comment,
			paymentGateway: paymentMethodInfo?.paymentGateway,
			paymentGatewayType: paymentMethodInfo?.paymentGatewayType,
			publicKey,
			paymentMethod,
			externalPaymentSourceInfo:
				Object.keys(externalPaymentSourceInfo).length === 0
					? null
					: externalPaymentSourceInfo,
			subscriptions,
			securityParam: null,
			savedCardId: savedCardDetails?.savedCardId,
		};
	};

	const makeApplePayBooking = ({
		totalAmount,
		currencyCode,
		applePaySession,
		callback,
		onError,
	}: any) => {
		const { id } = product;
		const tourCountry = getTourCountryCode(product);
		const paymentMethodInfo = getPaymentMethodInfo({
			supportedPaymentMethods,
			paymentMethod: PAYMENT_METHOD.APPLE_PAY,
		});
		const merchantLabel = getHostPrimaryDomainName(host) || 'Headout';
		const request = getApplePayRequestObject();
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

	const makeGooglePayBooking = async ({
		totalAmount,
		currencyCode,
		callback,
		onError,
	}: any) => {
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

	const onStageChange = () => {
		// Determine booking stage based on current page
		let bookingStage: string;
		if (isPaymentPage) {
			// If on payment page, redirect to manage booking
			bookingStage = BOOKING_FLOW_STAGE.MANAGE_BOOKING;
		} else {
			// Default to confirmation stage
			bookingStage = BOOKING_FLOW_STAGE.CONFIRMATION;
		}

		dispatch(
			setBookingStage({
				id: product?.id,
				stage: bookingStage,
			}),
		);
	};

	//this is done to pass paypal SDK with updated state
	useEffect(() => {
		bookingRequestRef.current = getBookingRequest();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [
		booking,
		paymentMethod,
		paymentCard,
		supportedPaymentMethods,
		customPaymentFieldValues,
		paymentGatewayCredentials,
		product,
		pricing,
		user,
		availableSeatsMap,
	]);

	useEffect(() => {
		if (
			!shouldSkipStageChange &&
			(POST_CHECKOUT_STAGES.includes(booking?.stage) ||
				booking?.stage === BOOKING_FLOW_STAGE.MANAGE_BOOKING)
		) {
			const urgencyBannerInfoFromStore = read('@UrgencyBanner');
			/**
			 * Checking if the applied coupon code is the urgencyBanner coupon code
			 * If yes, dispatch an action to remove it from localStorage before moving to confirmation page
			 */
			if (
				!isPaymentPage &&
				urgencyBannerInfoFromStore?.c &&
				booking.promoObject.appliedPromoCode ===
					urgencyBannerInfoFromStore?.c
			) {
				//remove the biLink banner from localStorage
				dispatch(setShouldRemoveUrgencyBanner(true));
				dispatch(setUrgencyBannerCouponApplied(false));
			}

			const secureId = getSecureId();

			if (isPaymentPage) {
				const redirectUrl = getManageBookingUrl({
					itineraryDetails: booking.itineraryDetails,
				});
				if (redirectUrl) {
					push(redirectUrl);
					return;
				}
			}

			if (!secureId) return;

			Cookies.remove(COOKIE.RETRY_PAYMENT);

			// Handle confirmation flow
			const confirmationUrl = getBookingFlowUrl({
				id: product?.id,
				stage: booking?.stage,
				lang: query?.lang ?? 'en',
				key: secureId,
				trackConversion: true,
				instantCheckout: booking?.instantCheckout,
				couponCode: query?.couponCode,
			});

			window.location.replace(confirmationUrl);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [booking?.stage]);

	const initiateBookingRequest = (applePaySession?: any) => {
		const bookingRequest = bookingRequestRef.current;
		const secureId = getSecureId();
		const handleBooking = isPaymentPage ? makePayment : makeBooking;

		const resetBookingStatus = (id: string) => {
			dispatch(
				madeBooking({
					id,
					status: '',
				}),
			);
		};

		const makeCustomBooking = (
			onSuccess: any,
			onFailure: any,
			externalPaymentSourceInfo: { bic: string } | null,
		) =>
			dispatch(
				handleBooking({
					bookingRequest: {
						...bookingRequest,
						externalPaymentSourceInfo,
					},
					successCallback: () => {
						onSuccess();
						onStageChange();
					},
					failureCallback: onFailure,
					secureItineraryId: secureId,
				}),
			);

		if (paymentMethod === PAYMENT_METHOD.APPLE_PAY) {
			makeApplePayBooking({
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
			makeGooglePayBooking({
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
				dispatch(
					handleBooking({
						bookingRequest,
						successCallback: (json: any) => resolve(json),
						failureCallback: () => reject(null),
						secureItineraryId: secureId,
					}),
				);
			});
		} else {
			dispatch(
				handleBooking({
					bookingRequest,
					successCallback: onStageChange,
					failureCallback: () => {},
					secureItineraryId: secureId,
				}),
			);
		}
	};

	const validateRequestWithToastMessage = () => {
		setForceValidate(true);
		const bookingRequestData = validateBookingRequest();
		const { isValid, error: errorMessage } = bookingRequestData;

		if (!isValid)
			notify.show({
				text: errorMessage,
				type: 'error',
				timeout: 3000,
			});

		return bookingRequestData;
	};

	const onLivePriceModalClose = ({ noTrack }: { noTrack?: boolean } = {}) => {
		if (!noTrack)
			trackEvent({
				eventName: ANALYTICS_EVENTS.CHECKOUT_PAGE.POPUP_CLOSED,
				[ANALYTICS_PROPERTIES.POPUP_TYPE]: 'Live Pricing',
			});
		setLivePricingState(prev => ({
			...prev,
			livePricingReady: false,
			showLivePricePopup: false,
		}));
	};

	const onPayNowCtaClick = ({
		id,
		flowType,
	}: {
		id: string;
		flowType: string;
	}) => {
		if (paymentMethod === undefined) {
			return notify.show({
				text: intl.t('SELECT_PAYMENT_METHOD'),
				type: 'error',
				timeout: 3000,
			});
		}

		const paymentMethodInfo = getPaymentMethodInfo({
			supportedPaymentMethods,
			paymentMethod,
		});

		setForceValidate(true);

		const { isValid, error: errorMessage } = validateBookingRequest();

		trackEvent({
			eventName: 'Pay Now Clicked',
			Placement: 'Pay Now page',
			'Payment Attempt': 'Pay Now',
			'Tour Group ID': id,
			'Flow Type': flowType,
			'Details Valid': isValid,
			'Payment Method': paymentMethod,
			[ANALYTICS_PROPERTIES.POSITION]: 'Pay Now',
			[ANALYTICS_PROPERTIES.PAYMENT_GATEWAY_TYPE]:
				paymentMethodInfo?.paymentGatewayType,
			[ANALYTICS_PROPERTIES.PAYMENT_GATEWAY]:
				paymentMethodInfo?.paymentGateway,
			[ANALYTICS_PROPERTIES.SELECTED_PAYMENT_TIME]:
				SELECTED_PAYMENT_TIME_OPTIONS.PAY_NOW,
		});

		if (!isValid) {
			notify.show({
				text: errorMessage,
				type: 'error',
				timeout: 3000,
			});
			return setTimeout(
				() => scrollToFirstInputError({ isMobile: true }),
				100,
			);
		}

		return initiateBookingRequest();
	};

	return {
		validateBookingRequest,
		initiateBookingRequest,
		onStageChange,
		getBookingRequest: () => bookingRequestRef.current,
		validateRequestWithToastMessage,
		performLivePriceCheck,
		onLivePriceModalClose,
		setLivePricingState,
		supportedPaymentMethods,
		shouldInvokeLivePriceCheck:
			isLivePricingEnabled && !livePricingState.livePricingReady,
		showLivePricePopup: livePricingState.showLivePricePopup,
		livePriceCheckInProgress: livePricingState.livePriceCheckInProgress,
		livePricingState,
		onPayNowCtaClick,
	};
};
