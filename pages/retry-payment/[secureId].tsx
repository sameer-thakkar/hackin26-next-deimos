import { useEffect, useMemo } from 'react';
import Head from 'next/head';
import cookie from 'nookies';

import { renderError } from 'Server/errors';

import RenderOneOf from 'Components/common/renderOneOf';
import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';
import { RetryPayment as DesktopRetryPayment } from 'Components/desktop/retryPayment';
import { RetryPayment } from 'Components/mobile/retryPayment';

import { useCheckoutPageInfo } from 'Hooks/paymentRetry/useCheckoutPageInfo';
import { useFetchAndSetSavedCards } from 'Hooks/paymentRetry/useFetchAndSetSavedCards';
import { useHandleGatewayParams } from 'Hooks/paymentRetry/useHandleGatewayParam';
import { usePaymentGateway } from 'Hooks/paymentRetry/usePaymentGateway';
import { usePromoParity } from 'Hooks/paymentRetry/usePromoParity';
import { useUserFieldsParity } from 'Hooks/paymentRetry/useUserFieldsParity';
import { useFetchAndSetFingerprint } from 'Hooks/useFetchAndSetFingerprint';
import { useRiskifiedBeacon } from 'Hooks/useRiskifiedBeacon';
import { trackPageView } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';
import { getProductPageTitle } from 'Utils/productUtils';

import { fetchItineraryDetails } from 'Thunks/itinerary';
import { changePage } from 'Actions/page';

import { COOKIE, PAGE_TYPE } from 'Constants/constants';

type TItineraryDetails = {
	coupon: {
		code: string;
	} | null;
	bookings: Array<{
		bookingUserFields: [];
		tourId: string;
		id: string;
		tourGroupId: number;
		itineraryExtraCharges: Array<Record<string, any>>;
	}>;
	whatsappOptIn: boolean;
	failedReason?: {
		code?: string;
		title?: string;
		message?: string;
		localisedMessage?: string;
		metadata?: null;
		traceToken?: string;
	};
};

type TPaymentRetryProps = {
	secureId: string;
	itineraryDetails: TItineraryDetails;
};

const PaymentRetry = (props: TPaymentRetryProps) => {
	const isDesktop = PlatformUtils.isDesktop();
	const { itineraryDetails, secureId } = props;
	const { coupon, bookings, whatsappOptIn, failedReason } =
		itineraryDetails ?? {};
	const bookingId = bookings?.[0]?.id;
	const { product } = useBookingState();
	const title = getProductPageTitle(product);
	const fetchBreakupWithInsurance = useMemo(
		() =>
			bookings?.[0]?.itineraryExtraCharges?.find(
				extraCharge =>
					extraCharge?.extraChargeCode ===
					'CANCELLATION_INSURANCE_FEE',
			),
		[bookings],
	);

	useFetchAndSetFingerprint();
	usePaymentGateway();
	usePromoParity(coupon, !!fetchBreakupWithInsurance);
	useUserFieldsParity(bookings);
	useFetchAndSetSavedCards();
	useCheckoutPageInfo();
	const { errorMessage } = useHandleGatewayParams({
		secureId,
		localizedErrorMessageFromAPI: failedReason?.localisedMessage,
	});

	// Load Riskified beacon on payment pages (checkout/retry-payment)
	useRiskifiedBeacon();

	useEffect(() => {
		trackPageView({
			pageType: PAGE_TYPE.PAYMENT_RETRY,
		});
	}, []);

	return (
		<>
			<Head>
				<title>{title}</title>
			</Head>
			<RenderOneOf positionalConditions={[isDesktop]}>
				<DesktopRetryPayment
					bookingId={bookingId}
					errorMessage={errorMessage}
					whatsappOptIn={whatsappOptIn}
				/>
				<RetryPayment
					bookingId={bookingId}
					errorMessage={errorMessage}
					whatsappOptIn={whatsappOptIn}
				/>
			</RenderOneOf>
		</>
	);
};

PaymentRetry.getInitialProps = async (ctx: any) => {
	const { store, query, req, res } = ctx;
	const {
		secureId: secureIdFromQuery,
		lang,
		'cko-session-id': ckoSessionId,
		redirectType,
		redirect,
	} = query;
	const isServer = !!req;
	const cookies = isServer ? cookie.get(ctx) : cookie.get();
	const secureIdFromCookie = cookies[COOKIE.RETRY_PAYMENT];
	const isRedirectedFromPg = !!ckoSessionId || !!redirectType || !!redirect;

	if (secureIdFromCookie !== secureIdFromQuery && !isRedirectedFromPg) {
		return renderError(res, 404);
	}

	let itineraryDetails: TItineraryDetails | null = null;

	await Promise.all([
		store.dispatch(changePage(PAGE_TYPE.PAYMENT_RETRY)),
		store.dispatch(
			fetchItineraryDetails({
				lang,
				piid: secureIdFromQuery,
				isPaymentRetryPage: true,
				callback: (json: any) => {
					itineraryDetails = json;
				},
			}),
		),
	]);

	if (!itineraryDetails) {
		return renderError(res, 404);
	}

	return {
		itineraryDetails,
		secureId: secureIdFromQuery,
	};
};

export default PaymentRetry;
