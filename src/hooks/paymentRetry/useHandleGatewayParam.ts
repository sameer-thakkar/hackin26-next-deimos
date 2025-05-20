import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import Cookies from 'js-cookie';

import { useBookingState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';

import { sendCoralogixLog } from 'Utils/coralogix/log';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { confirmPayment } from 'Utils/paymentUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getSandboxID } from 'Utils/stateUtils';
import { isQueryValid, removeMultiplePageQueries } from 'Utils/urlUtils';

import { setBookingResponseData } from 'Actions/booking';

import {
	COOKIE,
	IDEAL_3DS_FAIL_PAYMENT_ERROR_MESSAGE,
	LOG_LEVELS,
	PAYMENT_METHOD,
	QUERY_PARAM,
	THREE_DS_REDIRECT_TYPE,
} from 'Constants/constants';
import { EXPERIMENT_NAMES } from 'Constants/experiments';
import { strings } from 'Constants/strings';

// This handles failures for Checkout cards and iDeal
export const useHandleGatewayParams = (secureId: string) => {
	const isDesktop = PlatformUtils.isDesktop();
	const errorMessageFromCookies = Cookies.get(
		COOKIE.RETRY_PAYMENT_FAILURE_MESSAGE,
	);
	const [errorMessage, setErrorMessage] = useState(errorMessageFromCookies);
	const dispatch = useDispatch();
	const { query } = useRouter();
	const { id } = useBookingState();
	const hsid = useSelector(getSandboxID);

	const getQueryFromUrl = (queryKey: string) =>
		isQueryValid(query, queryKey) ? query[queryKey] : '';

	const redirectType = getQueryFromUrl(QUERY_PARAM.REDIRECT);
	const ckoSessionId = getQueryFromUrl(QUERY_PARAM.CKO_SESSION_ID);
	const localizedErrorMessage = getQueryFromUrl(
		QUERY_PARAM.LOCALIZED_ERROR_MESSAGE,
	);

	const handlePostRedirectionParams = async () => {
		if (
			redirectType === THREE_DS_REDIRECT_TYPE.FAILURE ||
			redirectType === PAYMENT_METHOD.IDEAL
		) {
			Cookies.set(COOKIE.RETRY_PAYMENT, secureId);
			if (secureId && ckoSessionId) {
				await confirmPayment({
					secureId,
					sessionId: ckoSessionId,
					status: 'fail',
				});
			}

			const showLocalizedMessage =
				redirectType === THREE_DS_REDIRECT_TYPE.FAILURE &&
				localizedErrorMessage
					? localizedErrorMessage
					: undefined;

			if (showLocalizedMessage) {
				Cookies.set(
					COOKIE.RETRY_PAYMENT_FAILURE_MESSAGE,
					localizedErrorMessage as string,
				);
				setErrorMessage(localizedErrorMessage as string);
			} else {
				Cookies.remove(COOKIE.RETRY_PAYMENT_FAILURE_MESSAGE);
				setErrorMessage(strings.RETRY_PAYMENT.PAYMENT_FAILED_DESC);
			}

			getABTestingVariantBySandboxId(
				isDesktop
					? EXPERIMENT_NAMES.PAYMENT_RETRY_EXPERIMENT_DWEB
					: EXPERIMENT_NAMES.PAYMENT_RETRY_EXPERIMENT_MWEB,
				hsid,
			);

			sendCoralogixLog({
				title: IDEAL_3DS_FAIL_PAYMENT_ERROR_MESSAGE,
				severity: LOG_LEVELS.INFO as any,
				id: String(id),
				metaData: {
					message: strings.THREE_DS_FAILURE,
					code: 8000,
					page: 'Payment Failure Page',
				},
				methodName: 'handlePostRedirectionParams',
			});
		}

		removeMultiplePageQueries([
			QUERY_PARAM.REDIRECT,
			QUERY_PARAM.CKO_SESSION_ID,
			QUERY_PARAM.REDIRECT_RESULT,
			QUERY_PARAM.RESULT_CODE,
			QUERY_PARAM.LOCALIZED_ERROR_MESSAGE,
		]);

		dispatch(
			setBookingResponseData({
				id,
				resetBookingResponse: true,
			}),
		);
	};

	useEffect(() => {
		handlePostRedirectionParams();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return { errorMessage };
};
