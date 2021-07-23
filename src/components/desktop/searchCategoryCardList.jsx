import React from 'react';
import PropTypes from 'prop-types';
import CollectionCard from '../common/categoryCard';
import HorizontalScroll from '../common/horizontalScroll';
import { trackEvent } from 'Utils/analytics';
import { SEARCH_ENTITY_TYPE } from 'Constants/constants';

const SearchCategoryCardList = ({ collections, categoryClickTarget, lang }) => {
	const collectionCards = collections.map((collection, index) => {
		if (collection.get('isHidden')) {
			return null;
		}

		const categoryUrl = `/${lang}/-c-${collection.get('id')}/`;
		return (
			<CollectionCard
				title={collection.get('displayName')}
				imageURL={collection.get('imageUrl')}
				key={index}
				cityName={collection.get('cityName')}
				clickUrl={categoryUrl}
				clickTarget={categoryClickTarget}
				clickEvent={() => {
					trackEvent({
						eventName: 'Search Results Clicked',
						'Result Type': SEARCH_ENTITY_TYPE.COLLECTION,
						Placement: 'Results Page',
						Id: collection.get('id'),
					});
				}}
			/>
		);
	});
	const settings = {
		className: 'categories-card-list search-category-card-list',
		elementsToSlide: 2,
		itemsInView: 5,
		arrowProps: {
			scaleX: 0.22221979,
			scaleY: 0.22221979,
			translateX: -2.1387033,
			translateY: -1.8887697,
			height: 18,
			width: 18,
		},
	};
	return (
		<div className='horizontal-scroll-wrapper collection-wrapper-search'>
			<HorizontalScroll {...settings}>{collectionCards}</HorizontalScroll>
		</div>
	);
};

SearchCategoryCardList.propTypes = {
	collections: PropTypes.array,
	lang: PropTypes.string,
	categoryClickTarget: PropTypes.oneOf(['_blank', '_self']),
};

export default SearchCategoryCardList;
