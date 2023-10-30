import dayjs from 'dayjs';
import advancedFormat from 'dayjs/plugin/advancedFormat';
import styled from 'styled-components';

import { AirportTransferFeaturesList } from 'Components/common/airportTransfers/featuresList';
import { EmptySearchState } from 'Components/common/airportTransfers/selectPage/emptyState';
import { NoResults } from 'Components/common/airportTransfers/selectPage/noResults';
import Conditional from 'Components/common/conditional';
import { SelectPageProductCard } from 'Components/desktop/airportTransfersSelectPage/productCard';
import { ProductCardSkeleton } from 'Components/desktop/airportTransfersSelectPage/productCard/productCardSkeletonLoader';

import { TAirportTransfersFetchQuotesResponse } from 'Utils/airportTransfers/types';

import { SearchSummary } from '../../../components/desktop/airportTransfersSelectPage/searchSummary';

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
				<NoResults />
			</Conditional>

			<Conditional if={quotes.length || isFetching}>
				<AirportTransferFeaturesList />
			</Conditional>
		</SearchResultsWrapper>
	);
};

dayjs.extend(advancedFormat);

const SearchResultsWrapper = styled.div`
	padding: 2.4rem;
	margin: 0 auto;
	width: 100%;
	max-width: 125rem;

	display: grid;
	grid-template-columns: 3.25fr 1fr;
	column-gap: 2.4rem;
`;

const CardsContainer = styled.div`
	display: flex;
	flex-direction: column;
	gap: 2.4rem;
`;
