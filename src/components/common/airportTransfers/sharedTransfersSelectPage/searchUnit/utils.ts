import type { TPropertiesSelectionState } from 'Containers/desktop/sharedAirportTransfers/interface';

import { formatPrice } from 'Utils/gen';
import { getInventoryWithMinPrice, getMinPriceTag } from 'Utils/pricingUtils';
import {
	filterTourPropertiesMap,
	findMatchingToursBasedOnSelection,
} from 'Utils/sharedAirportTransfer/filteringUtils';
import type { TTourIdPropertiesMap } from 'Utils/sharedAirportTransfer/types';

import {
	DIRECTION_OPTIONS,
	TOUR_PROPERTY_TYPE,
	TRIP_TYPE_OPTIONS,
} from 'Constants/sharedAirportTransfers';

export function generateOptions({
	availableTourIdPropertiesMap,
	allPropertyValues,
	availablePropertyValues,
	pricing,
	getCustomSelectionState,
	selectedDate,
	parseDisplayValue,
}: {
	availableTourIdPropertiesMap: TTourIdPropertiesMap;
	allPropertyValues: string[];
	availablePropertyValues: Set<string>;
	pricing: any;
	getCustomSelectionState: (value: string) => TPropertiesSelectionState;
	selectedDate: string;
	parseDisplayValue?: (value: string) => string;
}) {
	if (!pricing || !allPropertyValues?.length) {
		return [];
	}

	const options = allPropertyValues.map((value: any) => {
		const isAvailable = availablePropertyValues?.has(value);

		const filteredTourIds = findMatchingToursBasedOnSelection(
			availableTourIdPropertiesMap,
			getCustomSelectionState(value),
		);

		const inventoryForDate = pricing?.inventoryMap?.[selectedDate];

		if (!inventoryForDate) return null;

		const inventories = filteredTourIds.map((tourId: any) => {
			const tourInventories = inventoryForDate?.[tourId];

			return getInventoryWithMinPrice(tourInventories);
		});

		const minPrice = getMinPriceTag({
			inventories,
			currency: pricing.currency,
		});

		const priceString = formatPrice(minPrice?.price, pricing.currency);

		return {
			displayValue: parseDisplayValue ? parseDisplayValue(value) : value,
			value,
			isAvailable: isAvailable && !!priceString,
			priceString,
		};
	});

	if (options.every(option => !option)) return [];

	return options as {
		displayValue: string;
		value: string;
		isAvailable: boolean;
		priceString: string;
	}[];
}

export function animateSwapLocationFields(
	locationFieldClassName: string,
): void {
	const locationFields: HTMLElement[] = Array.from(
		document.querySelectorAll(`.${locationFieldClassName}`),
	);

	if (locationFields.length < 2) return;

	const [locationFieldA, locationFieldB] = locationFields;

	// Calculate the distances for the transformation
	const deltaX: number =
		locationFieldB.getBoundingClientRect().left -
		locationFieldA.getBoundingClientRect().left;
	const deltaY: number =
		locationFieldB.getBoundingClientRect().top -
		locationFieldA.getBoundingClientRect().top;

	const clearTransforms = (): void => {
		[locationFieldA, locationFieldB].forEach(field => {
			field.style.transform = '';
			field.style.transition = '';
			field.removeEventListener('transitionend', clearTransforms);
		});

		swapOrder(locationFieldA, locationFieldB);
	};

	// Attach event listeners before starting the animation
	[locationFieldA, locationFieldB].forEach(field => {
		// Ensure we don't attach duplicate listeners
		field.removeEventListener('transitionend', clearTransforms);
		field.addEventListener('transitionend', clearTransforms);

		field.style.transition = 'transform 0.35s cubic-bezier(0.7, 0, 0.3, 1)';
	});

	// Start the animations
	locationFieldA.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
	locationFieldB.style.transform = `translate(${-deltaX}px, ${-deltaY}px)`;
}

export function swapOrder(element1: HTMLElement, element2: HTMLElement) {
	const style1 = window.getComputedStyle(element1);
	const style2 = window.getComputedStyle(element2);

	const order1 = style1.order;
	const order2 = style2.order;

	element1.style.order = order2;
	element2.style.order = order1;
}

