import { memo, useEffect } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useDispatch, useSelector } from 'react-redux';

import { PaymentCardSection } from 'Components/common/paymentCardSection';
import type { TOnSelectPaymentMethodProps } from 'Components/common/paymentMethods/multiPaymentMethodSelection';
import MultiPaymentMethodSelection from 'Components/common/paymentMethods/multiPaymentMethodSelection';
import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';
import { useBreakupContext } from 'Components/desktop/bookingItineraryCard/hooks/useBreakupContext';

import type { TSavedCardState } from 'Hooks/paymentRetry/useSavedCardStateHandler';
import usePreviousProps from 'Hooks/usePreviousProps';
import { trackEvent } from 'Utils/analytics';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import { debounce } from 'Utils/gen';
import { getPaymentMethodInfo, identifyCardProvider } from 'Utils/paymentUtils';
import {
	getCustomPaymentFieldValues,
	getSavedCards,
	getSupportedPaymentMethods,
	hasCheckoutFlowSDKEnabledForCard,
} from 'Utils/stateUtils';
import { validateCardDetailsInBookingData } from 'Utils/validationUtils';

import { setCustomPaymentFieldValue } from 'Actions/paymentGateway';

import { ANALYTICS_PROPERTIES, TRIGGERED_BY } from 'Constants/analytics';
import type { TPaymentMethod } from 'Constants/constants';
import {
	PAGE_TYPE,
	PAYMENT_GATEWAY_TYPE,
	PAYMENT_METHOD,
} from 'Constants/constants';

