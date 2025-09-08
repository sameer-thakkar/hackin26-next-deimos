import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useRouter } from 'next/router';

import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import PaymentFailureModal from 'Components/common/paymentFailureModal';
import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';
import { PaymentSection } from 'Components/mobile/reserveNowPayLater/paymentSection';

import { useSavedCardStateHandler } from 'Hooks/paymentRetry/useSavedCardStateHandler';
import { trackEvent } from 'Utils/analytics';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';

import { setPaymentError } from 'Actions/booking';

import {
	PAGE_TYPE,
	PAYMENT_METHOD,
	type TPaymentMethod,
} from 'Constants/constants';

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
	const { query, asPath, pathname } = useRouter();
	const dispatch = useDispatch();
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
						<PaymentMethods
							paymentMethod={paymentMethod}
							setPaymentMethod={setPaymentMethod}
							forceValidate={forceValidate}
							savedCardDetails={savedCardDetails}
							setSavedCardDetails={setSavedCardDetails}
						/>
					</div>
					<PaymentCTA
						paymentMethod={paymentMethod}
						setForceValidate={setForceValidate}
						setIsCancelBookingOpen={setIsCancelBookingOpen}
						isCancelBookingOpen={isCancelBookingOpen}
						savedCardDetails={savedCardDetails}
						whatsappOptIn={whatsappOptIn}
						openSwipeSheet={openSwipeSheet}
					/>
				</>
			</Conditional>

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
				/>
			</Conditional>

			{!hasTransitioned && (
				<Transition onTransitionEnd={() => setHasTransitioned(true)} />
			)}
		</>
	);
};
