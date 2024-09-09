import { useEffect } from 'react';
import { RootStateOrAny, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { NoResults } from 'Components/common/airportTransfers/selectPage/noResults';
import Conditional from 'Components/common/conditional';
import { SearchSummary } from 'Components/mobile/airportTransfers/searchSummary';
import { SelectPageProductCardMobile } from 'Components/mobile/airportTransfers/selectPageProductCard';
import { ProductCardSkeletonLoaderMobile } from 'Components/mobile/airportTransfers/selectPageProductCard/skeletonLoader';

import { NoResultsSVG } from 'Assets/svg/airportTransfers/noResultsSVG';

import { useFetchTransferQuotes } from 'Hooks/privateAirportTransfers/useFetchTransferQuotes';
import { useSyncStateToRoute } from 'Hooks/privateAirportTransfers/useSyncStateToRoute';
import { isSearchFormComplete } from 'Utils/airportTransfers';
import { triggerSelectPageEvents } from 'Utils/bookingUtils';
import { getProduct } from 'Utils/stateUtils';

import { TAirportTransfersSearchFormState } from 'Reducers/airportTransfersBookingDataStore';

import { ANALYTICS_FLOW_TYPE } from 'Constants/constants';

import { TransfersSearchForm } from './transfersSearchForm';

const MWEB_SHOW_SEARCH_RESULTS_QUERY_PARAM = 'showMwebSearchResultsScreen';

const PrivateAirportTransfersSelectScreenMobile = () => {
	const router = useRouter();

	const showSearchResultsScreen =
		(router.query[MWEB_SHOW_SEARCH_RESULTS_QUERY_PARAM] as string) ===
		'true';

	const state = useSelector<RootStateOrAny, TAirportTransfersSearchFormState>(
		state => state.airportTransfersBookingDataStore,
	);

	const { searchResults, onSearch: handleSearch } =
		useFetchTransferQuotes(state);

	useSyncStateToRoute(state);

	const toggleShowSearchResultsScreen = (show: boolean) => {
		router.push(
			{
				pathname: router.pathname,
				query: {
					...router.query,
					[MWEB_SHOW_SEARCH_RESULTS_QUERY_PARAM]: show,
				},
			},
			undefined,
			{
				shallow: true,
			},
		);
	};

	// Search on mount if the form is complete
	useEffect(() => {
		if (
			isSearchFormComplete(state) &&
			!searchResults.quotes.AIRPORT_DROPOFF.length &&
			!searchResults.quotes.AIRPORT_PICKUP.length
		) {
			toggleShowSearchResultsScreen(true);

			handleSearch().catch(() => {
				toggleShowSearchResultsScreen(false);
			});
		}
	}, []);

	const productId = router.query.id as string;

	const currencyCode = useSelector<RootStateOrAny, string>(
		state => getProduct(state, productId).currency.code ?? 'USD',
	);

	useEffect(() => {
		triggerSelectPageEvents({
			flowType: ANALYTICS_FLOW_TYPE.PRIVATE_AIRPORT_TRANSFERS,
			price: null,
			currencyCode: currencyCode,
			hasCurrencyParam: router.query?.currencyCode,
			toursCount: 1, // airport transfsers will always have 1 tour
			id: productId,
		});
	}, []);

	if (!showSearchResultsScreen) {
		return (
			<TransfersSearchForm
				setShowResultsScreen={toggleShowSearchResultsScreen}
				onSearch={handleSearch}
			/>
		);
	}

	const isFetching = searchResults.status[state.transferType] === 'FETCHING';

	return (
		<>
			<SearchSummary
				setShowResultsScreen={toggleShowSearchResultsScreen}
			/>

			<Conditional
				if={
					!isFetching &&
					!searchResults?.quotes?.[state.transferType].length
				}
			>
				<NoResultsContainer>
					<NoResults />
				</NoResultsContainer>
			</Conditional>

			<StyledContainer>
				{isFetching ? (
					<ProductCardSkeletonLoaderMobile />
				) : (
					<QuotesListContainer>
						{searchResults?.quotes?.[state.transferType].map(
							(quote, index) => (
								<SelectPageProductCardMobile
									key={quote.quoteId}
									quote={quote}
									index={index}
								/>
							),
						)}
					</QuotesListContainer>
				)}
			</StyledContainer>
		</>
	);
};

export default PrivateAirportTransfersSelectScreenMobile;

const StyledContainer = styled.div`
	padding: 1.5rem;
	margin: 0 auto;
`;

const QuotesListContainer = styled.div`
	display: flex;
	flex-direction: column;
	gap: 1rem;
`;

const NoResultsContainer = styled.div`
	height: 70svh;
	display: flex;
	align-items: center;
	justify-content: center;
`;
