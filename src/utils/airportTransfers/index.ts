import Router from 'next/router';
import dayjs from 'dayjs';

import fetch from 'Utils/fetchWrapper';

import type { TAirportTransfersSearchFormState } from 'Reducers/airportTransfersBookingDataStore';

import { getPostRequest } from '../fetchUtils';
import { getBaseHost } from '../urlUtils';

import type { TAirportTransfersFetchQuotesResponse } from './types';

export const isSearchFormComplete = (
	state: TAirportTransfersSearchFormState,
) => {
	const { airportData, locationData, pickupDate, pickupTime, paxAndLuggage } =
		state;

	// console.log(state);

	return Boolean(
		airportData?.airportName &&
			airportData?.iataCode &&
			locationData?.addressText &&
			locationData?.lat &&
			locationData?.long &&
			pickupDate &&
			pickupTime &&
			paxAndLuggage.PASSENGERS,
	);
};

type TCoordinates = {
	latitude: number;
	longitude: number;
};

type TAddress = {
	enteredAddress: string | null;
	iataCode: string | null;
	googlePlaceId: string | null;
	coordinates: TCoordinates | null;
	resolvedAddress: string | null;
};

type TPaxTypeMap = {
	[key: string]: number;
};

type TTripInfo = {
	tripType: 'FROM_AIRPORT' | 'TO_AIRPORT';
	sourceAddress: TAddress;
	destinationAddress: TAddress;
	pickupDateTime: string;
	paxTypeMap: TPaxTypeMap;
};

export type TAirportTransfersFetchQuotesPayload = {
	tourId: number;
	tripInfo: TTripInfo;
	currencyCode: string;
};

const getFetchQuotesPayload = (
	tourGroupId: number,
	state: TAirportTransfersSearchFormState,
	currencyCode: string,
): TAirportTransfersFetchQuotesPayload => {
	const tripType =
		state.transferType === 'AIRPORT_PICKUP' ? 'FROM_AIRPORT' : 'TO_AIRPORT';
	const isFromAirport = tripType === 'FROM_AIRPORT';

	const baseAddress = {
		enteredAddress: null,
		iataCode: null,
		googlePlaceId: null,
		coordinates: null,
		resolvedAddress: null,
	};
	const coordinates = {
		latitude: state.locationData.lat,
		longitude: state.locationData.long,
	};

	const pickupDateTime = dayjs(
		`${state.pickupDate} ${state.pickupTime}`,
	).format('YYYY-MM-DDTHH:mm:00.SSS[Z]'); // ISO8601 string

	return {
		tourId: Number(tourGroupId),
		tripInfo: {
			tripType,
			sourceAddress: {
				...baseAddress,
				...(isFromAirport
					? {
							iataCode: state.airportData.iataCode,
							enteredAddress: state.airportData.airportName,
					  }
					: {
							enteredAddress: state.locationData.addressText,
							coordinates,
					  }),
			},
			destinationAddress: {
				...baseAddress,
				...(isFromAirport
					? {
							enteredAddress: state.locationData.addressText,
							coordinates,
					  }
					: { iataCode: state.airportData.iataCode }),
			},
			pickupDateTime,
			paxTypeMap: { ADULT: state.paxAndLuggage.PASSENGERS },
		},
		currencyCode,
	};
};

const fetchQuotes = async (
	payload: TAirportTransfersFetchQuotesPayload,
): Promise<TAirportTransfersFetchQuotesResponse> => {
	const url = `https://${getBaseHost()}/api/v1/airport-transfers/fetch-quotes`;

	const response = await fetch(url, getPostRequest(payload));

	if (!response.ok) throw new Error('Error fetching quotes');

	return response.json();
};

/**
 *
 * @param pickupDate date in YYYY-MM-DD format
 * @returns date in ddd, MMM Do YYYY format
 */
function getOrdinatedDate(pickupDate: string, showYear = true) {
	const parsedDate = dayjs(pickupDate);
	const pickupDateFormatted = parsedDate.format(
		`ddd, MMM Do ${showYear ? 'YYYY' : ''}`,
	);
	return pickupDateFormatted;
}

const getMobileOrdinatedDate = (pickupDate: string) => {
	const parsedDate = dayjs(pickupDate);
	const pickupDateFormatted = parsedDate.format(`Do MMM, YYYY`);

	return pickupDateFormatted;
};

const parseQueryParams = (search: string) => {
	const stateFromQuery = new URLSearchParams(search);

	const params = Object.fromEntries(stateFromQuery);

	for (const key in params) {
		try {
			params[key] = JSON.parse(params[key]);
		} catch (error) {
			// Not a JSON string, so leave it as is
		}
	}

	return params;
};

const pushStateToQuery = async (query: Record<string, any>) => {
	const existingQuery = Router.query;

	// Stringify object values within the query
	const processedQuery = Object.fromEntries(
		Object.entries(query).map(([key, value]) => [
			key,
			typeof value === 'object' && value !== null
				? JSON.stringify(value)
				: value,
		]),
	);

	Router.replace(
		{
			pathname: Router.pathname,
			query: {
				...existingQuery,
				...processedQuery,
			},
		},
		undefined,
		{ shallow: true },
	);
};