export function getFirstLocationFieldToOpen(
	selectionState: TPropertiesSelectionState,
	potentialPropertyValuesMap: Record<
		keyof TPropertiesSelectionState,
		string[]
	>,
	isPointToPointTransfer: boolean,
) {
	if (
		isPointToPointTransfer &&
		!selectionState.FROM_SOURCE &&
		!selectionState.TO_DESTINATION
	) {
		return TOUR_PROPERTY_TYPE.TERMINAL;
	}

	if (
		isPointToPointTransfer &&
		selectionState.FROM_SOURCE &&
		!selectionState.TO_DESTINATION
	) {
		return TOUR_PROPERTY_TYPE.DESTINATION;
	}

	if (
		isPointToPointTransfer &&
		selectionState.TO_DESTINATION &&
		!selectionState.FROM_SOURCE
	) {
		return TOUR_PROPERTY_TYPE.TERMINAL;
	}

	// If both TERMINAL and DESTINATION are already selected, we don't need to open any of the fields
	if (selectionState?.TERMINAL && selectionState.DESTINATION) return null;
	// Terminal does not exist and destination is already selected
	if (!potentialPropertyValuesMap.TERMINAL && selectionState.DESTINATION)
		return null;

	if (
		potentialPropertyValuesMap.TERMINAL?.length > 1 &&
		potentialPropertyValuesMap.DESTINATION.length > 1
	) {
		return selectionState.DIRECTION === DIRECTION_OPTIONS.FROM_AIRPORT
			? TOUR_PROPERTY_TYPE.TERMINAL
			: TOUR_PROPERTY_TYPE.DESTINATION;
	}

	if (potentialPropertyValuesMap.TERMINAL?.length > 1) {
		return TOUR_PROPERTY_TYPE.TERMINAL;
	}

	if (potentialPropertyValuesMap.DESTINATION?.length > 1) {
		return TOUR_PROPERTY_TYPE.DESTINATION;
	}

	if (
		potentialPropertyValuesMap.FROM_SOURCE?.length > 1 &&
		potentialPropertyValuesMap.TO_DESTINATION?.length > 1
	) {
		return selectionState.DIRECTION ===
			DIRECTION_OPTIONS.FROM_SOURCE_TO_DESTINATION
			? TOUR_PROPERTY_TYPE.FROM_SOURCE
			: TOUR_PROPERTY_TYPE.TO_DESTINATION;
	}

	if (potentialPropertyValuesMap.FROM_SOURCE?.length > 1) {
		return TOUR_PROPERTY_TYPE.FROM_SOURCE;
	}

	if (potentialPropertyValuesMap.TO_DESTINATION?.length > 1) {
		return TOUR_PROPERTY_TYPE.TO_DESTINATION;
	}

	return null;
}

export const getTerminalAbbreviation = (terminal: string) => {
	const match = terminal.match(/TERMINAL_.*/)?.[0];
	if (!match) return terminal;

	const [, terminalNumber] = match.split('_');
	return `(T${terminalNumber})`;
};

function getSelectedTerminalsAirport(
	availableTourIdProperitesMap: TTourIdPropertiesMap,
	selectionState: TPropertiesSelectionState,
) {
	const tourIdPropertiesMapWithSelectedTerminal = filterTourPropertiesMap(
		availableTourIdProperitesMap,
		{
			type: TOUR_PROPERTY_TYPE.TERMINAL,
			value: selectionState.TERMINAL,
		},
	);

	const selectedTerminalsAirport =
		Object.values(tourIdPropertiesMapWithSelectedTerminal)?.[0]?.find(
			({ type }) => type === TOUR_PROPERTY_TYPE.AIRPORT,
		)?.value ?? null;

	return selectedTerminalsAirport;
}

export const getTerminalDisplayValue = (
	selectionState: TPropertiesSelectionState,
	potentialPropertyValuesMap: Record<
		keyof TPropertiesSelectionState,
		string[]
	>,
	availableTourIdProperitesMap: TTourIdPropertiesMap,
) => {
	if (
		potentialPropertyValuesMap.TERMINAL?.length &&
		!selectionState.TERMINAL
	) {
		return null;
	}

	if (
		selectionState.DIRECTION ===
			DIRECTION_OPTIONS.FROM_SOURCE_TO_DESTINATION ||
		selectionState.DIRECTION ===
			DIRECTION_OPTIONS.TO_SOURCE_FROM_DESTINATION
	) {
		return selectionState.FROM_SOURCE;
	}

	if (selectionState.TERMINAL) {
		const selectedTerminalsAirport = getSelectedTerminalsAirport(
			availableTourIdProperitesMap,
			selectionState,
		);

		return `${
			selectedTerminalsAirport ?? potentialPropertyValuesMap.AIRPORT[0]
		} ${getTerminalAbbreviation(selectionState.TERMINAL)}`;
	}

	return selectionState.AIRPORT ?? potentialPropertyValuesMap.AIRPORT?.[0];
};

export const shouldShowRoundTripValidityBanner = (
	selectionState: TPropertiesSelectionState,
	potentialPropertyValuesMap: Record<
		keyof TPropertiesSelectionState,
		string[]
	>,
) => {
	if (selectionState.TRIP_TYPE === TRIP_TYPE_OPTIONS.ONE_WAY) return false;

	if (!selectionState.DESTINATION) return false;

	if (
		potentialPropertyValuesMap.TERMINAL?.length > 1 &&
		!selectionState.TERMINAL
	) {
		return false;
	}

	return true;
};

export function closeAndOpenAlreadyOpenDropdown(
	isTerminalOptionsOpen: boolean,
	isDestinationOptionsOpen: boolean,
	setIsTerminalOptionsOpen: (value: boolean) => void,
	setIsDestinationOptionsOpen: (value: boolean) => void,
) {
	const isTerminalDropdownOpen = isTerminalOptionsOpen;
	const isDestinationDropdownOpen = isDestinationOptionsOpen;

	if (isTerminalDropdownOpen) {
		setIsTerminalOptionsOpen(false);

		setTimeout(() => {
			setIsTerminalOptionsOpen(true);
		}, 300);
	}

	if (isDestinationDropdownOpen) {
		setIsDestinationOptionsOpen(false);

		setTimeout(() => {
			setIsDestinationOptionsOpen(true);
		}, 300);
	}
}

export const getTripTypeLabelMap = (strings: Record<string, any>) => ({
	ONE_WAY: strings.SHARED_AIRPORT_TRANSFER.ONE_WAY_TRANSFER,
	ROUND_TRIP: strings.SHARED_AIRPORT_TRANSFER.ROUND_TRIP_TRANSFER,
});
