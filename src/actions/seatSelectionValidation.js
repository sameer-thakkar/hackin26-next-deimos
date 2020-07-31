import { ActionTypes } from 'Actions/actions';

export const requestSeatSelectionValidation = seatsData => ({
	seatsData,
	type: ActionTypes.REQUEST_VALIDATED_SEAT_SELECTION,
});
export const receiveSeatSelectionValidation = validationData => ({
	validationData,
	type: ActionTypes.RECEIVE_VALIDATED_SEAT_SELECTION,
});
export const deleteInvalidSelectedSeat = bookableId => ({
	bookableId,
	type: ActionTypes.DELETE_INVALID_SELECTED_SEATS,
});
