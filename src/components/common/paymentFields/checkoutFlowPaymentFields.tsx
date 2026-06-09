import { useCallback, useEffect, useRef, useState } from 'react';

import { Box } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import { UserFieldsLayout as PaymentFieldLayout } from 'Containers/mobile/customFields.style';

import { CardPaymentFieldLoader } from 'Components/common/paymentFields/cardPaymentFieldLoader';
import type {
	CheckoutProps,
	TPaymentCard,
} from 'Components/common/paymentFields/interface';
import { FormWrapper } from 'Components/common/paymentFields/styles';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import { sendCoralogixLog } from 'Utils/coralogix/log';
import {
	getBreakup,
	getPaymentSessionApiData,
	getPaymentSessionApiError,
	getPaymentSessionApiLoading,
} from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { setCardBin } from 'Actions/booking';
import type { TRootState } from 'ReduxTypes/rootState';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { PAYMENT_GATEWAY_TYPE, PAYMENT_METHOD } from 'Constants/constants';

import { fontFaceList } from '../font';

import { useFetchAndUpdateBreakupStore } from './hooks/useFetchAndUpdateBreakupStore';
import { useIsSaveCardSupportedForBrand } from './saveCardCheckbox/hook/useIsSaveCardSupported';
import { SaveCardCheckbox } from './saveCardCheckbox/saveCardCheckbox';
import {
	SecurityComplianceWidgetForDesktop,
	SecurityComplianceWidgetForMobile,
} from './checkoutPaymentFields';
import { loadCheckoutFlowWebComponents } from './loadCheckoutFlowWebSdk';

// Declare CheckoutWebComponents globally
declare global {
	interface Window {
		CheckoutWebComponents: any;
	}
}

const flowContainerStyles = css({
	width: '70%',
	marginBottom: '-space.16',
	'& #cardAccordionContainer': {
		border: 'none !important',
	},
	'& #cardAccordionPanel > div': {
		paddingLeft: '0px !important',
	},
	'& #cardAccordionButton': {
		display: 'none !important',
	},
});

const mobileFlowContainerStyles = css({
	width: '100%',
	marginBottom: '-space.16',
});

