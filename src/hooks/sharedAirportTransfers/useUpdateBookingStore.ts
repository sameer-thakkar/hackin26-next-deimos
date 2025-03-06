import { useEffect } from 'react';
import { useDispatch } from 'react-redux';

import type { TPropertiesSelectionState } from 'Containers/desktop/sharedAirportTransfers/interface';

import { getVariantId } from 'Utils/bookingFlowUtils';
import {
	generatePotentialPropertyValuesMap,
	isSelectionComplete,
} from 'Utils/sharedAirportTransfer/stateTransformationUtils';

import {
	setBookingSlot,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';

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

	const doesOnlyOneTripTypeExist =
		potentialPropertyValuesMap.TRIP_TYPE.length === 1;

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

		if (
			variantIdToSet &&
			tourIdToSet &&
			selectedDate &&
			!doesOnlyOneTripTypeExist
		) {
			dispatch(
				setBookingSlot({
					id: productId,
					pricing,
					time: pricing?.inventoryMap?.[selectedDate]?.[
						tourIdToSet
					]?.[0]?.startTime,
					tourId: tourIdToSet,
				}),
			);
		}
	}, [
		dispatch,
		finalFilteredTourIds.length,
		finalFilteredTourIds[0],
		productId,
		selectedDate,
		areAllProperitesSelected,
		disable,
		doesOnlyOneTripTypeExist,
	]);
};
