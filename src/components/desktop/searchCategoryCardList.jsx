import React from 'react';
import PropTypes from 'prop-types';

import LateralCarousel from 'Components/common/lateralCarousel';
import { SearchCollectionCard } from 'Components/desktop/collectionCard';

import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

const SearchCollectionCardList = ({ collections, query }) => {
	const collectionCards = collections.map((collection, index) => {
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
				key={collection.collectionId}
				collectionCardInfo={collection}
				id={collection.collectionId}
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
		<div className='horizontal-scroll-wrapper collection-wrapper-search'>
			<LateralCarousel isCollectionCarousel {...settings}>
				{collectionCards}
			</LateralCarousel>
		</div>
	);
};

SearchCollectionCardList.propTypes = {
	collections: PropTypes.array,
	lang: PropTypes.string,
	categoryClickTarget: PropTypes.oneOf(['_blank', '_self']),
};

export default SearchCollectionCardList;
