import dayjs from 'dayjs';
import advancedFormat from 'dayjs/plugin/advancedFormat';
import styled from 'styled-components';

import { strings } from '@headout/aqua';

import { AirportTransferFeaturesList } from 'Components/common/airportTransfers/featuresList';
import { EmptySearchState } from 'Components/common/airportTransfers/selectPage/emptyState';
import { NoResults } from 'Components/common/airportTransfers/selectPage/noResults';
import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import { SelectPageProductCard } from 'Components/desktop/airportTransfersSelectPage/productCard';
import { ProductCardSkeleton } from 'Components/desktop/airportTransfersSelectPage/productCard/productCardSkeletonLoader';
import { SearchSummary } from 'Components/desktop/airportTransfersSelectPage/searchSummary';

import { TAirportTransfersFetchQuotesResponse } from 'Utils/airportTransfers/types';

export const SearchResults = ({
	status,
	quotes,
}: {
	status: 'INIT' | 'FETCHING' | 'SUCCESS' | 'FAILURE';

	quotes: TAirportTransfersFetchQuotesResponse['quotes'];
}) => {
	if (status === 'INIT') {
		return <EmptySearchState />;
	}

	const isFetching = status === 'FETCHING';

	return (
		<SearchResultsWrapper>
			<SearchSummary />

			{isFetching ? (
				<CardsContainer>
					<ProductCardSkeleton />
					<ProductCardSkeleton />
					<ProductCardSkeleton />
				</CardsContainer>
			) : (
				<CardsContainer>
					{quotes.map((quote, index) => (
						<SelectPageProductCard
							index={index}
							key={quote.quoteId}
							quote={quote}
						/>
					))}
				</CardsContainer>
			)}

			<Conditional if={!isFetching && !quotes.length}>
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
							src={
								'https://cdn-imgix.headout.com/assets/svg/private-airport-transfer-no-results.svg'
							}
						/>
					}
				/>
			</Conditional>

			<Conditional if={quotes.length || isFetching}>
				<AirportTransferFeaturesList />
			</Conditional>
		</SearchResultsWrapper>
	);
};

dayjs.extend(advancedFormat);

const SearchResultsWrapper = styled.div`
	padding: 1.5rem;
	margin: 0 auto;
	width: 100%;
	max-width: 78.125rem;

	display: grid;
	grid-template-columns: 3.25fr 1fr;
	column-gap: 1.5rem;
`;

const CardsContainer = styled.div`
	display: flex;
	flex-direction: column;
	gap: 1.5rem;
`;
