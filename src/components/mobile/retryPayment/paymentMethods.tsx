import { memo, useEffect } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useDispatch, useSelector } from 'react-redux';

import { css } from '@headout/pixie/css';

import { PaymentCardSection } from 'Components/common/paymentCardSection';
import MultiPaymentMethodSelection from 'Components/common/paymentMethods/multiPaymentMethodSelection';
import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';
import { useBreakupContext } from 'Components/desktop/bookingItineraryCard/hooks/useBreakupContext';

import usePreviousProps from 'Hooks/usePreviousProps';
import { trackEvent } from 'Utils/analytics';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import { debounce } from 'Utils/gen';
import { getPaymentMethodInfo, identifyCardProvider } from 'Utils/paymentUtils';
import {
	getCustomPaymentFieldValues,
	getSupportedPaymentMethods,
} from 'Utils/stateUtils';
import { validateCardDetailsInBookingData } from 'Utils/validationUtils';

import { setCustomPaymentFieldValue } from 'Actions/paymentGateway';

import { ANALYTICS_PROPERTIES, TRIGGERED_BY } from 'Constants/analytics';
import type { TPaymentMethod } from 'Constants/constants';
import { PAGE_TYPE, PAYMENT_METHOD } from 'Constants/constants';

export const PaymentMethods = memo(
	({
		paymentMethod,
		setPaymentMethod,
		forceValidate,
		isDesktop,
	}: {
		paymentMethod: TPaymentMethod | undefined;
		setPaymentMethod: (paymentMethod: TPaymentMethod) => void;
		forceValidate: boolean;
		isDesktop?: boolean;
	}) => {
		const supportedPaymentMethods = useSelector(getSupportedPaymentMethods);
		const customPaymentFieldValues = useSelector(
			getCustomPaymentFieldValues,
		);
		const { billablePrice } = useBreakupContext();
		const { product, id } = useBookingState();
		const paymentCard = useSelector(
			(state: RootStateOrAny) => state?.paymentCard,
		);
		const prevPaymentCard = usePreviousProps(paymentCard);

		const dispatch = useDispatch();

		const sendPaymentSelectedEvent = (
			selectedPaymentMethod: any,
			supportedPaymentMethods: any,
			triggeredBy = TRIGGERED_BY.USER,
		) => {
			const index = supportedPaymentMethods?.findIndex(
				({ paymentMethod }: any) =>
					paymentMethod === selectedPaymentMethod,
			);
			const paymentMethodInfo = getPaymentMethodInfo({
				supportedPaymentMethods,
				paymentMethod: selectedPaymentMethod,
			});

			trackEvent({
				eventName: 'Payment Option Selected',
				'Page Type': PAGE_TYPE.PAYMENT_RETRY,
				[ANALYTICS_PROPERTIES.PAYMENT_TYPE]: selectedPaymentMethod,
				[ANALYTICS_PROPERTIES.PAYMENT_GATEWAY_TYPE]:
					paymentMethodInfo?.paymentGatewayType,
				[ANALYTICS_PROPERTIES.PAYMENT_GATEWAY]:
					paymentMethodInfo?.paymentGateway,
				[ANALYTICS_PROPERTIES.RANKING]: index + 1,
				[ANALYTICS_PROPERTIES.NO_OF_PAYMENT_OPTIONS]:
					supportedPaymentMethods?.length,
				[ANALYTICS_PROPERTIES.TRIGGERED_BY]: triggeredBy,
			});
		};

		const debouncedTrackPaymentDetailsAdded = debounce(() => {
			trackEvent({
				eventName: 'Checkout Payment Details Added',
				'Tour Group ID': id,
				'Flow Type': getAnalyticsFlowType(product),
				'Payment Type': paymentMethod,
				'Page Type': PAGE_TYPE.PAYMENT_RETRY,
				...(paymentMethod === PAYMENT_METHOD.CARD && {
					'Card Name': identifyCardProvider(paymentCard?.cardNumber),
					'Name On Card': paymentCard?.cardHolderName,
				}),
			});
		}, 1000);

		useEffect(() => {
			if (!paymentMethod) {
				return;
			}

			if (paymentMethod === PAYMENT_METHOD.CARD) {
				const didPaymentDetailsUpdate = paymentCard !== prevPaymentCard;

				const cardValidity =
					validateCardDetailsInBookingData(paymentCard);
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
			<div
				className={css({
					marginBottom: isDesktop ? 'space.16' : '125px',
					marginTop: isDesktop ? 'space.32' : '',
				})}
			>
				<MultiPaymentMethodSelection
					selectedPaymentMethod={paymentMethod}
					onChange={({
						paymentMethod,
						triggeredBy = TRIGGERED_BY.USER,
					}) => {
						setPaymentMethod(paymentMethod);
						sendPaymentSelectedEvent(
							paymentMethod,
							supportedPaymentMethods,
							triggeredBy,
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
						/>
					)}
					renderAffirmPromotionalMessage={() => <></>}
					checkoutAmount={billablePrice}
					isMobile={!isDesktop}
					//TODO: Disable Saved cards in retry-payment for experiment
					savedCards={[]}
					isRetryFlow
				/>
			</div>
		);
	},
);

PaymentMethods.displayName = 'PaymentMethods';
