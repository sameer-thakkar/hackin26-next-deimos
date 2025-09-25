import { useState } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { Button } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import TermsSection from 'Containers/common/termsSection';
import BookingFlowHeader from 'Containers/desktop/bookingFlowHeader';

import Conditional from 'Components/common/conditional';
import PaymentFailureModal from 'Components/common/paymentFailureModal';
import { PaymentMethodButton } from 'Components/common/paymentMethodButton';
import { ReserveNowPaymentSection } from 'Components/desktop/reserveNowPayLater/reserveNowPaymentSection';
import { useInvokeBookingRequest } from 'Components/mobile/retryPayment/hooks/useInvokeBookingRequest';
import { CancelBookingLayer } from 'Components/mobile/retryPayment/paymentCTA';
import { PaymentMethods } from 'Components/mobile/retryPayment/paymentMethods';
import { Transition } from 'Components/mobile/retryPayment/transition';

import { useSavedCardStateHandler } from 'Hooks/paymentRetry/useSavedCardStateHandler';
import { trackEvent } from 'Utils/analytics';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import { onRetryCTAClicked } from 'Utils/paymentUtils';
import {
	getHost,
	getProductTags,
	hasCheckoutFlowSDKEnabledForCard,
} from 'Utils/stateUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';

import { setPaymentError } from 'Actions/booking';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	CREDITS_TERMS_AND_CONDITIONS_LINK,
	PAYMENT_METHOD,
	type TPaymentMethod,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import { BookingItineraryCard } from '../bookingItineraryCard/bookingItineraryCard';
import { useBookingState } from '../bookingItineraryCard/hooks/useBookingState';
import { useTermsAndConditionContext } from '../bookingItineraryCard/hooks/useTermsAndConditionContext';

import { BannerWithTimer } from './bannerWithTimer';
import { TotalPayable } from './totalPayable';

const layout = css({
	paddingTop: 'space.32',
	marginLeft: 'auto',
	marginRight: 'auto',
	maxWidth: '1248px',
	minWidth: '1048px',
	width: '100%',
	display: 'flex',
	justifyContent: 'space-between',
	gap: 'space.24',
	paddingLeft: 'space.24',
	paddingRight: 'space.24',
});

const leftLayout = css({
	flex: 2,
	display: 'flex',
	flexDirection: 'column',
});
const rightLayout = css({
	flex: 1,
	maxWidth: '384px',
	marginBottom: 'space.64',
});

const termsSectionLayout = css({
	paddingTop: 'space.16',
	paddingBottom: 'space.16',
	borderBottom: '1px solid #EBEBEB',
});

