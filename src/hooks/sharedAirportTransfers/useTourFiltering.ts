import { useState } from 'react';

import {
	generatePotentialPropertyValuesMap,
	getAvailableTourIdPropertiesMap,
	getInitialSelectionState,
	sequentiallyFilterProperties,
} from 'Utils/sharedAirportTransfer/stateTransformationUtils';

export const useTourFiltering = ({
	pricing,
	availableToursIdsForSelectedDate,
	selectedDate,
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

	const [selectionState, setSelectionState] = useState(() =>
		getInitialSelectionState({
			allAvailableTourIdPropertiesMap: availableTourIdProperitesMap,
			inventoryForDate: pricing?.inventoryMap?.[selectedDate],
			selectedTourId,
			potentialPropertyValuesMap,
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
