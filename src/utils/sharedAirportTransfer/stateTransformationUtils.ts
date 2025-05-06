import type { ParsedUrlQuery } from 'querystring';

import type { TPropertiesSelectionState } from 'Containers/desktop/sharedAirportTransfers/interface';

import { sendCoralogixLog } from 'Utils/coralogix/log';

import { LOG_CATEGORIES, LOG_LEVELS } from 'Constants/constants';
import { TOUR_PROPERTY_TYPE } from 'Constants/sharedAirportTransfers';

import { filterTourPropertiesMap } from './filteringUtils';
import type { ITour, TTourIdPropertiesMap } from './types';

export const generateTourIdPropertiesMap = (tours: ITour[]) => {
	const tourIdPropertiesMap: TTourIdPropertiesMap = {};
	tours?.forEach((tour: any) => {
		if (tour.additionalPropertiesV2?.length) {
			tourIdPropertiesMap[tour.id] = tour.additionalPropertiesV2;
		}
	});
	return tourIdPropertiesMap;
};

export const generatePotentialPropertyValuesMap = (
	tours: ITour[],
): Record<string, string[]> => {
	const allProperties = tours.flatMap(tour => tour.additionalPropertiesV2);

	const typeValuesMap = {} as Record<string, Set<string> | string[]>;

	allProperties?.forEach(property => {
		const { type, value } = property || {};

		if (!typeValuesMap[type]) {
			typeValuesMap[type] = new Set();
		}

		(typeValuesMap[type] as Set<string>).add(value);
	});

	// convert sets to arrays
	for (const type in typeValuesMap) {
		typeValuesMap[type] = Array.from(typeValuesMap[type]);
	}

	return typeValuesMap as Record<string, string[]>;
};

export const getAvailableTourIdPropertiesMap = (
	tours: ITour[],
	availableToursIds: number[],
) => {
	const availableTourIdPropertiesMap: TTourIdPropertiesMap = {};

	const tourIdProperitesMap = generateTourIdPropertiesMap(tours);

	availableToursIds.forEach(tourId => {
		if (tourIdProperitesMap[tourId]) {
			availableTourIdPropertiesMap[tourId] = tourIdProperitesMap[tourId];
		}
	});

	return availableTourIdPropertiesMap;
};

export const getAvailablePropertyValues = (
	tourIdPropertiesMap: TTourIdPropertiesMap,
	propertyType: string,
) => {
	try {
		return new Set(
			Object.values(tourIdPropertiesMap)
				.flat()
				.filter(v => v.type === propertyType)
				.map(v => v.value),
		);
	} catch (error) {
		sendCoralogixLog({
			title: 'Additional Tour properties not configured correctly for shared airport transfers',
			severity: LOG_LEVELS.ERROR as any,
			methodName: 'getAvailablePropertyValues',
			metaData: { tourIdPropertiesMap, propertyType },
			category: LOG_CATEGORIES.CLIENT_EXCEPTION,
		});

		throw new Error(
			'Additional Tour properties not configured correctly for shared airport transfers',
		);
	}
};