export const PaymentMethods = memo(
	({
		paymentMethod,
		setPaymentMethod,
		forceValidate,
		isDesktop,
		savedCardDetails,
		setSavedCardDetails,
		getBookingRequest,
		onStageChange,
		isPayNowPage,
		isRetryFlow,
		showBnplSavedCard,
	}: {
		paymentMethod: TPaymentMethod | undefined;
		setPaymentMethod: (paymentMethod: TPaymentMethod) => void;
		forceValidate: boolean;
		isDesktop?: boolean;
		savedCardDetails: TSavedCardState;
		setSavedCardDetails: (savedCardDetails: TSavedCardState) => void;
		getBookingRequest: () => any;
		onStageChange: () => void;
		isPayNowPage?: boolean;
		isRetryFlow?: boolean;
		showBnplSavedCard?: boolean;
	}) => {
		const supportedPaymentMethods = useSelector(getSupportedPaymentMethods);
		const customPaymentFieldValues = useSelector(
			getCustomPaymentFieldValues,
		);
		const isCheckoutFlowSDKEnabledForCard = useSelector(
			hasCheckoutFlowSDKEnabledForCard,
		);
		const { billablePrice } = useBreakupContext();
		const { product, id, booking } = useBookingState();
		const paymentCard = useSelector(
			(state: RootStateOrAny) => state?.paymentCard,
		);
		const prevPaymentCard = usePreviousProps(paymentCard);
		const savedCards = useSelector(getSavedCards);

		const paymentMethodInfo = getPaymentMethodInfo({
			supportedPaymentMethods,
			paymentMethod: paymentMethod ?? null,
		});

		const dispatch = useDispatch();

		const sendPaymentSelectedEvent = (
			selectedPaymentMethod: any,
			supportedPaymentMethods: any,
			triggeredBy = TRIGGERED_BY.USER,
			eventPaymentType?: string,
		) => {
			const index = supportedPaymentMethods?.findIndex(
				({ paymentMethod }: any) =>
					paymentMethod === selectedPaymentMethod,
			);

			trackEvent({
				eventName: 'Payment Option Selected',
				'Page Type': isPayNowPage
					? PAGE_TYPE.PAYMENT
					: PAGE_TYPE.PAYMENT_RETRY,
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
							isCheckoutFlowSDKEnabledForCard
								? 'Flows'
								: 'Frames',
					}),
			});
		};

		const debouncedTrackPaymentDetailsAdded = debounce(() => {
			trackEvent({
				eventName: 'Checkout Payment Details Added',
				'Tour Group ID': id,
				'Flow Type': getAnalyticsFlowType(product),
				'Payment Type': paymentMethod,
				'Page Type': isPayNowPage
					? PAGE_TYPE.PAYMENT
					: PAGE_TYPE.PAYMENT_RETRY,
				...(paymentMethod === PAYMENT_METHOD.CARD && {
					'Card Name': identifyCardProvider(paymentCard?.cardNumber),
					'Name On Card': paymentCard?.cardHolderName,
				}),
				...(paymentMethod === PAYMENT_METHOD.CARD &&
					paymentMethodInfo?.paymentGatewayType ===
						PAYMENT_GATEWAY_TYPE.CHECKOUT && {
						[ANALYTICS_PROPERTIES.PAYMENT_SDK_TYPE]:
							isCheckoutFlowSDKEnabledForCard
								? 'Flows'
								: 'Frames',
					}),
			});
		}, 1000);

		useEffect(() => {
			if (!paymentMethod) {
				return;
			}

			const isUsingSavedCard =
				!!savedCardDetails?.savedCardId &&
				paymentMethod === PAYMENT_METHOD.CARD;

			if (paymentMethod === PAYMENT_METHOD.CARD && !isUsingSavedCard) {
				const didPaymentDetailsUpdate = paymentCard !== prevPaymentCard;

				const cardValidity = validateCardDetailsInBookingData({
					cardDetails: paymentCard,
					isCheckoutFlowSDKEnabledForCard,
				});
				if (cardValidity.isValid && didPaymentDetailsUpdate) {
					debouncedTrackPaymentDetailsAdded();
				}
			} else {
				debouncedTrackPaymentDetailsAdded();
			}
		}, [paymentCard, prevPaymentCard, paymentMethod]);

		const onSettingCustomPaymentFieldValue = (
			paymentMethod: any,
			customFieldId: any,
			value: any,
		) => {
			dispatch(
				setCustomPaymentFieldValue(paymentMethod, customFieldId, value),
			);
		};

		return (
			<MultiPaymentMethodSelection
				selectedPaymentMethod={paymentMethod}
				selectedSavedCardId={savedCardDetails?.savedCardId}
				userInputCvv={savedCardDetails?.tokenizedCvv}
				onChange={({
					paymentMethod,
					triggeredBy = TRIGGERED_BY.USER,
					savedCardId,
					tokenizedCvv,
					isCvvRequired,
					cardScheme,
					cardBin,
				}: TOnSelectPaymentMethodProps) => {
					setPaymentMethod(paymentMethod);
					setSavedCardDetails({
						savedCardId,
						tokenizedCvv,
						isCvvRequired,
						cardScheme,
						cardBin,
					});
					sendPaymentSelectedEvent(
						paymentMethod,
						supportedPaymentMethods,
						triggeredBy,
						savedCardId ? 'SAVED_CARD' : paymentMethod,
					);
				}}
				supportedPaymentMethods={supportedPaymentMethods}
				setFieldValue={onSettingCustomPaymentFieldValue}
				customFieldValues={customPaymentFieldValues}
				trackPaymentDetailsAdded={debouncedTrackPaymentDetailsAdded}
				renderCardDetails={() => (
					<PaymentCardSection
						forceValidate={forceValidate}
						isMobile={!isDesktop}
						setSavedCardDetails={setSavedCardDetails}
						savedCardDetails={savedCardDetails}
						paymentMethod={paymentMethod}
						getBookingRequest={getBookingRequest}
						onStageChange={onStageChange}
						shouldRedirectToRetryPage={!isPayNowPage}
						resetBookingResponseOnError={!isPayNowPage}
						isPayNowPaymentPage={isPayNowPage}
					/>
				)}
				renderAffirmPromotionalMessage={() => <></>}
				checkoutAmount={billablePrice}
				isMobile={!isDesktop}
				savedCards={savedCards}
				isReserveNowPayLaterSelected={
					booking?.isReserveNowPayLaterSelected
				}
				isRetryFlow={isRetryFlow}
				isPayNowPage={isPayNowPage}
				showBnplSavedCard={showBnplSavedCard}
			/>
		);
	},
);

PaymentMethods.displayName = 'PaymentMethods';
