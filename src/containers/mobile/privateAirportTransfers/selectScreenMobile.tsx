import { useEffect, useState } from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useSelector } from 'react-redux';
import { Transition } from 'react-transition-group';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { strings } from '@headout/aqua';

import { NoResults } from 'Components/common/airportTransfers/selectPage/noResults';
import { BrandLoader } from 'Components/common/brandLoader';
import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import { SelectPageProductCard } from 'Components/desktop/airportTransfersSelectPage/productCard';
import { SearchSummary } from 'Components/mobile/airportTransfers/searchSummary';
import { ProductCardSkeletonLoaderMobile } from 'Components/mobile/airportTransfers/selectPageProductCard/skeletonLoader';

import { useFetchTransferQuotes } from 'Hooks/privateAirportTransfers/useFetchTransferQuotes';
import { isSearchFormComplete } from 'Utils/airportTransfers';
import { triggerSelectPageEvents } from 'Utils/bookingUtils';
import { getProduct } from 'Utils/stateUtils';

import type { TAirportTransfersSearchFormState } from 'Reducers/airportTransfersBookingDataStore';

import { MWEB_SHOW_SEARCH_RESULTS_QUERY_PARAM } from 'Constants/airportTransfers';
import { ANALYTICS_FLOW_TYPE } from 'Constants/constants';

import { TransfersSearchForm } from './transfersSearchForm';

const PrivateAirportTransfersSelectScreenMobile = () => {
	const router = useRouter();

	const [isLoading, setIsLoading] = useState(true);

	const showSearchResultsScreen =
		(router.query[MWEB_SHOW_SEARCH_RESULTS_QUERY_PARAM] as string) ===
		'true';

	const atState = useSelector<
		RootStateOrAny,
		TAirportTransfersSearchFormState
	>(state => state.airportTransfersBookingDataStore);

	const { searchResults, onSearch } = useFetchTransferQuotes(atState);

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
			isSearchFormComplete(atState) &&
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
		return <BrandLoader isLoading />;
	}

	const isFetching =
		searchResults.status[atState.transferType] === 'FETCHING';

	return (
		<>
			<Transition
				in={!showSearchResultsScreen}
				timeout={{
					enter: 0,
					exit: 0,
				}}
				classNames='slide'
				unmountOnExit
			>
				{state => {
					return (
						<SlideContainer
							style={
								exitStyles[state as keyof typeof enterStyles]
							}
						>
							<TransfersSearchForm
								setShowResultsScreen={
									toggleShowSearchResultsScreen
								}
								onSearch={() => {
									onSearch();
								}}
							/>
						</SlideContainer>
					);
				}}
			</Transition>

			<Transition
				in={showSearchResultsScreen}
				timeout={{
					enter: 0,
					exit: 0,
				}}
				classNames='slide'
				unmountOnExit
			>
				{state => {
					return (
						<SlideContainer
							style={
								enterStyles[state as keyof typeof exitStyles]
							}
						>
							<SearchSummary />

							<Conditional
								if={
									!isFetching &&
									!searchResults?.quotes?.[
										atState.transferType
									].length
								}
							>
								<NoResultsContainer>
									<NoResults
										title={
											strings.SHARED_AIRPORT_TRANSFER
												.NO_TRIPS_FOUND
										}
										description={
											'Try changing the time of travel or location to see results.'
										}
										image={
											<Image
												width={250}
												height={194}
												density={2.1}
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
							<Conditional
								if={
									searchResults?.quotes?.[
										atState.transferType
									].length || isFetching
								}
							>
								<StyledContainer>
									{isFetching ? (
										<QuotesListContainer>
											<ProductCardSkeletonLoaderMobile />
											<ProductCardSkeletonLoaderMobile />
										</QuotesListContainer>
									) : (
										<QuotesListContainer>
											{searchResults?.quotes?.[
												atState.transferType
											].map((quote, index) => (
												<SelectPageProductCard
													key={quote.quoteId}
													quote={quote}
													index={index}
													isMobile
												/>
											))}
										</QuotesListContainer>
									)}
								</StyledContainer>
							</Conditional>
						</SlideContainer>
					);
				}}
			</Transition>
		</>
	);
};

export default PrivateAirportTransfersSelectScreenMobile;

const StyledContainer = styled.div`
	padding: 1rem;
	margin: 0 auto;
`;

const QuotesListContainer = styled.div`
	display: flex;
	flex-direction: column;
	gap: 1.5rem;
`;

const NoResultsContainer = styled.div`
	height: 70svh;
	display: flex;
	align-items: center;
	justify-content: center;
`;

const SlideContainer = styled.div`
	width: 100%;
	background-color: white;
	box-shadow: -2px 0 10px rgba(0, 0, 0, 0.1);
	transition: transform 300ms ease-in-out;
	position: relative;
`;

const enterStyles = {
	entering: {
		transform: 'translateX(0%)',
	},
	entered: {},
	exiting: {
		zIndex: 1,
	},
	exited: {
		transform: 'translateX(100%)',
		zIndex: 1,
	},
};

const exitStyles = {
	entering: {
		transform: 'translateX(0%)',
	},
	entered: {},
	exiting: {
		zIndex: 1,
	},
	exited: {
		transform: 'translateX(-100%)',
		zIndex: 1,
	},
};
