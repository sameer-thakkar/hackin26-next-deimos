import { read, write } from 'Utils/sessionStoreUtil';

import { ActionTypes } from 'Actions/actions';

export const reserveSeats = ({
	id,
	selectedDate,
	selectedTime,
	selectedPax,
	selectedVariantId,
}: any) => ({
	id: String(id),
	type: ActionTypes.REQUEST_RESERVE_SESSION_KEY,
	selectedDate,
	selectedTime,
	selectedPax,
	selectedVariantId,
});

export const cancelReservation = ({
	id,
	selectedVariantId,
}: {
	id: string;
	selectedVariantId: string;
}) => ({
	id: String(id),
	type: ActionTypes.CANCEL_RESERVE_SESSION_KEY,
	selectedVariantId,
});

export const receiveSessionKey = ({
	id,
	selectedVariantId,
	payload,
	error,
}: any) => {
	let savedSessions = JSON.parse(read('reservationSessions') ?? null);
	if (error) return null;
	if (savedSessions) {
		const existingSessions = savedSessions[id];
		savedSessions = {
			...savedSessions,
			[String(id)]: {
				...existingSessions,
				[String(selectedVariantId)]: payload,
			},
		};
	} else {
		savedSessions = {
			[String(id)]: {
				[String(selectedVariantId)]: payload,
			},
		};
	}
	write('reservationSessions', JSON.stringify(savedSessions));
	return {
		id,
		selectedVariantId,
		type: ActionTypes.RECEIVE_RESERVE_SESSION_KEY,
		payload,
	};
};
