import { useMemo } from 'react';
import type { BaseRouter } from 'next/dist/shared/lib/router/router';
import type { Booking } from 'src/types/booking';
import type { Pricing } from 'src/types/pricing';

import { isOnRequest } from 'Utils/bookingUtils';
import { isNonEmptyObject } from 'Utils/gen';
import { getQueryFromURLByName } from 'Utils/urlUtils';

import {
	BOOKING_FLOW_TYPE,
	BOOKING_STATUS,
	PAYMENT_METHOD,
	QUERY_PARAM,
} from 'Constants/constants';

import type { TSupportedPaymentMethods } from '../../utils/mappedProps';

type TBookingReqProcessingStatus = {
	product?: any;
	booking?: Booking;
	pricing?: Pricing;
	cookies?: Record<string, string>;
	supportedPaymentMethods?: TSupportedPaymentMethods;
	location?:
		| {
				query: any;
				pathname: string;
				search: string;
				asPath: string;
				href: string;
		  }
		| BaseRouter;
};

export const useBookingReqProcessingStatus = ({
	product,
	booking,
	pricing,
	cookies,
	supportedPaymentMethods,
	location,
}: TBookingReqProcessingStatus) => {
	const redirectType = useMemo(() => {
		return getQueryFromURLByName(
			typeof window !== 'undefined' ? window?.location : location,
			QUERY_PARAM.REDIRECT,
		);
	}, [location]);

	const bookingStatus = useMemo(() => {
		if (
			!product ||
			!booking ||
			!pricing ||
			!isNonEmptyObject(product) ||
			!isNonEmptyObject(booking) ||
			!isNonEmptyObject(pricing)
		) {
			return null;
		}

		return getBookingStatus({ product, booking, pricing, cookies });
	}, [product, booking, pricing, cookies]);

	const paymentMethod = supportedPaymentMethods?.[0]?.paymentMethod;

	const isBookingStatusPending = useMemo(() => {
		return (
			bookingStatus === BOOKING_STATUS.PENDING ||
			redirectType === PAYMENT_METHOD.FPX_ONLINE_BANKING ||
			redirectType === PAYMENT_METHOD.AFFIRM ||
			((paymentMethod === PAYMENT_METHOD.PAYPAL ||
				paymentMethod === PAYMENT_METHOD.PAYPAL_PAY_LATER) &&
				bookingStatus === BOOKING_STATUS.UNCAPTURED)
		);
	}, [bookingStatus, redirectType, paymentMethod]);

	const paymentError = booking?.paymentError;

	return {
		isBookingStatusPending,
		paymentError,
	};
};

const getBookingStatus = ({
	product,
	booking,
	pricing,
	cookies,
}: {
	product: any;
	booking: Booking;
	pricing: Pricing;
	cookies?: any;
}) => {
	if (
		isBookingOnRequest({
			pricing,
			booking,
			cookies,
		}) &&
		product?.flowType !== BOOKING_FLOW_TYPE.SEATMAP
	) {
		return BOOKING_STATUS.ON_REQUEST;
	}

	return booking?.bookingResponse?.status;
};

const isBookingOnRequest = ({
	pricing,
	booking,
	cookies,
}: {
	pricing: any;
	booking: any;
	cookies?: any;
}) => {
	return isOnRequest(pricing, booking, cookies);
};
