import { ActionTypes } from 'Actions/actions';

export const requestSeatSelectionValidation = (seatsData: any) => ({
	seatsData,
	type: ActionTypes.REQUEST_VALIDATED_SEAT_SELECTION,
});
export const receiveSeatSelectionValidation = (validationData: any) => ({
	validationData,
	type: ActionTypes.RECEIVE_VALIDATED_SEAT_SELECTION,
});
export const deleteInvalidSelectedSeat = (bookableId: any) => ({
	bookableId,
	type: ActionTypes.DELETE_INVALID_SELECTED_SEATS,
});
export const clearValidationSeatSelection = () => ({
	type: ActionTypes.CLEAR_SEAT_VALIDATION_SELECTION,
});