export const getInitialSelectionState = ({
	allAvailableTourIdPropertiesMap,
	selectedTourId,
	potentialPropertyValuesMap,
	query,
	isPointToPointTransfer,
}: {
	allAvailableTourIdPropertiesMap: TTourIdPropertiesMap;
	selectedTourId: number | null;
	potentialPropertyValuesMap: Record<
		keyof TPropertiesSelectionState,
		string[]
	>;

	query?: ParsedUrlQuery;
	isPointToPointTransfer: boolean;
}) => {
	// If a tour is selected, return the properties of the selected tour
	if (selectedTourId) {
		return allAvailableTourIdPropertiesMap[selectedTourId].reduce(
			(acc, property) => {
				// @ts-expect-error TS(2532): I have no idea what the problem is will fix later
				acc[property.type] = property.value;

				if (isPointToPointTransfer) {
					acc[TOUR_PROPERTY_TYPE.DIRECTION] =
						'FROM_SOURCE_TO_DESTINATION';
				}
				return acc;
			},
			{} as TPropertiesSelectionState,
		);
	}

	const {
		direction: directionFromQuery,
		destination: destinationFromQuery,
		tripType: tripTypeFromQuery,
	} = query || {};

	const availableTripTypes = getAvailablePropertyValues(
		allAvailableTourIdPropertiesMap,
		TOUR_PROPERTY_TYPE.TRIP_TYPE,
	);

	const tripType = availableTripTypes.has(tripTypeFromQuery as string)
		? (tripTypeFromQuery as string)
		: availableTripTypes.has('ONE_WAY')
		? 'ONE_WAY'
		: 'ROUND_TRIP';

	const tripTypeFilteredTourPropertiesMap = filterTourPropertiesMap(
		allAvailableTourIdPropertiesMap,
		{
			value: tripType,
			type: TOUR_PROPERTY_TYPE.TRIP_TYPE,
		},
	);

	const availableDirections = getAvailablePropertyValues(
		tripTypeFilteredTourPropertiesMap,
		TOUR_PROPERTY_TYPE.DIRECTION,
	);

	const getDirection = () => {
		if (availableDirections.has(directionFromQuery as string)) {
			return directionFromQuery as string;
		}

		if (isPointToPointTransfer) {
			return 'FROM_SOURCE_TO_DESTINATION';
		}

		return availableDirections.has('FROM_AIRPORT') ||
			availableDirections.has('TO_FROM_AIRPORT')
			? 'FROM_AIRPORT'
			: 'TO_AIRPORT';
	};

	const direction = getDirection();

	const directionFilteredTourPropertiesMap = filterTourPropertiesMap(
		tripTypeFilteredTourPropertiesMap,
		{
			value: direction,
			type: TOUR_PROPERTY_TYPE.DIRECTION,
		},
	);

	const airportName = Array.from(
		getAvailablePropertyValues(
			directionFilteredTourPropertiesMap,
			TOUR_PROPERTY_TYPE.AIRPORT,
		).values(),
	)?.[0];

	const potentialTerminals = potentialPropertyValuesMap?.TERMINAL;

	const potentialFromSourcesForPointToPointTransfer =
		potentialPropertyValuesMap?.FROM_SOURCE;

	const potentialToDestinationsForPointToPointTransfer =
		potentialPropertyValuesMap?.TO_DESTINATION;

	const potentialDestinations = potentialPropertyValuesMap.DESTINATION;

	const initialSelectionState = {
		TRIP_TYPE: tripType,
		DIRECTION: direction,
		AIRPORT: null,
		TERMINAL: null,
		DESTINATION: null,
		TIER: potentialPropertyValuesMap.TIER?.length ? null : undefined,
	} as TPropertiesSelectionState;

	// Multiple terminals and destinations
	if (potentialTerminals?.length > 1 && potentialDestinations.length > 1) {
		return initialSelectionState;
	}

	if (
		isPointToPointTransfer &&
		potentialFromSourcesForPointToPointTransfer?.length > 1 &&
		potentialToDestinationsForPointToPointTransfer?.length > 1
	) {
		return {
			...initialSelectionState,
			FROM_SOURCE: null,
			TO_DESTINATION: null,
		};
	}

	if (
		isPointToPointTransfer &&
		potentialFromSourcesForPointToPointTransfer?.length > 1
	) {
		return {
			...initialSelectionState,
			FROM_SOURCE: null,
			TO_DESTINATION: Array.from(
				potentialToDestinationsForPointToPointTransfer?.values() ?? {},
			)?.[0],
		};
	}

	if (
		isPointToPointTransfer &&
		potentialToDestinationsForPointToPointTransfer?.length > 1
	) {
		return {
			...initialSelectionState,
			FROM_SOURCE: Array.from(
				potentialFromSourcesForPointToPointTransfer?.values() ?? {},
			)?.[0],
			TO_DESTINATION: null,
		};
	}

	// Multiple terminals, single destination
	if (potentialTerminals?.length > 1) {
		return {
			...initialSelectionState,
			TERMINAL: null,
			DESTINATION: Array.from(potentialDestinations.values())?.[0],
		};
	}
	// Single terminal, multiple destinations
	if (potentialDestinations?.length > 1) {
		return {
			...initialSelectionState,
			AIRPORT: airportName,
			TERMINAL: potentialTerminals?.[0] ?? null,
			DESTINATION: potentialDestinations.includes(
				destinationFromQuery as string,
			)
				? (destinationFromQuery as string)
				: null,
		};
	}

	// Single terminal, single destination

	return {
		...initialSelectionState,
		AIRPORT: airportName,
		DESTINATION: Array.from(potentialDestinations?.values() ?? {})?.[0],
		FROM_SOURCE: Array.from(
			potentialFromSourcesForPointToPointTransfer?.values() ?? {},
		)?.[0],
		TO_DESTINATION: Array.from(
			potentialToDestinationsForPointToPointTransfer?.values() ?? {},
		)?.[0],
	};
};

