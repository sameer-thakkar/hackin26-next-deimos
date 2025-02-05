import { useEffect } from 'react';
import { useRouter } from 'next/router';

import { isSearchFormComplete } from 'Utils/airportTransfers';

import type { TAirportTransfersSearchFormState } from 'Reducers/airportTransfersBookingDataStore';

export const useSyncStateToRoute = (
	state: TAirportTransfersSearchFormState,
) => {
	const router = useRouter();

	const {
		pickupDate,
		pickupTime,
		paxAndLuggage,
		locationData,
		transferType,
	} = router.query;

	const isSearchStateComplete = isSearchFormComplete(state);

	const isAnyParamNotInRoute =
		isSearchStateComplete &&
		!(pickupDate && pickupTime && paxAndLuggage && locationData);

	useEffect(() => {
		let timeoutId: NodeJS.Timeout;

		if (isAnyParamNotInRoute) {
			timeoutId = setTimeout(() => {
				router.replace(
					{
						pathname: router.pathname,
						query: {
							...router.query,
							pickupDate: state.pickupDate,
							pickupTime: state.pickupTime,
							paxAndLuggage: JSON.stringify(state.paxAndLuggage),
							locationData: JSON.stringify(state.locationData),
							...(!transferType
								? { transferType: state.transferType }
								: {}),
						},
					},
					undefined,
					{ shallow: true },
				);
			}, 500);
		}

		return () => clearTimeout(timeoutId);
	}, [isAnyParamNotInRoute]);
};
