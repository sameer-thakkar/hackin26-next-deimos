import type { TPropertiesSelectionState } from 'Containers/desktop/sharedAirportTransfers/interface';

import {
	DIRECTION_OPTIONS,
	TOUR_PROPERTY_TYPE,
} from 'Constants/sharedAirportTransfers';

import type { TTourIdPropertiesMap } from './types';

/**
 * Matches the `TO_FROM_AIRPORT` tour direction property with `FROM_AIRPORT` or `TO_AIRPORT` selection state.
 */
export function isDirectionCompatibleWithBothAirportDirections(
	selectedProperty: {
		value: string | null;
		type: string;
	},
	tourProperty: {
		value: string | null;
		type: string;
	},
): boolean {
	return (
		selectedProperty.type === TOUR_PROPERTY_TYPE.DIRECTION &&
		tourProperty.value === 'TO_FROM_AIRPORT' &&
		(selectedProperty.value === DIRECTION_OPTIONS.FROM_AIRPORT ||
			selectedProperty.value === DIRECTION_OPTIONS.TO_AIRPORT)
	);
}

export const filterTourPropertiesMap = (
	availableTourIdPropertiesMap: TTourIdPropertiesMap,
	selectedProperty: {
		value: string | null;
		type: string;
	},
	selectionState?: TPropertiesSelectionState,
) => {
	const filteredTourPropertiesMap = {} as TTourIdPropertiesMap;

	for (const tourId in availableTourIdPropertiesMap) {
		const tourProperties = availableTourIdPropertiesMap[tourId];
		const matchingProperties = tourProperties.filter(tourProperty => {
			// true if property does not have a value in tourProperties
			if (selectedProperty.value === null) {
				return true;
			}
			// Special case when tourProperty has DIRECTION === 'TO_FROM_AIRPORT'
			if (
				isDirectionCompatibleWithBothAirportDirections(
					selectedProperty,
					tourProperty,
				)
			) {
				return true;
			}

			if (
				selectedProperty.type === 'DIRECTION' &&
				selectedProperty.value === 'FROM_SOURCE_TO_DESTINATION'
			) {
				if (tourProperty.type === 'TO_DESTINATION') {
					return true;
				}

				if (tourProperty.type === 'FROM_SOURCE') {
					return selectionState?.FROM_SOURCE
						? tourProperty.value === selectionState?.FROM_SOURCE
						: true;
				}
			}

			if (
				selectedProperty.type === 'DIRECTION' &&
				selectedProperty.value === 'TO_SOURCE_FROM_DESTINATION'
			) {
				if (tourProperty.type === 'FROM_SOURCE') {
					return selectionState?.TO_DESTINATION
						? tourProperty.value === selectionState?.TO_DESTINATION
						: true;
				}

				if (tourProperty.type === 'TO_DESTINATION') {
					return true;
				}
			}

			if (selectedProperty?.type === 'TO_DESTINATION') {
				if (
					selectionState?.DIRECTION === 'TO_SOURCE_FROM_DESTINATION'
				) {
					return tourProperty.value === selectionState?.FROM_SOURCE;
				}

				if (
					selectionState?.DIRECTION === 'FROM_SOURCE_TO_DESTINATION'
				) {
					return (
						tourProperty.value === selectionState?.TO_DESTINATION
					);
				}
			}

			if (selectedProperty?.type === 'FROM_SOURCE') {
				if (
					selectionState?.DIRECTION === 'TO_SOURCE_FROM_DESTINATION'
				) {
					return (
						tourProperty.value === selectionState?.TO_DESTINATION
					);
				}

				if (
					selectionState?.DIRECTION === 'FROM_SOURCE_TO_DESTINATION'
				) {
					return tourProperty.value === selectionState?.FROM_SOURCE;
				}
			}

			return (
				tourProperty.type === selectedProperty.type &&
				tourProperty.value === selectedProperty.value
			);
		});

		if (matchingProperties.length) {
			filteredTourPropertiesMap[tourId] = tourProperties;
		}
	}

	return filteredTourPropertiesMap;
};

export function findMatchingToursBasedOnSelection(
	tourIdPropertiesMap: TTourIdPropertiesMap,
	selectionState: TPropertiesSelectionState,
): string[] {
	const matchingKeys: string[] = [];

	Object.entries(tourIdPropertiesMap).forEach(([tourId, properties]) => {
		const isMatch = properties.every(({ type, value }) => {
			if (
				selectionState[type as keyof TPropertiesSelectionState] == null
			) {
				return true; // Skip comparison if selection state for this property is null or undefined
			}
			// Special case when tourProperty has DIRECTION === 'TO_FROM_AIRPORT'
			if (
				isDirectionCompatibleWithBothAirportDirections(
					{
						type,
						value: selectionState[
							type as keyof TPropertiesSelectionState
						],
					},
					{ type, value },
				)
			) {
				return true;
			}

			if (selectionState.DIRECTION === 'FROM_SOURCE_TO_DESTINATION') {
				if (type === 'TO_DESTINATION') {
					return value === selectionState.TO_DESTINATION;
				}

				if (type === 'FROM_SOURCE') {
					return value === selectionState.FROM_SOURCE;
				}
			}

			if (selectionState.DIRECTION === 'TO_SOURCE_FROM_DESTINATION') {
				if (type === 'TO_DESTINATION') {
					return value === selectionState.FROM_SOURCE;
				}

				if (type === 'FROM_SOURCE') {
					return value === selectionState.TO_DESTINATION;
				}
			}

			return (
				selectionState[type as keyof TPropertiesSelectionState] ===
				value
			);
		});

		if (isMatch) {
			matchingKeys.push(tourId);
		}
	});
	return matchingKeys;
}
