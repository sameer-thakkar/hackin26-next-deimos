import { useEffect } from 'react';
import { useDispatch } from 'react-redux';

import { TPropertiesSelectionState } from 'Containers/desktop/sharedAirportTransfers/interface';

import { getVariantId } from 'Utils/bookingFlowUtils';
import {
	generatePotentialPropertyValuesMap,
	isSelectionComplete,
} from 'Utils/sharedAirportTransfer/stateTransformationUtils';

import { setBookingTourId, setBookingVariantId } from 'Actions/booking';

export const useUpdateBookingStore = ({
	finalFilteredTourIds,
	pricing,
	productId,
	selectedDate,
	selectionState,
	disable = false,
}: {
	finalFilteredTourIds: string[];
	pricing: any;
	productId: number;
	selectedDate: string;
	selectionState: TPropertiesSelectionState;
	disable?: boolean;
}) => {
	const dispatch = useDispatch();

	const potentialPropertyValuesMap = generatePotentialPropertyValuesMap(
		pricing?.tours,
	);

	const areAllProperitesSelected = isSelectionComplete(
		selectionState,
		potentialPropertyValuesMap,
	);

	useEffect(() => {
		if (!areAllProperitesSelected) {
			dispatch(
				setBookingTourId({
					id: productId,
					tourId: null,
				}),
			);

			dispatch(
				setBookingVariantId({
					id: productId,
					variantId: null,
				}),
			);
		}
	}, [dispatch, areAllProperitesSelected, productId]);

	useEffect(() => {
		if (!areAllProperitesSelected || disable) {
			return;
		}

		const tourIdToSet =
			finalFilteredTourIds.length === 1
				? Number(finalFilteredTourIds[0])
				: null;

		const variantIdToSet =
			finalFilteredTourIds.length === 1
				? Number(getVariantId(pricing, tourIdToSet))
				: null;

		dispatch(
			setBookingTourId({
				id: productId,
				tourId: tourIdToSet,
			}),
		);

		dispatch(
			setBookingVariantId({
				id: productId,
				variantId: variantIdToSet,
			}),
		);
	}, [
		dispatch,
		finalFilteredTourIds.length,
		finalFilteredTourIds[0],
		productId,
		selectedDate,
		areAllProperitesSelected,
		disable,
	]);
};
