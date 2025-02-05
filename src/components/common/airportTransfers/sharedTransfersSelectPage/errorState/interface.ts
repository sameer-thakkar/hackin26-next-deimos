import type { Dispatch, RefObject, SetStateAction } from 'react';

import type { TPropertiesSelectionState } from 'Containers/desktop/sharedAirportTransfers/interface';

import type { TTourIdPropertiesMap } from 'Utils/sharedAirportTransfer/types';

export type TNoResultsErrorStateProps = {
	setSelectionState: Dispatch<SetStateAction<TPropertiesSelectionState>>;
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
};
