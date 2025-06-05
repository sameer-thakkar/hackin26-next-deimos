import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import Head from 'next/head';
import cookie from 'nookies';

import { renderError } from 'Server/errors';

import RenderOneOf from 'Components/common/renderOneOf';
import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';
import { RetryPayment as DesktopRetryPayment } from 'Components/desktop/retryPayment';
import { RetryPayment } from 'Components/mobile/retryPayment';

import { useHandleGatewayParams } from 'Hooks/paymentRetry/useHandleGatewayParam';
import { usePaymentGateway } from 'Hooks/paymentRetry/usePaymentGateway';
import { usePromoParity } from 'Hooks/paymentRetry/usePromoParity';
import { useUserFieldsParity } from 'Hooks/paymentRetry/useUserFieldsParity';
import { useFetchAndSetFingerprint } from 'Hooks/useFetchAndSetFingerprint';
import { trackPageView } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';
import { getProductPageTitle } from 'Utils/productUtils';
import { getHost } from 'Utils/stateUtils';

import { fetchItineraryDetails } from 'Thunks/itinerary';
import { changePage } from 'Actions/page';

import { COOKIE, PAGE_TYPE } from 'Constants/constants';

type TPaymentRetryProps = {
	secureId: string;
	itineraryDetails: {
		coupon: {
			code: string;
		} | null;
		bookings: Array<{ bookingUserFields: []; tourId: string; id: string }>;
	};
};

const PaymentRetry = (props: TPaymentRetryProps) => {
	const isDesktop = PlatformUtils.isDesktop();
	const { itineraryDetails, secureId } = props;
	const { coupon, bookings } = itineraryDetails ?? {};
	const bookingId = bookings?.[0]?.id;
	const { product } = useBookingState();
	const host = useSelector(state => getHost(state));
	const title = getProductPageTitle(product, host);

	useFetchAndSetFingerprint();
	usePaymentGateway();
	usePromoParity(coupon);
	useUserFieldsParity(bookings);
	const { errorMessage } = useHandleGatewayParams(secureId);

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
				/>
				<RetryPayment
					bookingId={bookingId}
					errorMessage={errorMessage}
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

	let itineraryDetails = null;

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
