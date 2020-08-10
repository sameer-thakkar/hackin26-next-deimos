import { ActionTypes } from 'Actions/actions';
import { fromJS, Map } from 'immutable';
import { getSeatSelectionValidationData } from 'Utils/seatmapUtils';

const initialState = new Map({
	isFetching: null,
	invalidBookableFromSelectedSeats: null,
	isSelectedSeatsValid: null,
	modifiedInvalidBookableFromSelectedSeats: null,
});

export const selectedSeatsValidationDetails = (
	state = initialState,
	action,
) => {
	switch (action.type) {
		case ActionTypes.REQUEST_VALIDATED_SEAT_SELECTION: {
			return state
				.set('isFetching', true)
				.set('invalidBookableFromSelectedSeats', null);
		}
		case ActionTypes.RECEIVE_VALIDATED_SEAT_SELECTION: {
			const { validationData } = action;
			const {
				seatsSelectionValidationInfo,
				isSelectedSeatsValid,
			} = getSeatSelectionValidationData(validationData);
			return state
				.set('isFetching', false)
				.set(
					'invalidBookableFromSelectedSeats',
					fromJS(seatsSelectionValidationInfo),
				)
				.set(
					'modifiedInvalidBookableFromSelectedSeats',
					fromJS(seatsSelectionValidationInfo),
				)
				.set('isSelectedSeatsValid', isSelectedSeatsValid);
		}
		case ActionTypes.DELETE_INVALID_SELECTED_SEATS: {
			const { bookableId } = action;
			let modifiedInvalidBookableFromSelectedSeats = state.get(
				'modifiedInvalidBookableFromSelectedSeats',
			);
			if (!modifiedInvalidBookableFromSelectedSeats) {
				return state;
			}
			modifiedInvalidBookableFromSelectedSeats = modifiedInvalidBookableFromSelectedSeats.delete(
				bookableId,
			);
			return state.set(
				'modifiedInvalidBookableFromSelectedSeats',
				modifiedInvalidBookableFromSelectedSeats,
			);
		}
		default:
			return state;
	}
};
