import { useState } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import {
	generatePotentialPropertyValuesMap,
	getAvailableTourIdPropertiesMap,
	getInitialSelectionState,
	sequentiallyFilterProperties,
} from 'Utils/sharedAirportTransfer/stateTransformationUtils';
import { getSandboxID } from 'Utils/stateUtils';

import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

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

	const sandboxId = useSelector(getSandboxID);

	const router = useRouter();

	const [selectionState, setSelectionState] = useState(() =>
		getInitialSelectionState({
			allAvailableTourIdPropertiesMap: availableTourIdProperitesMap,
			inventoryForDate: pricing?.inventoryMap?.[selectedDate],
			selectedTourId,
			potentialPropertyValuesMap,
			preSelectTier:
				getABTestingVariantBySandboxId(
					EXPERIMENT_NAMES.SHARED_AT_AUTO_SELECT_TIER_AND_SINGLE_TIME_ON_PAX_DRAWER,
					sandboxId,
					true,
				) ===
				VARIANTS.SHARED_AT_AUTO_SELECT_TIER_AND_SINGLE_TIME_ON_PAX_DRAWER_TREATMENT,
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
