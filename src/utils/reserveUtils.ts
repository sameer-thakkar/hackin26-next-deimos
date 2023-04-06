import {
	BOOKING_FLOW_TYPE,
	RESERVATION_SESSION_STORAGE_KEY,
} from 'Constants/constants';

import { read } from './sessionStoreUtil';

export const isReservedSessionExpired = ({ product, booking }: any) => {
	const savedSessions = JSON.parse(read(RESERVATION_SESSION_STORAGE_KEY));
	const { id } = product;
	const { selectedVariantId } = booking;
	if (
		!!savedSessions === false ||
		!!savedSessions[id] === false ||
		!!savedSessions[id][selectedVariantId] === false
	)
		return true;
	const expiryTime = new Date(
			savedSessions[id][selectedVariantId].sessionExpiry,
		),
		currentTime = new Date();
	return currentTime > expiryTime;
};

export const getSelectPageURL = (id: any) => {
	return `/book/${id}/select`;
};

export const isReservationFlow = (product: any) =>
	!!product?.flowType && product.flowType === BOOKING_FLOW_TYPE.RESERVATION;
