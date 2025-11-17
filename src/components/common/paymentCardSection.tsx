import type { RootStateOrAny } from 'react-redux';
import { useDispatch, useSelector } from 'react-redux';

import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';
import BookingPaymentDetails from 'Components/mobile/bookingPaymentDetails';

import type { TSavedCardState } from 'Hooks/paymentRetry/useSavedCardStateHandler';
import {
	getPaymentGatewayCredentials,
	getPaymentMethodInfo,
} from 'Utils/paymentUtils';
import {
	getPaymentGatewayCredentials as getPaymentGatewayCredentialsFromState,
	getSupportedPaymentMethods,
	hasCheckoutFlowSDKEnabledForCard,
} from 'Utils/stateUtils';

import {
	setCardFirst6,
	setCardHolderName,
	setCardLast4,
	setCardValidity,
	setCheckoutPaymentFieldValidities,
	setEncryptedCardDetails,
} from 'Actions/booking';

import { PAYMENT_GATEWAY_TYPE, PAYMENT_METHOD } from 'Constants/constants';

import AdyenPaymentFields from './paymentFields/adyenPaymentFields';
import CheckoutPaymentFieldsWrapper from './paymentFields/checkoutPaymentFieldsWrapper';

export const PaymentCardSection = ({
	forceValidate,
	isMobile,
	paymentMethod,
	savedCardDetails,
	setSavedCardDetails,
	getBookingRequest,
	onStageChange,
	shouldRedirectToRetryPage,
	resetBookingResponseOnError,
	isPayNowPaymentPage = false,
}: {
	forceValidate?: boolean;
	isMobile?: boolean;
	paymentMethod?: string;
	savedCardDetails: TSavedCardState;
	setSavedCardDetails: (savedCardDetails: TSavedCardState) => void;
	getBookingRequest: () => any;
	onStageChange: () => void;
	shouldRedirectToRetryPage?: boolean;
	resetBookingResponseOnError?: boolean;
	isPayNowPaymentPage?: boolean;
}) => {
	const dispatch = useDispatch();
	const { lang } = useBookingState();
	const paymentCard = useSelector(
		(state: RootStateOrAny) => state?.paymentCard,
	);
	const supportedPaymentMethods = useSelector(getSupportedPaymentMethods);
	const paymentGatewayCredentials = useSelector(
		getPaymentGatewayCredentialsFromState,
	);
	const onCardHolderNameChange = (cardHolderName: string) =>
		dispatch(setCardHolderName(cardHolderName));
	const isCheckoutFlowSDKEnabledForCard = useSelector(
		hasCheckoutFlowSDKEnabledForCard,
	);

	const onCardFirst6Change = (cardFirst6: any) =>
		dispatch(setCardFirst6(cardFirst6));

	const onCardLast4Change = (cardLast4: string) =>
		dispatch(setCardLast4(cardLast4));

	const changeEncryptedCardDetails = ({
		encryptedFieldName,
		encryptedFieldValue,
	}: {
		encryptedFieldName: string;
		encryptedFieldValue: string;
	}) => {
		dispatch(
			setEncryptedCardDetails({
				encryptedFieldName,
				encryptedFieldValue,
			}),
		);
	};

	const dispatchSetCardValidity = (isValid: boolean) => {
		dispatch(setCardValidity(isValid));
	};

	const setCheckoutPaymentFieldValiditie = (paymentFieldValidities: any) => {
		dispatch(setCheckoutPaymentFieldValidities(paymentFieldValidities));
	};

	const paymentMethodInfo = getPaymentMethodInfo({
		supportedPaymentMethods,
		paymentMethod: PAYMENT_METHOD.CARD,
	});
	const { publicKey } = getPaymentGatewayCredentials({
		paymentGatewayCredentials,
		paymentGateway: paymentMethodInfo?.paymentGateway,
	});

	const deSelectSavedCard = () => {
		if (
			paymentMethod === PAYMENT_METHOD.CARD &&
			savedCardDetails?.savedCardId
		) {
			setSavedCardDetails({
				savedCardId: undefined,
				tokenizedCvv: undefined,
				isCvvRequired: false,
				cardScheme: undefined,
				cardBin: undefined,
			});
		}
	};

	const resetCardDetails = () =>
		paymentMethod === PAYMENT_METHOD.CARD &&
		!!savedCardDetails?.savedCardId;

	if (paymentMethodInfo?.paymentGatewayType === PAYMENT_GATEWAY_TYPE.ADYEN) {
		return (
			<AdyenPaymentFields
				lang={lang}
				paymentCard={paymentCard}
				paymentGateway={paymentMethodInfo?.paymentGateway}
				onCardHolderNameChange={onCardHolderNameChange}
				changeEncryptedCardDetails={changeEncryptedCardDetails}
				setCardValidity={dispatchSetCardValidity}
				onCardFirst6Change={onCardFirst6Change}
				onCardLast4Change={onCardLast4Change}
				forceValidate={!!forceValidate}
				clientKey={publicKey}
				getBookingRequest={getBookingRequest}
				onPaymentCapture={onStageChange}
				isMobile={isMobile}
				shouldRedirectToRetryPage={shouldRedirectToRetryPage}
				resetBookingResponseOnError={resetBookingResponseOnError}
				isPayNowPaymentPage={isPayNowPaymentPage}
			/>
		);
	}

	if (
		paymentMethodInfo?.paymentGatewayType === PAYMENT_GATEWAY_TYPE.CHECKOUT
	) {
		return (
			<CheckoutPaymentFieldsWrapper
				paymentCard={paymentCard}
				onCardHolderNameChange={onCardHolderNameChange}
				setCardValidity={dispatchSetCardValidity}
				setCheckoutPaymentFieldValidities={
					setCheckoutPaymentFieldValiditie
				}
				forceValidate={!!forceValidate && !resetCardDetails()}
				publicKey={publicKey}
				paymentGateway={paymentMethodInfo?.paymentGateway}
				isMobile={isMobile}
				onFieldFocusCb={deSelectSavedCard}
				resetCardDetails={resetCardDetails()}
				useFlow={isCheckoutFlowSDKEnabledForCard}
				isPayNowPaymentPage={isPayNowPaymentPage}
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
