import { useEffect, useState } from 'react';
import { RootStateOrAny, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import styled from 'styled-components';

import { strings } from '@headout/aqua';

import { NoResults } from 'Components/common/airportTransfers/selectPage/noResults';
import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import PageLoader from 'Components/common/pageLoader';
import { SearchSummary } from 'Components/mobile/airportTransfers/searchSummary';
import { SelectPageProductCardMobile } from 'Components/mobile/airportTransfers/selectPageProductCard';
import { ProductCardSkeletonLoaderMobile } from 'Components/mobile/airportTransfers/selectPageProductCard/skeletonLoader';

import { useFetchTransferQuotes } from 'Hooks/privateAirportTransfers/useFetchTransferQuotes';
import { useSyncStateToRoute } from 'Hooks/privateAirportTransfers/useSyncStateToRoute';
import { isSearchFormComplete } from 'Utils/airportTransfers';
import { triggerSelectPageEvents } from 'Utils/bookingUtils';
import { getProduct } from 'Utils/stateUtils';

import { TAirportTransfersSearchFormState } from 'Reducers/airportTransfersBookingDataStore';

import { MWEB_SHOW_SEARCH_RESULTS_QUERY_PARAM } from 'Constants/airportTransfers';
import { ANALYTICS_FLOW_TYPE } from 'Constants/constants';

import { TransfersSearchForm } from './transfersSearchForm';

const PrivateAirportTransfersSelectScreenMobile = () => {
	const router = useRouter();

	const [isLoading, setIsLoading] = useState(true);

	const showSearchResultsScreen =
		(router.query[MWEB_SHOW_SEARCH_RESULTS_QUERY_PARAM] as string) ===
		'true';

	const state = useSelector<RootStateOrAny, TAirportTransfersSearchFormState>(
		state => state.airportTransfersBookingDataStore,
	);

	const { searchResults, onSearch } = useFetchTransferQuotes(state);

	useSyncStateToRoute(state);

	const toggleShowSearchResultsScreen = async (
		show: boolean,
		push = false,
	) => {
		const method = push ? 'push' : 'replace';
		await router[method](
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
			toggleShowSearchResultsScreen(true).then(() => setIsLoading(false));

			onSearch().catch(() => {
				toggleShowSearchResultsScreen(false);
			});
		} else {
			setIsLoading(false);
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

	if (isLoading) {
		return <PageLoader />;
	}

	if (!showSearchResultsScreen) {
		return (
			<TransfersSearchForm
				setShowResultsScreen={toggleShowSearchResultsScreen}
				onSearch={onSearch}
			/>
		);
	}

	const isFetching = searchResults.status[state.transferType] === 'FETCHING';

	return (
		<>
			<SearchSummary />

			<Conditional
				if={
					!isFetching &&
					!searchResults?.quotes?.[state.transferType].length
				}
			>
				<NoResultsContainer>
					<NoResults
						title={strings.SHARED_AIRPORT_TRANSFER.NO_TRIPS_FOUND}
						description={
							'Try changing the time of travel or location to see results.'
						}
						image={
							<Image
								width={250}
								height={194}
								alt='No Results illustration'
								sizes='100vw'
								src={
									'https://cdn-imgix.headout.com/assets/svg/private-airport-transfer-no-results.svg'
								}
							/>
						}
					/>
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
