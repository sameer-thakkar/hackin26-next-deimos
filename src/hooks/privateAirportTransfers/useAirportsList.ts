import { useEffect, useState } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import {
	getCityDisplayName,
	getTourCountryDisplayName,
} from 'Utils/productUtils';
import { getProduct } from 'Utils/stateUtils';

import { fetchAirportsForTourCity } from 'Thunks/airportTransfersBookingData';
import type { TAirportTransfersSearchFormState } from 'Reducers/airportTransfersBookingDataStore';

export const useAirportsList = () => {
	const router = useRouter();
	const productId = router.query.id as string;

	const cityName = useSelector(state =>
		getCityDisplayName(getProduct(state, productId)),
	);
	const country = useSelector(state =>
		getTourCountryDisplayName(getProduct(state, productId)),
	);

	const airports = useSelector<
		RootStateOrAny,
		TAirportTransfersSearchFormState['airportsList']
	>(state => state.airportTransfersBookingDataStore.airportsList);

	const [isLoading, setIsLoading] = useState(true);

	const dispatch = useDispatch();

	useEffect(() => {
		const fetchAirports = async () => {
			await dispatch(fetchAirportsForTourCity(productId));
			setIsLoading(false);
		};

		if (!airports?.length) {
			fetchAirports();
		} else {
			setIsLoading(false);
		}
	}, [airports?.length, dispatch, productId]);

	return {
		isLoading,
		cityName,
		country,
		airports,
	};
};
