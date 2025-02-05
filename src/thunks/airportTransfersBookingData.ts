import type { Dispatch } from 'redux';

import { notify } from 'Components/common/notify';

import { error } from 'Utils/logUtils';
import { getTourCityCode } from 'Utils/productUtils';
import { getProduct } from 'Utils/stateUtils';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';

import type { TAirportTransfersSearchActions } from 'Actions/airportTransferSearch';
import { setAirportData, setAirportsList } from 'Actions/airportTransferSearch';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';

export const fetchAirportsForTourCity =
	(productId: string) =>
	async (
		dispatch: Dispatch<TAirportTransfersSearchActions | any>,
		getState: any,
	) => {
		if (!productId) return;

		const cityCode = getTourCityCode(getProduct(getState(), productId));

		const hostName = getApiCDNBaseUrl({
			state: getState(),
		});

		const url = `${hostName}/api/v1/airport-transfers/fetch-airports?cities=${cityCode}`;

		try {
			const response = await fetch(url);
			const airports = await response.json();

			const airportsList: {
				iataCode: string;
				name: string;
				tourGroupId: number;
			}[] = airports?.[cityCode] ?? [];

			dispatch(setAirportsList(airportsList));

			const tourAirport = airportsList.find(
				a => String(a.tourGroupId) === productId,
			);

			dispatch(
				setAirportData({
					iataCode: tourAirport?.iataCode ?? null,
					airportName: tourAirport?.name ?? '',
					tourGroupId: tourAirport?.tourGroupId ?? 0,
				}),
			);

			return airports;
		} catch (err: any) {
			dispatch(setAPIServerAPIStatus(url, err?.status));
			error(err);
			notify.showNetworkError(err);
		}
	};
