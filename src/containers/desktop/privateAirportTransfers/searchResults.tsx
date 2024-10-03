import dayjs from 'dayjs';
import advancedFormat from 'dayjs/plugin/advancedFormat';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { strings } from '@headout/aqua';

import { AirportTransferFeaturesList } from 'Components/common/airportTransfers/featuresList';
import { EmptySearchState } from 'Components/common/airportTransfers/selectPage/emptyState';
import { NoResults } from 'Components/common/airportTransfers/selectPage/noResults';
import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import SkeletonLoader from 'Components/common/skeletonLoader';
import { SkeletonLoaderWrapper } from 'Components/common/skeletonLoader/style';
import { SelectPageProductCard } from 'Components/desktop/airportTransfersSelectPage/productCard';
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
					<SkeletonLoader
						height='490px'
						width='384px'
						borderRadius='16px'
					/>
					<SkeletonLoader
						height='490px'
						width='384px'
						borderRadius='16px'
					/>
					<SkeletonLoader
						height='490px'
						width='384px'
						borderRadius='16px'
					/>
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
	display: grid;
	grid-template-columns: repeat(3, 384px);
	column-gap: 1.5rem;
	row-gap: 2rem;
	grid-auto-rows: max-content;

	${SkeletonLoaderWrapper} {
		box-shadow: 0px 1px 6px 1px #1111111a, 0px 1px 4px 0px #1111110d;
	}
`;
