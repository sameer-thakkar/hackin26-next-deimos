import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useRouter } from 'next/router';

import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import PaymentFailureModal from 'Components/common/paymentFailureModal';
import { PaymentMethodButton } from 'Components/common/paymentMethodButton';
import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';
import { BookingItineraryCard as NewBookingItineraryCard } from 'Components/mobile/compactBookingItineraryCard';
import { PaymentSection } from 'Components/mobile/reserveNowPayLater/paymentSection';
import { useInvokeBookingRequest } from 'Components/mobile/retryPayment/hooks/useInvokeBookingRequest';
import { PaymentMethods } from 'Components/mobile/retryPayment/paymentMethods';

import { useSavedCardStateHandler } from 'Hooks/paymentRetry/useSavedCardStateHandler';
import { useKeyboardOpen } from 'Hooks/useKeyboardOpen';
import { getAnalyticsFlowType, getSeatNumbers } from 'Utils/bookingFlowUtils';
import { read } from 'Utils/sessionStoreUtil';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';

import { setPaymentError } from 'Actions/booking';

import {
	PAYMENT_METHOD,
	RESERVATION_SESSION_STORAGE_KEY,
	type TPaymentMethod,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

const contentWrapper = css({
	display: 'flex',
	flexDirection: 'column',
});

export const PaymentPage = ({ whatsappOptIn }: { whatsappOptIn: boolean }) => {
	const { query, asPath, pathname } = useRouter();
	const dispatch = useDispatch();
	const { booking, id, selectedVariantId, lang, product } = useBookingState();
	const [paymentMethod, setPaymentMethod] = useState<
		TPaymentMethod | undefined
	>(undefined);
	const [forceValidate, setForceValidate] = useState(false);
	const { savedCardDetails, setSavedCardDetails } =
		useSavedCardStateHandler();
	const isKeyBoardOpen = useKeyboardOpen();

	const {
		onStageChange,
		getBookingRequest,
		validateRequestWithToastMessage,
		onPayNowCtaClick,
	} = useInvokeBookingRequest({
		paymentMethod,
		setForceValidate,
		savedCardDetails,
		whatsappOptIn,
		isPaymentPage: true,
	});

	const onCtaClick = () => {
		return onPayNowCtaClick({
			id,
			flowType: getAnalyticsFlowType(product),
		});
	};

	const savedSessions = JSON.parse(read(RESERVATION_SESSION_STORAGE_KEY));

	return (
		<>
			<div className={contentWrapper}>
				<NewBookingItineraryCard
					id={id}
					seatNumbers={getSeatNumbers(
						savedSessions,
						id,
						selectedVariantId,
					)}
					isKeyBoardOpen={isKeyBoardOpen}
					isPaymentPage
					renderPaymentButton={() => (
						<PaymentMethodButton
							lang={lang}
							onClick={onCtaClick}
							paypalSDKOnClick={onCtaClick as any}
							getBookingRequest={getBookingRequest}
							onPaymentCapture={onStageChange}
							validateRequest={validateRequestWithToastMessage}
							callToAction={strings.RESERVE_NOW_PAY_LATER.PAY_NOW}
							isApplePaySelected={
								paymentMethod === PAYMENT_METHOD.APPLE_PAY
							}
							isPayPalSelected={
								paymentMethod === PAYMENT_METHOD.PAYPAL
							}
							isGooglePaySelected={
								paymentMethod === PAYMENT_METHOD.GOOGLE_PAY
							}
							isPayPalPayLaterSelected={
								paymentMethod ===
								PAYMENT_METHOD.PAYPAL_PAY_LATER
							}
							shouldRedirectToRetryPage={false}
							resetBookingResponseOnError={false}
						/>
					)}
				/>
				<PaymentSection
					isReserveNowPayLaterSelected={
						booking?.isReserveNowPayLaterSelected
					}
					isReserveNowPayLaterDisabled={false}
				/>
				<div
					className={css({
						marginBottom: '125px',
					})}
				>
					<PaymentMethods
						paymentMethod={paymentMethod}
						setPaymentMethod={setPaymentMethod}
						forceValidate={forceValidate}
						savedCardDetails={savedCardDetails}
						setSavedCardDetails={setSavedCardDetails}
						getBookingRequest={getBookingRequest}
						onStageChange={onStageChange}
						isRetryFlow
						isPayNowPage
						showBnplSavedCard
					/>
				</div>
			</div>

			<Conditional if={paymentMethod !== PAYMENT_METHOD.APPLE_PAY}>
				<PaymentFailureModal
					booking={booking}
					bookingStatus={booking?.bookingResponse?.status}
					setPaymentError={({ id, error }: any) => {
						dispatch(setPaymentError({ id, error }));
					}}
					location={getLocationObjectFromRouter(
						query,
						pathname,
						asPath,
					)}
					paymentMethod={paymentMethod}
					isMobile
					isPaymentPage
				/>
			</Conditional>
		</>
	);
};
