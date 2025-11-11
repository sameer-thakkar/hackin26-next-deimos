import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import Head from 'next/head';
import { useRouter } from 'next/router';

import { renderError } from 'Server/errors';

import RenderOneOf from 'Components/common/renderOneOf';
import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';
import { PaymentPage as DesktopPaymentPage } from 'Components/desktop/payment/paymentPage';
import { PaymentPage as MobilePaymentPage } from 'Components/mobile/payment/paymentPage';

import { useCheckoutPageInfo } from 'Hooks/paymentRetry/useCheckoutPageInfo';
import { useFetchAndSetSavedCards } from 'Hooks/paymentRetry/useFetchAndSetSavedCards';
import { usePaymentGateway } from 'Hooks/paymentRetry/usePaymentGateway';
import { useUserFieldsParity } from 'Hooks/paymentRetry/useUserFieldsParity';
import { useFetchAndSetFingerprint } from 'Hooks/useFetchAndSetFingerprint';
import { trackPageView } from 'Utils/analytics';
import { getManageBookingUrl } from 'Utils/bookingUtils';
import { handlePostRedirectionParams } from 'Utils/paymentServices';
import PlatformUtils from 'Utils/platformUtils';
import { getProductPageTitle } from 'Utils/productUtils';

import type { TItineraryDetails } from 'Thunks/itinerary';
import { fetchItineraryDetails } from 'Thunks/itinerary';
import { setPaymentError } from 'Actions/booking';
import { changePage } from 'Actions/page';

import { PAGE_TYPE, POST_PAYMENT_REDIRECTION_TYPE } from 'Constants/constants';

type TPaymentProps = {
	itineraryDetails: TItineraryDetails;
	secureId: string;
};

const PaymentPage = ({ itineraryDetails, secureId }: TPaymentProps) => {
	const isDesktop = PlatformUtils.isDesktop();
	const { bookings, whatsappOptIn } = itineraryDetails ?? {};
	const { product } = useBookingState();
	const title = getProductPageTitle(product);
	const dispatch = useDispatch();
	const router = useRouter();
	const { source } = router.query;

	useFetchAndSetFingerprint();
	usePaymentGateway();
	useUserFieldsParity(bookings);
	useFetchAndSetSavedCards();
	useCheckoutPageInfo();

	const { id, lang, host } = useBookingState();

	const manageBookingUrl = getManageBookingUrl({
		itineraryDetails,
		lang,
		host,
	});

	useEffect(() => {
		trackPageView({
			pageType: PAGE_TYPE.PAYMENT,
			source,
			secureId,
		});
		handlePostRedirectionParams({
			id,
			lang,
			shouldInvokePaymentRetry: false,
			secureIdFromParam: secureId,
			manageBookingUrl: manageBookingUrl,
			postPaymentRedirect: POST_PAYMENT_REDIRECTION_TYPE.MANAGE_BOOKING,
			onPaymentError: (params: any) => {
				dispatch(setPaymentError(params));
			},
		});
	}, []);

	return (
		<>
			<Head>
				<title>{title}</title>
			</Head>
			<RenderOneOf positionalConditions={[isDesktop]}>
				<DesktopPaymentPage whatsappOptIn={whatsappOptIn} />
				<MobilePaymentPage whatsappOptIn={whatsappOptIn} />
			</RenderOneOf>
		</>
	);
};

PaymentPage.getInitialProps = async (ctx: any) => {
	const { store, query, res } = ctx;
	const { secureId: secureIdFromQuery, lang } = query;

	let itineraryDetails: TItineraryDetails | null = null;

	await Promise.all([
		store.dispatch(changePage(PAGE_TYPE.PAYMENT)),
		store.dispatch(
			fetchItineraryDetails({
				lang,
				piid: secureIdFromQuery,
				includeCardDetails: true,
				isPaymentPage: true,
				callback: (json: any) => {
					itineraryDetails = json;
				},
			}),
		),
	]);

	if (!itineraryDetails) {
		return renderError(res, 404);
	}

	const redirectUrl = getManageBookingUrl({ itineraryDetails });
	if (!(itineraryDetails as TItineraryDetails)?.bnpl?.isEligibleForPayNow) {
		if (redirectUrl) {
			if (res) {
				res.writeHead(302, { Location: redirectUrl });
				res.end();
			} else if (typeof window !== 'undefined') {
				window.location.replace(redirectUrl);
			}
			return {
				statusCode: 302,
				redirect: redirectUrl,
			};
		} else {
			return renderError(res, 404);
		}
	}

	return {
		itineraryDetails,
		secureId: secureIdFromQuery,
	};
};

export default PaymentPage;