const paymentButtonLayout = css({
	paddingTop: 'space.20',
	paddingBottom: 'space.24',

	'& > div': {
		width: '50%',
	},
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
	const { productTags, host } = useSelector((state: RootStateOrAny) => ({
		productTags: getProductTags(state, id, booking),
		host: getHost(state),
	}));
	const { query, pathname, asPath } = useRouter();
	const dispatch = useDispatch();

	const [paymentMethod, setPaymentMethod] = useState<
		TPaymentMethod | undefined
	>(undefined);
	const [forceValidate, setForceValidate] = useState(false);
	const [isOpen, setIsOpen] = useState(false);

	const { id, booking, product, lang } = useBookingState();
	const { showTermsSection } = useTermsAndConditionContext({ id });
	const { savedCardDetails, setSavedCardDetails } =
		useSavedCardStateHandler();
	const isCheckoutFlowSDKEnabledForCard = useSelector(
		hasCheckoutFlowSDKEnabledForCard,
	);

	const flowType = getAnalyticsFlowType(product);

	const {
		validateBookingRequest,
		initiateBookingRequest,
		onStageChange,
		getBookingRequest,
		supportedPaymentMethods,
		validateRequestWithToastMessage,
	} = useInvokeBookingRequest({
		paymentMethod,
		setForceValidate,
		savedCardDetails,
		whatsappOptIn,
	});

	const onRetryPaymentCTAClick = () =>
		onRetryCTAClicked({
			id,
			flowType,
			paymentMethod,
			query,
			supportedPaymentMethods,
			isReserveNowPayLaterSelected: booking?.isReserveNowPayLaterSelected,
			setForceValidate,
			validateBookingRequest,
			initiateBookingRequest,
			isCheckoutFlowSDKEnabledForCard,
			savedCardDetails,
		});

	const cancelBooking = (ctaType: string) => {
		trackEvent({
			eventName: 'Checkout Page CTA Clicked',
			'CTA Type': ctaType,
		});

		setIsOpen(true);
	};

	return (
		<>
			<BookingFlowHeader />
			<Conditional if={hasTransitioned}>
				<div className={layout}>
					<div className={leftLayout}>
						<BannerWithTimer
							bookingId={bookingId}
							errorMessage={errorMessage}
						/>
						<ReserveNowPaymentSection
							isReserveNowPayLaterDisabled={false}
							isReserveNowPayLaterSelected={
								booking?.isReserveNowPayLaterSelected
							}
							isRetryPage
						/>
						<PaymentMethods
							paymentMethod={paymentMethod}
							setPaymentMethod={setPaymentMethod}
							forceValidate={forceValidate}
							isDesktop
							savedCardDetails={savedCardDetails}
							setSavedCardDetails={setSavedCardDetails}
						/>
						<TotalPayable />
						<Conditional if={showTermsSection}>
							<div className={termsSectionLayout}>
								<TermsSection
									productTags={productTags}
									headoutCreditsTermsLink={
										CREDITS_TERMS_AND_CONDITIONS_LINK
									}
									host={host}
								/>
							</div>
						</Conditional>
						<div className={paymentButtonLayout}>
							<div>
								<PaymentMethodButton
									lang={lang}
									onClick={onRetryPaymentCTAClick}
									paypalSDKOnClick={
										onRetryPaymentCTAClick as any
									}
									getBookingRequest={getBookingRequest}
									onPaymentCapture={onStageChange}
									validateRequest={
										validateRequestWithToastMessage
									}
									callToAction={
										strings.RETRY_PAYMENT.RETRY_PAYMENT_CTA
									}
									isApplePaySelected={
										paymentMethod ===
										PAYMENT_METHOD.APPLE_PAY
									}
									isPayPalSelected={
										paymentMethod === PAYMENT_METHOD.PAYPAL
									}
									isGooglePaySelected={
										paymentMethod ===
										PAYMENT_METHOD.GOOGLE_PAY
									}
									isPayPalPayLaterSelected={
										paymentMethod ===
										PAYMENT_METHOD.PAYPAL_PAY_LATER
									}
								/>
								<Button
									as='button'
									size='medium'
									primaryText={
										strings.RETRY_PAYMENT.CANCEL_BOOKING_CTA
									}
									btnType='transparent'
									state='default'
									onClick={() =>
										cancelBooking('Cancel Booking')
									}
								/>
							</div>
						</div>
					</div>
					<div className={rightLayout}>
						<BookingItineraryCard
							id={id}
							productTags={productTags}
							onBookNowClick={onRetryPaymentCTAClick}
							bookingStatus={booking?.bookingResponse?.status}
							bookButtonText={
								strings.RETRY_PAYMENT.RETRY_PAYMENT_CTA
							}
							paymentMethod={paymentMethod}
							validateBookingRequest={() => {
								setForceValidate(true);
								return validateBookingRequest();
							}}
							getBookingRequest={getBookingRequest}
							paypalOnClick={onRetryPaymentCTAClick as any}
							onPaymentCapture={onStageChange}
							isReserveNowPayLaterSelected={
								booking?.isReserveNowPayLaterSelected
							}
							isRetryFlow
							onCancelBooking={() =>
								cancelBooking('Cancel Booking')
							}
						/>
					</div>
				</div>
			</Conditional>
			<Conditional if={isOpen}>
				<CancelBookingLayer
					isDesktop
					isOpen={isOpen}
					onClose={() => {
						trackEvent({
							eventName:
								ANALYTICS_EVENTS.CHECKOUT_PAGE
									.POPUP_CTA_CLICKED,
							[ANALYTICS_PROPERTIES.POPUP_TYPE]: 'Cancel Booking',
							'CTA Type': "No, don't cancel",
						});
						setIsOpen(false);
					}}
				/>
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
				/>
			</Conditional>
			<Conditional if={!hasTransitioned}>
				<Transition onTransitionEnd={() => setHasTransitioned(true)} />
			</Conditional>
		</>
	);
};
