import { useState } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { css } from '@headout/pixie/css';

import TermsSection from 'Containers/common/termsSection';
import BookingFlowHeader from 'Containers/desktop/bookingFlowHeader';

import Conditional from 'Components/common/conditional';
import PaymentFailureModal from 'Components/common/paymentFailureModal';
import { PaymentMethodButton } from 'Components/common/paymentMethodButton';
import { BookingItineraryCard } from 'Components/desktop/bookingItineraryCard/bookingItineraryCard';
import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';
import { useTermsAndConditionContext } from 'Components/desktop/bookingItineraryCard/hooks/useTermsAndConditionContext';
import { TotalPayable } from 'Components/desktop/payment/totalPayable';
import { useInvokeBookingRequest } from 'Components/mobile/retryPayment/hooks/useInvokeBookingRequest';
import { PaymentMethods } from 'Components/mobile/retryPayment/paymentMethods';

import { useSavedCardStateHandler } from 'Hooks/paymentRetry/useSavedCardStateHandler';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import { getHost, getProductTags } from 'Utils/stateUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';

import { setPaymentError } from 'Actions/booking';

import {
	CREDITS_TERMS_AND_CONDITIONS_LINK,
	PAYMENT_METHOD,
	type TPaymentMethod,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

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
});

const paymentButtonLayout = css({
	paddingTop: 'space.20',
	paddingBottom: 'space.24',

	'& > div': {
		width: '50%',
	},
});

export const PaymentPage = ({ whatsappOptIn }: { whatsappOptIn: boolean }) => {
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

	const { id, booking, lang, product } = useBookingState();
	const { showTermsSection } = useTermsAndConditionContext({ id });
	const { savedCardDetails, setSavedCardDetails } =
		useSavedCardStateHandler();

	const {
		validateBookingRequest,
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

	const onCtaClick = () =>
		onPayNowCtaClick({
			id,
			flowType: getAnalyticsFlowType(product),
		});
	return (
		<>
			<BookingFlowHeader />
			<div className={layout}>
				<div className={leftLayout}>
					<div
						className={css({
							marginBottom: 'space.16',
						})}
					>
						<PaymentMethods
							paymentMethod={paymentMethod}
							setPaymentMethod={setPaymentMethod}
							forceValidate={forceValidate}
							isDesktop
							savedCardDetails={savedCardDetails}
							setSavedCardDetails={setSavedCardDetails}
							getBookingRequest={getBookingRequest}
							onStageChange={onStageChange}
							isPayNowPage
							showBnplSavedCard
						/>
					</div>
					<TotalPayable isPaymentPage id={id} />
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
								onClick={onCtaClick}
								paypalSDKOnClick={onCtaClick as any}
								getBookingRequest={getBookingRequest}
								onPaymentCapture={onStageChange}
								validateRequest={
									validateRequestWithToastMessage
								}
								callToAction={
									strings.RESERVE_NOW_PAY_LATER.PAY_NOW
								}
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
						</div>
					</div>
				</div>
				<div className={rightLayout}>
					<BookingItineraryCard
						id={id}
						productTags={productTags}
						onBookNowClick={onCtaClick}
						bookingStatus={booking?.bookingResponse?.status}
						bookButtonText={strings.RESERVE_NOW_PAY_LATER.PAY_NOW}
						paymentMethod={paymentMethod}
						validateBookingRequest={() => {
							setForceValidate(true);
							return validateBookingRequest();
						}}
						getBookingRequest={getBookingRequest}
						paypalOnClick={onCtaClick as any}
						onPaymentCapture={onStageChange}
						isReserveNowPayLaterSelected={
							booking?.isReserveNowPayLaterSelected
						}
						shouldSkipFetchBreakup
						isPaymentPage
						shouldRedirectToRetryPage={false}
						resetBookingResponseOnError={false}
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
					isPaymentPage
				/>
			</Conditional>
		</>
	);
};
