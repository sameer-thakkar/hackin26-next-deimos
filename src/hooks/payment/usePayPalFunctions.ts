import { useCallback, useMemo, useRef } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useDispatch, useSelector } from 'react-redux';

import { sendException } from 'Utils/coralogix/log';
import fetch from 'Utils/fetchWrapper';
import { pollPaymentStatusService } from 'Utils/paymentServices';
import { handleBookingErrorState } from 'Utils/paymentUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { madeBooking } from 'Actions/booking';

import {
	BOOKING_STATUS,
	LIVE_PRICING,
	LOG_CATEGORIES,
	LOG_LEVELS,
	PAYMENT_METHOD,
} from 'Constants/constants';

type UsePayPalFunctionsProps = {
	paypalSDKOnClick: (...arg: any) => Promise<any> | undefined;
	validateRequest: () => { isValid: boolean; error: any } | undefined;
	getBookingRequest: () => any;
	onPaymentCapture: () => void;
	buttonType: 'paypal' | 'payLater';
	shouldRedirectToRetryPage?: boolean;
	resetBookingResponseOnError?: boolean;
};

export const usePayPalFunctions = ({
	paypalSDKOnClick,
	validateRequest,
	getBookingRequest,
	onPaymentCapture,
	buttonType,
	shouldRedirectToRetryPage = true,
	resetBookingResponseOnError = true,
}: UsePayPalFunctionsProps) => {
	const intl = useIntlAdapter();
	const failureMessage = useMemo(
		() => ({
			message: intl.t('FAILED_PAYMENT_RETRY'),
			code: 8000,
		}),
		[intl],
	);
	const dispatch = useDispatch();
	const shouldInvokeErrorFlow = useRef<boolean>(true);
	const pollingCountRef = useRef<number>(0);

	const hostName = useSelector((state: RootStateOrAny) =>
		getApiCDNBaseUrl({ state }),
	);

	const onFail = useCallback(
		(err: Record<string, string | number>) => {
			const bookingRequest = getBookingRequest();
			const bookingResponse = bookingRequest?.booking?.bookingResponse;
			const hasErrorBeenHandled =
				bookingResponse?.status === BOOKING_STATUS.ERROR;
			const secureId = bookingResponse?.secureId;

			if (!hasErrorBeenHandled && shouldInvokeErrorFlow.current) {
				handleBookingErrorState({
					bookingResponse,
					bookingRequest,
					hostName,
					dispatch,
					err: {
						...(err ?? {}),
						metadata: shouldRedirectToRetryPage
							? {
									redirectFlowType: BOOKING_STATUS.RETRY,
									publicItineraryId: secureId,
							  }
							: err?.metadata,
					},
					resetBookingResponse: resetBookingResponseOnError,
				});
			}

			sendException({
				exception: `PayPal ${
					buttonType === 'payLater' ? 'Pay Later ' : ''
				}Button Error`,
				severity: LOG_LEVELS.WARNING as any,
				methodName: `onFail_Paypal${
					buttonType === 'payLater' ? 'PayLater' : ''
				}Button`,
				metaData: err,
				category: LOG_CATEGORIES.CLIENT_EXCEPTION,
			});
		},
		[dispatch, getBookingRequest, hostName, buttonType],
	);

	const onSuccess = useCallback(
		(bookingRequest: any) => {
			dispatch(
				madeBooking({
					id: bookingRequest.id,
					status: BOOKING_STATUS.SUCCESSFUL,
				}),
			);
			onPaymentCapture();
		},
		[dispatch, onPaymentCapture],
	);

	const validatePaymentStatus = useCallback(async () => {
		const bookingRequest = getBookingRequest();
		const bookingResponse = bookingRequest?.booking?.bookingResponse;
		const secureId = bookingResponse?.secureId;

		await pollPaymentStatusService({
			secureId: secureId as string,
			failPaymentStatusCb: () => {
				onFail(failureMessage);
			},
			successPaymentStatusCb: () => {
				onSuccess(bookingRequest);
			},
			paymentType:
				buttonType === 'payLater'
					? PAYMENT_METHOD.PAYPAL_PAY_LATER
					: PAYMENT_METHOD.PAYPAL,
		});
	}, [getBookingRequest, onFail, onSuccess, buttonType, failureMessage]);

	const handleVerificationFlow = useCallback(async () => {
		const bookingRequest = getBookingRequest();
		const bookingResponse = bookingRequest?.booking?.bookingResponse;
		const paymentContextId =
			bookingResponse?.chargeAction?.actionData?.payment_context_id;
		const secureId = bookingResponse?.secureId;

		// Verify payment inline
		await fetch(
			`${hostName}/api/v1/itineraries/${secureId}/verify-payment?redirectResult=${encodeURIComponent(
				paymentContextId,
			)}`,
		);
		await validatePaymentStatus();
	}, [hostName, validatePaymentStatus]);

	const onApprove = useCallback(async () => {
		try {
			await handleVerificationFlow();
		} catch (e: any) {
			onFail(e);
		}
	}, [getBookingRequest, handleVerificationFlow, onFail]);

	const createOrder = useCallback(async () => {
		try {
			const response = await paypalSDKOnClick();
			const bookingRequest = getBookingRequest();
			pollingCountRef.current = 0;

			if (response === LIVE_PRICING.PRICE_CHANGED) {
				shouldInvokeErrorFlow.current = false;
				dispatch(
					madeBooking({
						id: bookingRequest.id,
						status: '',
					}),
				);

				return null;
			}

			return response?.chargeAction?.actionData?.partner_order_id;
		} catch (err) {
			shouldInvokeErrorFlow.current = false;
			return null;
		}
	}, [paypalSDKOnClick, getBookingRequest, dispatch]);

	const onClick = useCallback(
		(_: any, actions: { resolve: () => void; reject: () => void }) => {
			const validatedData = validateRequest();
			shouldInvokeErrorFlow.current = true;

			if (validatedData?.isValid) {
				return actions.resolve();
			}

			return actions.reject();
		},
		[validateRequest],
	);

	const onCancel = useCallback(
		() => onFail(failureMessage),
		[onFail, failureMessage],
	);
	const onError = useCallback(
		() => onFail(failureMessage),
		[onFail, failureMessage],
	);

	return {
		onFail,
		onSuccess,
		validatePaymentStatus,
		onApprove,
		createOrder,
		onClick,
		onCancel,
		onError,
		shouldInvokeErrorFlow,
		pollingCountRef,
	};
};
