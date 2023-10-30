import { useRouter } from 'next/router';

import { TAirportTransfersSearchFormState } from 'Reducers/airportTransfersBookingDataStore';

export const useSyncStateToRoute = (
	isSearchFormComplete: boolean,
	state: TAirportTransfersSearchFormState,
) => {
	const router = useRouter();

	const { pickupDate, pickupTime, paxAndLuggage, locationData } =
		router.query;

	if (
		isSearchFormComplete &&
		!(pickupDate && pickupTime && paxAndLuggage && locationData)
	) {
		router.push(
			{
				pathname: router.pathname,
				query: {
					...router.query,
					pickupDate: state.pickupDate,
					pickupTime: state.pickupTime,
					paxAndLuggage: JSON.stringify(state.paxAndLuggage),
					locationData: JSON.stringify(state.locationData),
				},
			},
			undefined,
			{ shallow: true },
		);
	}
};
