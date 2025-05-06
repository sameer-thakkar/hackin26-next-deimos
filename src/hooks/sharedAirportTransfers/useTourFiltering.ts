import { useState } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import {
	generatePotentialPropertyValuesMap,
	getAvailableTourIdPropertiesMap,
	getInitialSelectionState,
	sequentiallyFilterProperties,
} from 'Utils/sharedAirportTransfer/stateTransformationUtils';
import { getProduct } from 'Utils/stateUtils';

import { BOOKING_FLOW_TYPE } from 'Constants/constants';

export const useTourFiltering = ({
	pricing,
	availableToursIdsForSelectedDate,
	selectedTourId,
}: {
	pricing: any;
	availableToursIdsForSelectedDate: number[];
	selectedDate: string;
	selectedTourId: number;
}) => {
	const availableTourIdProperitesMap = getAvailableTourIdPropertiesMap(
		pricing?.tours,
		availableToursIdsForSelectedDate,
	);

	const router = useRouter();
	const { id: productId } = router.query;
	const product = useSelector(state => getProduct(state, productId));
	const isPointToPointTransfer =
		product?.flowType === BOOKING_FLOW_TYPE.POINT_TO_POINT_TRANSPORT;

	const potentialPropertyValuesMap = generatePotentialPropertyValuesMap(
		pricing?.tours,
	);

	const [selectionState, setSelectionState] = useState(() =>
		getInitialSelectionState({
			allAvailableTourIdPropertiesMap: availableTourIdProperitesMap,
			selectedTourId,
			potentialPropertyValuesMap,
			query: router.query,
			isPointToPointTransfer,
		}),
	);

	// Compute the filtered properties based on the current selection state
	const { availableProperitesBasedOnSelection, filteredTourPropertiesMap } =
		sequentiallyFilterProperties(
			availableTourIdProperitesMap,
			selectionState,
		);

	const finalFilteredTourIds = Object.keys(filteredTourPropertiesMap);

	return {
		potentialPropertyValuesMap,
		availableTourIdProperitesMap,
		selectionState,
		setSelectionState,
		availableProperitesBasedOnSelection,
		finalFilteredTourIds,
	};
};
