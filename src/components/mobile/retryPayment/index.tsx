import { useState } from 'react';

import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';
import { PaymentSection } from 'Components/mobile/reserveNowPayLater/paymentSection';

import { useSavedCardStateHandler } from 'Hooks/paymentRetry/useSavedCardStateHandler';
import { trackEvent } from 'Utils/analytics';

import { PAGE_TYPE, type TPaymentMethod } from 'Constants/constants';

import { useInvokeBookingRequest } from './hooks/useInvokeBookingRequest';
import { useTimer } from './hooks/useTimer';
import { Banner } from './banner';
import { ItineraryDetailWithTimer } from './ItineraryDetailWithTimer';
import { Navbar } from './navbar';
import { PaymentCTA } from './paymentCTA';
import { PaymentMethods } from './paymentMethods';
import { Transition } from './transition';

const contentWrapper = css({
	display: 'flex',
	flexDirection: 'column',
});

export const RetryPayment = ({
	bookingId,
	errorMessage,
	whatsappOptIn,
}: {
	bookingId: string;
	errorMessage?: string;
	whatsappOptIn: boolean;
}) => {
	const [hasTransitioned, setHasTransitioned] = useState(false);
	const [isCancelBookingOpen, setIsCancelBookingOpen] = useState(false);
	const { booking } = useBookingState();
	const { itineraryTimer, stickyTimer } = useTimer();
	const [paymentMethod, setPaymentMethod] = useState<
		TPaymentMethod | undefined
	>(undefined);
	const [forceValidate, setForceValidate] = useState(false);
	const { savedCardDetails, setSavedCardDetails } =
		useSavedCardStateHandler();
	const [isPaymentDetailsSwipeSheetOpen, setIsPaymentDetailsSwipeSheetOpen] =
		useState(false);

	const {
		validateBookingRequest,
		initiateBookingRequest,
		onStageChange,
		getBookingRequest,
		validateRequestWithToastMessage,
		performLivePriceCheck,
		onLivePriceModalClose,
		supportedPaymentMethods,
		shouldInvokeLivePriceCheck,
		showLivePricePopup,
		livePriceCheckInProgress,
	} = useInvokeBookingRequest({
		paymentMethod,
		setForceValidate,
		savedCardDetails,
		whatsappOptIn,
	});

	const cancelBooking = () => {
		trackEvent({
			eventName: 'Checkout Page CTA Clicked',
			'CTA Type': 'Cancel Booking - Back Button',
		});

		setIsCancelBookingOpen(true);
	};

	const openSwipeSheet = (position: string) => {
		trackEvent({
			eventName: 'Checkout Page CTA Clicked',
			'CTA Type': 'Expand Details',
			'Page Type': PAGE_TYPE.PAYMENT_RETRY,
		});
		trackEvent({
			eventName: 'Swipesheet Viewed',
			'Swipesheet Type': 'Order Details',
			Position: position,
			'Page Type': PAGE_TYPE.PAYMENT_RETRY,
		});

		setIsPaymentDetailsSwipeSheetOpen(true);
	};

	const closeSwipeSheet = (position: string) => {
		trackEvent({
			eventName: 'Swipesheet Closed',
			'Swipesheet Type': 'Order Details',
			Position: position,
			'Page Type': PAGE_TYPE.PAYMENT_RETRY,
		});

		setIsPaymentDetailsSwipeSheetOpen(false);
	};

	return (
		<>
			<Navbar bookingId={bookingId} cancelBooking={cancelBooking} />
			{stickyTimer}
			<Conditional if={hasTransitioned}>
				<>
					<div className={contentWrapper}>
						<Banner errorMessage={errorMessage} />
						<ItineraryDetailWithTimer
							timer={itineraryTimer}
							openSwipeSheet={openSwipeSheet}
							closeSwipeSheet={closeSwipeSheet}
							isPaymentDetailsSwipeSheetOpen={
								isPaymentDetailsSwipeSheetOpen
							}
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
							/>
						</div>
					</div>
					<PaymentCTA
						paymentMethod={paymentMethod}
						setForceValidate={setForceValidate}
						setIsCancelBookingOpen={setIsCancelBookingOpen}
						isCancelBookingOpen={isCancelBookingOpen}
						supportedPaymentMethods={supportedPaymentMethods}
						shouldInvokeLivePriceCheck={shouldInvokeLivePriceCheck}
						livePriceCheckInProgress={livePriceCheckInProgress}
						showLivePricePopup={showLivePricePopup}
						validateBookingRequest={validateBookingRequest}
						initiateBookingRequest={initiateBookingRequest}
						performLivePriceCheck={performLivePriceCheck}
						getBookingRequest={getBookingRequest}
						onLivePriceModalClose={onLivePriceModalClose}
						onStageChange={onStageChange}
						validateRequestWithToastMessage={
							validateRequestWithToastMessage
						}
						openSwipeSheet={openSwipeSheet}
						savedCardDetails={savedCardDetails}
					/>
				</>
			</Conditional>

			{!hasTransitioned && (
				<Transition onTransitionEnd={() => setHasTransitioned(true)} />
			)}
		</>
	);
};
