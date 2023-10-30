import { useCallback, useState } from 'react';
import { RootStateOrAny, useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import {
	fetchQuotes,
	getFetchQuotesPayload,
} from 'Utils/airportTransfers/index';
import { TAirportTransfersFetchQuotesResponse } from 'Utils/airportTransfers/types';
import { log } from 'Utils/logUtils';
import { getPricing, getProduct } from 'Utils/stateUtils';

import { TAirportTransfersSearchFormState } from 'Reducers/airportTransfersBookingDataStore';

export type TQuotesFetchStatus = 'INIT' | 'FETCHING' | 'SUCCESS' | 'FAILURE';

export type TAirportTransfersSearchFormStatePartialUpdate = Omit<
	Partial<TAirportTransfersSearchFormState>,
	'transferType' | 'airportsList' | 'currentFormStep'
>;

const getInitialQuotes = () => ({
	AIRPORT_DROPOFF: [],
	AIRPORT_PICKUP: [],
});

export const useFetchTransferQuotes = (
	searchFormState: TAirportTransfersSearchFormState,
) => {
	const [searchResults, setSearchResults] = useState<{
		status: {
			AIRPORT_DROPOFF: TQuotesFetchStatus;
			AIRPORT_PICKUP: TQuotesFetchStatus;
		};
		quotes: {
			AIRPORT_DROPOFF: TAirportTransfersFetchQuotesResponse['quotes'];
			AIRPORT_PICKUP: TAirportTransfersFetchQuotesResponse['quotes'];
		};
	}>({
		status: {
			AIRPORT_DROPOFF: 'INIT',
			AIRPORT_PICKUP: 'INIT',
		},
		quotes: getInitialQuotes(),
	});

	const router = useRouter();

	const tourGroupId = router.query.id as string;

	const currencyCode = useSelector<RootStateOrAny, string>(
		state => getProduct(state, tourGroupId).currency.code ?? 'USD',
	);

	const tourId = useSelector<RootStateOrAny, number>(
		state => getPricing(state, tourGroupId)?.tourIds[0] ?? 0,
	);

	const timeZone = useSelector(
		(state: RootStateOrAny) =>
			getProduct(state, tourGroupId)?.city?.timeZone,
	);

	const onSearch = useCallback(
		async (update?: TAirportTransfersSearchFormStatePartialUpdate) => {
			const isStateSame =
				JSON.stringify(searchFormState) ===
				JSON.stringify({
					...searchFormState,
					...(update ? update : {}),
				});

			if (isStateSame && update) {
				return;
			}

			setSearchResults({
				status: {
					...searchResults.status,
					[searchFormState.transferType]: 'FETCHING',
				},
				quotes: {
					...searchResults.quotes,
					[searchFormState.transferType]: [],
				},
			});

			try {
				const data = await fetchQuotes(
					getFetchQuotesPayload(
						tourId,
						{
							...searchFormState,
							...(update ? update : {}),
						},
						currencyCode,
						timeZone,
					),
				);

				setSearchResults({
					status: {
						...searchResults.status,
						[searchFormState.transferType]: 'SUCCESS',
					},
					quotes: {
						...searchResults.quotes,
						[searchFormState.transferType]: data.quotes,
					},
				});
			} catch (error) {
				log(error);
				setSearchResults({
					status: {
						...searchResults.status,
						[searchFormState.transferType]: 'FAILURE',
					},
					quotes: {
						...searchResults.quotes,
						[searchFormState.transferType]: [],
					},
				});
			}
		},
		[currencyCode, tourId, searchFormState, timeZone, searchResults],
	);

	const resetSearchResults = () => {
		setSearchResults({
			status: {
				...searchResults.status,
				[searchFormState.transferType]: 'INIT',
			},
			quotes: {
				...searchResults.quotes,
				[searchFormState.transferType]: [],
			},
		});
	};

	return { searchResults, onSearch, resetSearchResults };
};
