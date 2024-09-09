import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import LateralCarousel from 'Components/common/lateralCarousel';
import { SearchCollectionCard } from 'Components/desktop/collectionCard';

import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

type Props = {
	collections?: any[];
	lang?: string;
	categoryClickTarget?: '_blank' | '_self';
};

const CollectionWrapper = styled.div`
	margin: auto;
	max-width: 75rem;
	width: 100%;
`;

// @ts-expect-error TS(2339): Property 'query' does not exist on type 'Props'.
const SearchCollectionCardList = ({ collections, query }: Props) => {
	// @ts-expect-error TS(2532): Object is possibly 'undefined'.
	const collectionCards = collections.map(collection => {
		if (collection?.isHidden) return null;

		const sendCollectionClickAnalytics = () => {
			trackEvent({
				eventName: ANALYTICS_EVENTS.SEARCH.RESULT_CLICKED,
				Query: query,
				[ANALYTICS_PROPERTIES.RESULT_TYPE]: collection.resultType,
			});
		};
		return (
			<SearchCollectionCard
				key={collection.collectionId ?? collection.id}
				collectionCardInfo={collection}
				id={collection.collectionId ?? collection.id}
				isSearch={true}
				onCardClick={sendCollectionClickAnalytics}
			/>
		);
	});
	const settings = {
		className:
			'categories-card-list search-category-card-list cities-card-list',
		elementsToSlide: 5,
		elementsToShow: 6,
	};
	return (
		<CollectionWrapper className='horizontal-scroll-wrapper collection-wrapper-search'>
			<LateralCarousel isCollectionCarousel {...settings}>
				{collectionCards}
			</LateralCarousel>
		</CollectionWrapper>
	);
};

export default SearchCollectionCardList;
