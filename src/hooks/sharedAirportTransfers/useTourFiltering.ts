import { useState } from 'react';
import { useRouter } from 'next/router';

import {
	generatePotentialPropertyValuesMap,
	getAvailableTourIdPropertiesMap,
	getInitialSelectionState,
	sequentiallyFilterProperties,
} from 'Utils/sharedAirportTransfer/stateTransformationUtils';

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

	const potentialPropertyValuesMap = generatePotentialPropertyValuesMap(
		pricing?.tours,
	);

	const router = useRouter();

	const [selectionState, setSelectionState] = useState(() =>
		getInitialSelectionState({
			allAvailableTourIdPropertiesMap: availableTourIdProperitesMap,
			selectedTourId,
			potentialPropertyValuesMap,
			query: router.query,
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
