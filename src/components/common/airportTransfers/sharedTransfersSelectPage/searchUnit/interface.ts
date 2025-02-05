import type { Dispatch, SetStateAction } from 'react';

import type { TPropertiesSelectionState } from 'Containers/desktop/sharedAirportTransfers/interface';

import type { TTourIdPropertiesMap } from 'Utils/sharedAirportTransfer/types';

export type TSearchUnitProps = {
	potentialPropertyValuesMap: Record<
		keyof TPropertiesSelectionState,
		string[]
	>;
	availableTourIdPropertiesMap: TTourIdPropertiesMap;
	selectionState: TPropertiesSelectionState;
	setSelectionState: Dispatch<SetStateAction<TPropertiesSelectionState>>;
	isMobile?: boolean;
	availableTerminals: Set<string>;
	availableDestinations: Set<string>;
	selectedDate: string;
	isTerminalOptionsOpen: boolean;
	setIsTerminalOptionsOpen: Dispatch<SetStateAction<boolean>>;
	isDestinationOptionsOpen: boolean;
	setIsDestinationOptionsOpen: Dispatch<SetStateAction<boolean>>;
	showSingleLocationToastOnDesktop?: ({
		text,
		show,
	}: {
		text: string;
		show: boolean;
	}) => void;
};
