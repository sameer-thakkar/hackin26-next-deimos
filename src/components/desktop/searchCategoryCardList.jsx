import React from 'react';
import PropTypes from 'prop-types';
import { trackEvent } from 'Utils/analytics';
import { SEARCH_ENTITY_TYPE } from 'Constants/constants';
import LateralCarousel from 'Components/common/lateralCarousel';
import { SearchCollectionCard } from 'Components/desktop/collectionCard';

const showPrice = true;
const SearchCategoryCardList = ({ collections, categoryClickTarget, lang }) => {
	const collectionCards = collections.map((collection, index) => {
		if (collection?.isHidden) {
			return null;
		}

		const categoryUrl = `/${lang}/-c-${collection?.id}/`;
		return (
			<SearchCollectionCard
				key={collection.collectionId}
				collectionCardInfo={collection}
				id={collection.collectionId}
				isSearch={true}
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

SearchCategoryCardList.propTypes = {
	collections: PropTypes.array,
	lang: PropTypes.string,
	categoryClickTarget: PropTypes.oneOf(['_blank', '_self']),
};

export default SearchCategoryCardList;