const CheckoutFlowPaymentFields = ({
	paymentCard,
	setCardValidity,
	forceValidate,
	onCardHolderNameChange,
	publicKey,
	paymentGateway,
	isMobile,
	onFieldFocusCb,
	resetCardDetails,
	disableSaveCardsCheckbox = false,
	checkoutStartedLoadTime,
	isPayNowPaymentPage = false,
}: CheckoutProps) => {
	const intl = useIntlAdapter();
	const [cardComponent, setCardComponent] = useState<any>(null); // Store card component for tokenization
	const [checkoutInstance, setCheckoutInstance] = useState<any>(null);
	const [isFlowReady, setIsFlowReady] = useState(false);
	const [flowError, setFlowError] = useState<string | null>(null);
	const [brand, setBrand] = useState('');
	const [isCardNumberValid, setIsCardNumberValid] = useState(false);

	// Track component mount time for load time measurement
	const componentMountTimeRef = useRef<number>(performance.now());

	const dispatch = useAppDispatch();

	const onFieldFocusCbRef = useRef(onFieldFocusCb);

	const paymentSessionData = useAppSelector(getPaymentSessionApiData);
	const isPaymentSessionLoading = useAppSelector(getPaymentSessionApiLoading);
	const paymentSessionError = useAppSelector(getPaymentSessionApiError);
	const isCardValid = useAppSelector(
		(state: TRootState) => (state?.paymentCard as TPaymentCard)?.isValid,
	);
	const { cardHolderName, saveCardCheckboxState } = paymentCard;
	const isSaveCardSupportedForBrand = useIsSaveCardSupportedForBrand(brand);
	const isClientCurrencyDifferentFromChargeCurrency = useAppSelector(
		(state: TRootState) => {
			const breakup = getBreakup(state);
			const priceBreakupCurrencyCode =
				breakup?.priceBreakup?.currency?.code;
			const billableCurrencyCode =
				breakup?.userBillableCurrencyV2?.currency;

			if (!priceBreakupCurrencyCode || !billableCurrencyCode)
				return false;

			return priceBreakupCurrencyCode !== billableCurrencyCode;
		},
	);

	const isCardValidRef = useRef(isCardValid);
	const isClientCurrencyDifferentFromChargeCurrencyRef = useRef(
		isClientCurrencyDifferentFromChargeCurrency,
	);
	useEffect(() => {
		isCardValidRef.current = isCardValid;
		isClientCurrencyDifferentFromChargeCurrencyRef.current =
			isClientCurrencyDifferentFromChargeCurrency;
	}, [isCardValid, isClientCurrencyDifferentFromChargeCurrency]);

	const localizedContentLanguageCode = useAppSelector(
		state => state.languageStore.localizedContentLanguageCode,
	);

	const { fetchAndUpdateBreakupStore } = useFetchAndUpdateBreakupStore({
		skipFetchBreakup: isPayNowPaymentPage,
	});

	// Update ref when onFieldFocusCb changes
	useEffect(() => {
		onFieldFocusCbRef.current = onFieldFocusCb;
	}, [onFieldFocusCb]);

	// Function to tokenize card details using Flow
	const tokenizeCardDetails = useCallback(async () => {
		if (!cardComponent) {
			return;
		}

		try {
			if (!cardComponent.isValid()) invalidCardComponent();
			else validCardComponent();

			const tokenizeResult = await cardComponent.tokenize();

			return {
				token: tokenizeResult?.data?.token,
				type: tokenizeResult?.type,
				issuer_country:
					tokenizeResult?.data?.issuer_country ||
					tokenizeResult?.cardMetadata?.issuer_country,
				name: tokenizeResult?.data?.name,
				bin:
					tokenizeResult?.data?.bin ||
					tokenizeResult?.cardMetadata?.bin,
				last4: tokenizeResult?.data?.last4,
			};
		} catch (error) {
			// Log tokenization error to Coralogix
			sendCoralogixLog({
				title: 'Card tokenization failed',
				severity: 'ERROR' as const,
				methodName: 'tokenizeCardDetails',
				category: 'PAYMENT_TOKENIZATION',
				metaData: {
					error:
						error instanceof Error ? error.message : String(error),
					errorStack:
						error instanceof Error ? error.stack : undefined,
					paymentGateway,
					flowType: 'checkout',
					componentState: {
						isCardNumberValid,
						cardValidity: cardComponent?.isValid?.() || false,
						brand,
						isFlowReady,
					},
				},
			});
		}
	}, [cardComponent, paymentGateway, isCardNumberValid, brand, isFlowReady]);

	// Set the global tokenizer function when component is ready
	useEffect(() => {
		if (cardComponent && isFlowReady) {
			(window as any).CheckoutFlow = {
				tokenizeCard: tokenizeCardDetails, // expose it globally for external access
			};
		}

		return () => {
			if ((window as any).CheckoutFlow) {
				(window as any).CheckoutFlow = null; // Cleanup on unmount
			}
		};
	}, [cardComponent, isFlowReady, tokenizeCardDetails, checkoutInstance]);

	const handleCardBinChanged = useCallback(
		(
			_component: any,
			cardMetadata: {
				bin: string;
				scheme: string;
			},
		) => {
			// Extract bin from cardMetadata and dispatch to Redux store
			if (cardMetadata?.bin) {
				dispatch(setCardBin(cardMetadata.bin));
				onFieldFocusCbRef.current?.();
				if (
					isClientCurrencyDifferentFromChargeCurrencyRef.current &&
					isCardValidRef.current
				) {
					fetchAndUpdateBreakupStore();
				}
			}

			// Set brand if available in cardMetadata
			if (cardMetadata?.scheme) {
				const detectedBrand = cardMetadata.scheme;
				setBrand(detectedBrand);
			}

			return { continue: true }; // expose it globally for external access
		},
		[],
	);

	const validCardComponent = () => {
		setIsCardNumberValid(true);
		setCardValidity(true);
	};

	useEffect(() => {
		if (isCardValid) {
			fetchAndUpdateBreakupStore();
			return;
		}
	}, [isCardValid, fetchAndUpdateBreakupStore]);

	const invalidCardComponent = () => {
		setIsCardNumberValid(false);
		setCardValidity(false);

		const cardElem = document.getElementById(`card-container`);

		const cardElemBoundingRect = cardElem?.getBoundingClientRect();

		if (cardElemBoundingRect) {
			setTimeout(() => {
				window.scrollTo({
					top:
						window.scrollY +
						cardElemBoundingRect.top +
						cardElemBoundingRect.height / 2 -
						window.innerHeight / 2,
					behavior: 'smooth',
				});
			}, 100);
		}
	};

	const handleCustomerInteraction = useCallback(async (component: any) => {
		if (component && typeof component.isValid === 'function') {
			const isValid = component.isValid();

			if (!isValid) invalidCardComponent();
			else validCardComponent();
		}
	}, []);

	const handleCardComponentError = useCallback(
		(error: any) => {
			invalidCardComponent();

			// Log error to Coralogix
			sendCoralogixLog({
				title: 'Card tokenization failed',
				severity: 'ERROR' as const,
				methodName: 'onError',
				category: 'PAYMENT_FIELD_ERROR',
				metaData: {
					error:
						error instanceof Error ? error.message : String(error),
					errorStack:
						error instanceof Error ? error.stack : undefined,
					paymentGateway,
					flowType: 'checkout',
					componentState: {
						isCardNumberValid,
						cardValidity: cardComponent?.isValid?.() || false,
						brand,
						isFlowReady,
					},
				},
			});

			// Track field error event
			trackEvent({
				eventName: 'Field Error Viewed',
				'Error Viewed': !!error,
				'Error Message': error || 'Card tokenization failed',
				'Field Name': 'Card Payment Field',
			});
		},
		[paymentGateway, isCardNumberValid, cardComponent, brand, isFlowReady],
	);

	const onFlowReady = () => {
		// Calculate load time from component mount to flow ready
		const loadTime = performance.now() - componentMountTimeRef.current;

		// Calculate effective load time (Checkout Flow SDK load time - Checkout Started load time)
		const effectiveLoadTime =
			checkoutStartedLoadTime !== undefined
				? Math.max(0, loadTime - checkoutStartedLoadTime)
				: undefined;

		trackEvent({
			eventName: 'Payment Field Iframe Loaded',
			[ANALYTICS_PROPERTIES.PAYMENT_TYPE]: PAYMENT_METHOD.CARD,
			[ANALYTICS_PROPERTIES.PAYMENT_GATEWAY_TYPE]:
				PAYMENT_GATEWAY_TYPE.CHECKOUT,
			[ANALYTICS_PROPERTIES.PAYMENT_SDK_TYPE]: 'Flows',
			[ANALYTICS_PROPERTIES.LOAD_TIME]: loadTime,
			...(effectiveLoadTime !== undefined && {
				[ANALYTICS_PROPERTIES.EFFECTIVE_LOAD_TIME]: effectiveLoadTime,
			}),
		});
	};

	// Initialize Checkout Flow
	const initializeFlow = useCallback(async () => {
		if (!window.CheckoutWebComponents || !paymentSessionData) return;

		try {
			const checkout = await window.CheckoutWebComponents({
				paymentSession: paymentSessionData,
				publicKey,
				environment:
					process.env.NEXT_PUBLIC_NODE_ENV === 'production'
						? 'production'
						: 'sandbox',
				appearance: isMobile
					? mobileFlowAppearanceConfig
					: desktopFlowAppearanceConfig,
				componentOptions: {
					card: {
						data: {
							cardholderName: cardHolderName,
						},
						displayCardholderName: 'bottom',
					},
				},
				translations: {
					[localizedContentLanguageCode]: {
						'card.card_holder_name': intl.t(
							'PMP_HOLDER_NAME.title',
						),
						'card.card_number': intl.t('PMP_CARD_NUMBER.title'),
						'card.expiry_date': intl.t('PMP_CARD_EXPIRY.title'),
						'card.security_code': intl.t('PMP_CARD_CVV.title'),
						'card.card_number.invalid': intl.t(
							'CPUD_ENTER_VALID_CARD',
						),
						'card.expiry_date.invalid': intl.t(
							'CPUD_EXPIRED_CARD_ERROR',
						),
						'card.security_code.invalid': intl.t(
							'CPUD_MIN_CVV_ERROR_GENERIC_MESSAGE',
						),
					},
				},
				locale: localizedContentLanguageCode,
			});

			// Create card component
			const card = checkout.create('card', {
				showPayButton: false, // This'll hide the checkout flow pay button
				onCardBinChanged: handleCardBinChanged,
				onChange: handleCustomerInteraction,
				onTokenized: (_self: any, tokenizeResult: any) => {
					onCardHolderNameChange(tokenizeResult.data.name);
					return { continue: true };
				},
				onError: handleCardComponentError,
				onReady: onFlowReady,
			});

			if (await card.isAvailable()) {
				card.mount('#card-container');
				setCardComponent(card);
				setIsFlowReady(true);
				setFlowError(null);
			}

			setCheckoutInstance(checkout);
		} catch (err) {
			setFlowError('Failed to initialize payment form');
		}
	}, [paymentSessionData, intl, localizedContentLanguageCode]);

	// Load Checkout Web Components script
	useEffect(() => {
		loadCheckoutFlowWebComponents({
			onLoad: () => {
				// Script loaded, now we can initialize Flow
				if (paymentSessionData) {
					initializeFlow();
				}
			},
		});
	}, [paymentSessionData, initializeFlow]);

	// Handle force validation
	useEffect(() => {
		if (forceValidate && tokenizeCardDetails) {
			tokenizeCardDetails();
		}
	}, [forceValidate]);

	// Reset card details
	useEffect(() => {
		if (resetCardDetails) {
			setCardComponent(null);
			setCheckoutInstance(null);
			setIsFlowReady(false);
			setFlowError(null);
			setIsCardNumberValid(false);
			setCardValidity(false);
			onCardHolderNameChange('');
			if (cardComponent) {
				cardComponent.unmount();
			}
			// Reset the component mount time when resetting
			componentMountTimeRef.current = performance.now();
		}
	}, [resetCardDetails]);

	// Show shimmer if payment session is loading or has error
	const shouldShowShimmer =
		isPaymentSessionLoading ||
		paymentSessionError !== null ||
		flowError ||
		!isFlowReady ||
		!cardComponent;

	if (isMobile) {
		return (
			<PaymentFieldLayout>
				{/* Card container where the SDK will inject the card form */}
				<Box
					as='div'
					id='card-container'
					className={mobileFlowContainerStyles}
				/>

				{/* Shimmer loader shown when Flow is not ready */}
				<CardPaymentFieldLoader
					showLoader={shouldShowShimmer}
					isMobile={true}
					paymentGatewayType={PAYMENT_GATEWAY_TYPE.CHECKOUT}
					paymentSDKType='Flows'
				/>

				<SaveCardCheckbox
					isChecked={saveCardCheckboxState}
					isMobile={isMobile}
					isCardNumberValid={
						isCardNumberValid &&
						isSaveCardSupportedForBrand &&
						!disableSaveCardsCheckbox
					}
				/>

				<SecurityComplianceWidgetForMobile />
			</PaymentFieldLayout>
		);
	}

	return (
		<>
			<FormWrapper>
				{/* Card component container */}
				<Box
					as='div'
					id='card-container'
					className={flowContainerStyles}
				>
					<CardPaymentFieldLoader
						showLoader={shouldShowShimmer}
						paymentGatewayType={PAYMENT_GATEWAY_TYPE.CHECKOUT}
						paymentSDKType='Flows'
					/>
				</Box>

				<SaveCardCheckbox
					isChecked={saveCardCheckboxState}
					isCardNumberValid={
						isCardNumberValid &&
						isSaveCardSupportedForBrand &&
						!disableSaveCardsCheckbox
					}
				/>
			</FormWrapper>

			<SecurityComplianceWidgetForDesktop />
		</>
	);
};

// Desktop Flow appearance config
const desktopFlowAppearanceConfig = {
	borderRadius: ['8px', '8px'],
	colorOutline: '#ffffff',
	colorAction: 'rgb(128, 0, 255)',
	colorFormBorder: '#e2e2e2',
	colorError: '#d60404',
	colorPrimary: 'rgb(68, 68, 68)',

	label: {
		fontFamily: fontFaceList,
		fontSize: '17px',
		fontWeight: 500,
		letterSpacing: 0,
		lineHeight: '24px',
	},

	subheading: {
		display: 'none',
	},
};

// Mobile Flow appearance config
const mobileFlowAppearanceConfig = {
	borderRadius: ['8px', '8px'],
	colorOutline: '#ffffff',
	colorAction: 'rgb(128, 0, 255)',
	colorFormBorder: '#e2e2e2',
	colorError: '#d60404',
	colorPrimary: 'rgb(68, 68, 68)',

	label: {
		fontFamily: fontFaceList,
		fontSize: '15px',
		fontWeight: 500,
		letterSpacing: 0,
		lineHeight: '20px',
	},

	subheading: {
		display: 'none',
	},
};

export default CheckoutFlowPaymentFields;