export function sequentiallyFilterProperties(
	availableTourIdProperitesMap: TTourIdPropertiesMap,
	selectionState: TPropertiesSelectionState,
) {
	// Define the filtering sequence based on direction
	const getFilterSequence = () => {
		if (selectionState.DIRECTION === 'FROM_AIRPORT') {
			return [
				'TRIP_TYPE',
				'DIRECTION',
				'TERMINAL',
				'DESTINATION',
				'TIER',
			] as const;
		}
		if (selectionState.DIRECTION === 'FROM_SOURCE_TO_DESTINATION') {
			return [
				'TRIP_TYPE',
				'DIRECTION',
				'FROM_SOURCE',
				'TO_DESTINATION',
				'TIER',
			] as const;
		}

		if (selectionState.DIRECTION === 'TO_SOURCE_FROM_DESTINATION') {
			return [
				'TRIP_TYPE',
				'DIRECTION',
				'TO_DESTINATION',
				'FROM_SOURCE',
				'TIER',
			] as const;
		}

		return [
			'TRIP_TYPE',
			'DIRECTION',
			'DESTINATION',
			'TERMINAL',
			'TIER',
		] as const;
	};

	const filterSequence = getFilterSequence();

	const availableProperties = {} as Record<
		keyof TPropertiesSelectionState,
		Set<string>
	>;

	let finalFilteredTourPropertiesMap = availableTourIdProperitesMap;

	filterSequence.forEach(filterType => {
		// Update available properties for the current filter type
		availableProperties[filterType] = getAvailablePropertyValues(
			finalFilteredTourPropertiesMap,
			filterType,
		);

		// Apply the filter if a selection state exists for the current filter type
		if (selectionState[filterType as keyof TPropertiesSelectionState]) {
			finalFilteredTourPropertiesMap = filterTourPropertiesMap(
				finalFilteredTourPropertiesMap,
				{
					value: selectionState[
						filterType as keyof TPropertiesSelectionState
					],
					type: filterType,
				},
				selectionState,
			);
		}
	});

	return {
		filteredTourPropertiesMap: finalFilteredTourPropertiesMap,
		availableProperitesBasedOnSelection: availableProperties,
	};
}

export const getNearestDateWithFromAirportTour = (
	tours: ITour[],
	availabilities: any,
) => {
	const tourIdPropertiesMap = generateTourIdPropertiesMap(tours);

	const tourIds = Object.keys(tourIdPropertiesMap);

	const tourIdsWithFromAirportProperty = tourIds.filter(
		tourId =>
			tourIdPropertiesMap[Number(tourId)]?.find(
				property =>
					property.type === TOUR_PROPERTY_TYPE.DIRECTION &&
					property.value === 'FROM_AIRPORT',
			) !== undefined,
	);

	if (!tourIdsWithFromAirportProperty?.length) {
		return null;
	}

	const availabilitiesWithFromAirportProperty = availabilities.filter(
		(a: Record<string, any>) =>
			tourIdsWithFromAirportProperty.includes(String(a.tourId)),
	);

	const nearestDateInventory = availabilitiesWithFromAirportProperty?.[0];

	if (!nearestDateInventory) {
		return null;
	}

	return nearestDateInventory.startDate;
};

export const isSelectionComplete = (
	selectionState: TPropertiesSelectionState,
	potentialPropertyValuesMap: Record<
		keyof TPropertiesSelectionState,
		string[]
	>,
) => {
	const { DESTINATION, TERMINAL, TIER, FROM_SOURCE, TO_DESTINATION } =
		selectionState || {};

	if (FROM_SOURCE && TO_DESTINATION) {
		return true;
	}

	if (!DESTINATION) return false;

	if (potentialPropertyValuesMap.TERMINAL?.length > 1 && !TERMINAL) {
		return false;
	}

	if (potentialPropertyValuesMap.TIER && !TIER) {
		return false;
	}

	return true;
};
