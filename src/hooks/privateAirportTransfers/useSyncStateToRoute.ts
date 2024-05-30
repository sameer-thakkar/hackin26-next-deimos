import { useRouter } from 'next/router';

import { isSearchFormComplete } from 'Utils/airportTransfers';

import { TAirportTransfersSearchFormState } from 'Reducers/airportTransfersBookingDataStore';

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

	if (
		isSearchStateComplete &&
		!(pickupDate && pickupTime && paxAndLuggage && locationData)
	) {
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
	}
};
