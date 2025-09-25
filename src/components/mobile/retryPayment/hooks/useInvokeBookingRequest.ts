import { useEffect, useRef } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import Cookies from 'js-cookie';

import { notify } from 'Components/common/notify';
import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';
import { useBreakupContext } from 'Components/desktop/bookingItineraryCard/hooks/useBreakupContext';

import type { TSavedCardState } from 'Hooks/paymentRetry/useSavedCardStateHandler';
import { trackEvent } from 'Utils/analytics';
import { bookingFlowPush, isComboVariant } from 'Utils/bookingFlowUtils';
import { getCustomerEmail, getSelectedInventory } from 'Utils/bookingUtils';
import { validateBookingDataOnCheckoutPage } from 'Utils/bookingValidationUtils';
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
import {
	getCustomPaymentFieldValues,
	getPaymentGatewayCredentials as getPaymentGatewayCredentialsFromState,
	getSupportedPaymentMethods,
	hasCheckoutFlowSDKEnabled,
	hasCheckoutFlowSDKEnabledForCard,
} from 'Utils/stateUtils';

import { makeBooking } from 'Thunks/booking';
import {
	setShouldRemoveUrgencyBanner,
	setUrgencyBannerCouponApplied,
} from 'Actions/biLink';
import { madeBooking, setBookingStage } from 'Actions/booking';

import {
	APPLE_PAY,
	BOOKING_FLOW_STAGE,
	COOKIE,
	COUNTRY_CODES,
	GOOGLE_PAY,
	PAGE_TYPE,
	PAYMENT_METHOD,
	POST_CHECKOUT_STAGES,
	type TPaymentMethod,
} from 'Constants/constants';

//TODO: Handle live pricing
export const useInvokeBookingRequest = ({
	paymentMethod,
	setForceValidate,
	savedCardDetails,
	whatsappOptIn,
}: {
	paymentMethod?: TPaymentMethod;
	applePaySession?: any;
	setForceValidate: (arg: boolean) => void;
	savedCardDetails: TSavedCardState;
	whatsappOptIn: boolean;
}) => {
	const dispatch = useDispatch();
	const { query } = useRouter();
	const {
		booking,
		pricing,
		selectedVariantId,
		product,
		user,
		host,
		userCountryCode,
	} = useBookingState();
	const { pricePayable, billablePrice, billableCurrency } =
		useBreakupContext();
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
		isCheckoutFlowSDKEnabledForCard,
	} = useSelector((state: RootStateOrAny) => ({
		paymentCard: state?.paymentCard,
		supportedPaymentMethods: getSupportedPaymentMethods(state),
		customPaymentFieldValues: getCustomPaymentFieldValues(state),
		paymentGatewayCredentials: getPaymentGatewayCredentialsFromState(state),
		isCheckoutFlowSDKEnabledForCard:
			hasCheckoutFlowSDKEnabledForCard(state),
	}));

	const bookingRequestRef = useRef<any>(null);

	const validateBookingRequest = () =>
		validateBookingDataOnCheckoutPage({
			booking,
			paymentCard,
			pricePayable,
			paymentMethod,
			paxValidation,
			paxAvailability,
			supportedPaymentMethods,
			customPaymentFieldValues,
			isCombo,
			tour,
			savedCardDetails,
			isCheckoutFlowSDKEnabledForCard,
		});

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

		return {
			id: product?.id,
			product,
			pricing,
			booking,
			paymentCard,
			customerEmail: getCustomerEmail(user, booking),
			comment: '',
			paymentGateway: paymentMethodInfo?.paymentGateway,
			paymentGatewayType: paymentMethodInfo?.paymentGatewayType,
			publicKey,
			paymentMethod,
			externalPaymentSourceInfo,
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
		dispatch(
			setBookingStage({
				id: product?.id,
				stage: BOOKING_FLOW_STAGE.CONFIRMATION,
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
	]);

	useEffect(() => {
		if (POST_CHECKOUT_STAGES.includes(booking?.stage)) {
			const urgencyBannerInfoFromStore = read('@UrgencyBanner');
			/**
			 * Checking if the applied coupon code is the urgencyBanner coupon code
			 * If yes, dispatch an action to remove it from localStorage before moving to confirmation page
			 */
			if (
				urgencyBannerInfoFromStore?.c &&
				booking.promoObject.appliedPromoCode ===
					urgencyBannerInfoFromStore?.c
			) {
				//remove the biLink banner from localStorage
				dispatch(setShouldRemoveUrgencyBanner(true));
				dispatch(setUrgencyBannerCouponApplied(false));
			}

			const { secureId } = booking?.bookingResponse ?? {};
			if (secureId) {
				Cookies.remove(COOKIE.RETRY_PAYMENT);
				bookingFlowPush({
					id: product?.id,
					stage: booking?.stage,
					lang: query?.lang ?? 'en',
					key: secureId,
					trackConversion: true,
					instantCheckout: booking?.instantCheckout,
					couponCode: query?.couponCode,
				});
			}
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [booking?.stage]);

	const initiateBookingRequest = () => {
		const bookingRequest = getBookingRequest();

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
				}),
			);

		if (paymentMethod === PAYMENT_METHOD.APPLE_PAY) {
			makeApplePayBooking({
				totalAmount: billablePrice,
				currencyCode: code,
				callback: makeCustomBooking,
				applePaySession: null,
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
					makeBooking({
						bookingRequest,
						successCallback: (json: any) => resolve(json),
						failureCallback: () => reject(null),
					}),
				);
			});
		} else {
			dispatch(
				makeBooking({
					bookingRequest,
					successCallback: onStageChange,
					failureCallback: () => {},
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

	return {
		validateBookingRequest,
		initiateBookingRequest,
		onStageChange,
		getBookingRequest: () => bookingRequestRef.current,
		supportedPaymentMethods,
		validateRequestWithToastMessage,
	};
};
