import { useCallback, useEffect, useState } from 'react';

import type { TPropertiesSelectionState } from 'Containers/desktop/sharedAirportTransfers/interface';

import { getFirstLocationFieldToOpen } from 'Components/common/airportTransfers/sharedTransfersSelectPage/searchUnit/utils';

import PlatformUtils from 'Utils/platformUtils';

import { TOUR_PROPERTY_TYPE } from 'Constants/sharedAirportTransfers';

export function useOpenFirstLocationField(
	potentialPropertyValuesMap: any,
	selectionState: TPropertiesSelectionState,
	selectedDate: any,
	isPointToPointTransfer: boolean,
) {
	const [isTerminalOptionsOpen, setIsTerminalOptionsOpen] = useState(false);
	const [isDestinationOptionsOpen, setIsDestinationOptionsOpen] =
		useState(false);

	const openFirstLocationField = useCallback(
		(
			potentialPropertyValuesMap: any,
			selectionState: TPropertiesSelectionState,
		) => {
			const firstLocationFieldToOpen = getFirstLocationFieldToOpen(
				selectionState,
				potentialPropertyValuesMap,
				isPointToPointTransfer,
			);

			if (firstLocationFieldToOpen === TOUR_PROPERTY_TYPE.TERMINAL) {
				setTimeout(() => setIsTerminalOptionsOpen(true), 200);

				return () => setIsTerminalOptionsOpen(false);
			}

			if (firstLocationFieldToOpen === TOUR_PROPERTY_TYPE.DESTINATION) {
				setTimeout(() => setIsDestinationOptionsOpen(true), 200);

				return () => setIsDestinationOptionsOpen(false);
			}

			if (
				firstLocationFieldToOpen === TOUR_PROPERTY_TYPE.TO_DESTINATION
			) {
				setTimeout(() => setIsDestinationOptionsOpen(true), 200);

				return () => setIsDestinationOptionsOpen(false);
			}
		},
		[
			setIsTerminalOptionsOpen,
			setIsDestinationOptionsOpen,
			isPointToPointTransfer,
		],
	);

	useEffect(() => {
		if (!PlatformUtils.isDesktop()) return;

		if (
			isPointToPointTransfer &&
			!!selectionState.FROM_SOURCE &&
			!!selectionState.TO_DESTINATION
		) {
			return;
		}

		if (!!selectionState.TERMINAL && !!selectionState.DESTINATION) {
			return;
		}

		openFirstLocationField(potentialPropertyValuesMap, selectionState);
	}, [selectedDate, openFirstLocationField, selectionState]);

	return {
		isTerminalOptionsOpen,
		setIsTerminalOptionsOpen,
		isDestinationOptionsOpen,
		setIsDestinationOptionsOpen,
		openFirstLocationField,
	};
}
