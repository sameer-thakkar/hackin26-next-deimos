import { Dispatch, RefObject, SetStateAction } from 'react';

import { TPropertiesSelectionState } from 'Containers/desktop/sharedAirportTransfers/interface';

import { TTourIdPropertiesMap } from 'Utils/sharedAirportTransfer/types';

export type TNoResultsErrorStateProps = {
	setSelectionState: Dispatch<SetStateAction<TPropertiesSelectionState>>;
	inventoryForSelectedDate: any;
	availableTourIdPropertiesMap: TTourIdPropertiesMap;
	potentialPropertyValuesMap: Record<
		keyof TPropertiesSelectionState,
		string[]
	>;
	openFirstLocationField: (
		potentialPropertyValuesMap: Record<
			keyof TPropertiesSelectionState,
			string[]
		>,
		selectionState: TPropertiesSelectionState,
	) => void;

	sectionRef: RefObject<HTMLDivElement>;
	abTestingVariant: string;
};
