import Router from 'next/router';
import dayjs, { Dayjs } from 'dayjs';

import { TAirportTransfersSearchFormState } from 'Reducers/airportTransfersBookingDataStore';

import { getPostRequest } from '../fetchUtils';
import { getBaseHost } from '../urlUtils';

import { TAirportTransfersFetchQuotesResponse } from './types';

export function generateDaysInMonth(currentMonth: Dayjs) {
	const daysInMonth = currentMonth.daysInMonth();
	const firstWeekday = currentMonth.startOf('month').weekday();
	const arr = [];

	// Fill empty days before the first day of the month
	for (let i = 0; i < firstWeekday; i++) {
		arr.push(null);
	}

	// Fill actual days
	for (let i = 1; i <= daysInMonth; i++) {
		arr.push(i);
	}

	return arr;
}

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

type TLuggage = {
	count: number;
	luggageType: string;
};

type TTripInfo = {
	tripType: 'FROM_AIRPORT' | 'TO_AIRPORT';
	sourceAddress: TAddress;
	destinationAddress: TAddress;
	pickupDateTime: string;
	paxTypeMap: TPaxTypeMap;
	luggage: TLuggage[];
};

export type TAirportTransfersFetchQuotesPayload = {
	tourId: number;
	tripInfo: TTripInfo;
	currencyCode: string;
};

export const getFetchQuotesPayload = (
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
			luggage: [
				{ count: state.paxAndLuggage.LUGGAGE, luggageType: 'CHECKED' },
			],
		},
		currencyCode,
	};
};

export const fetchQuotes = async (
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
export function getOrdinatedDate(pickupDate: string, showYear = true) {
	const parsedDate = dayjs(pickupDate);
	const pickupDateFormatted = parsedDate.format(
		`ddd, MMM Do ${showYear ? 'YYYY' : ''}`,
	);
	return pickupDateFormatted;
}

export const getMobileOrdinatedDate = (pickupDate: string) => {
	const parsedDate = dayjs(pickupDate);
	const pickupDateFormatted = parsedDate.format(`Do MMM, YYYY`);

	return pickupDateFormatted;
};

export const parseQueryParams = (search: string) => {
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

export const pushStateToQuery = (query: Record<string, any>) => {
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

	Router.push(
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

export function getRandomNumberBetween(from: number, to: number): number {
	if (from > to) {
		[from, to] = [to, from];
	}
	const result = Math.random() * (to - from) + from;

	// Check if either of the input values is decimal
	// and round the result to 1 decimal place if true
	if (!Number.isInteger(from) || !Number.isInteger(to)) {
		return Math.round(result * 10) / 10;
	}
	return result;
}
