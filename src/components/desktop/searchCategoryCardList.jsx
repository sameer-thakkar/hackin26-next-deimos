import React from 'react';
import PropTypes from 'prop-types';
import CategoryCard from '../common/categoryCard';
import HorizontalScroll from '../common/horizontalScroll';
import CategoryUtils from 'Utils/categoryUtils';
import Analytics from 'Utils/analytics';
import { SEARCH_ENTITY_TYPE, SEARCH_EVENT } from 'Constants/constants';

const SearchCategoryCardList = ({ categories, categoryClickTarget }) => {
	const categoryCards = categories.map((category, index) => {
		if (category.get('isHidden')) {
			return null;
		}
		return (
			<CategoryCard
				title={category.get('displayName')}
				imageURL={category.get('imageUrl')}
				key={index}
				cityName={category.get('cityName')}
				clickUrl={CategoryUtils.getCategoryUrl({ category })}
				clickTarget={categoryClickTarget}
				clickEvent={() => {
					Analytics.trackEvent({
						eventName: SEARCH_EVENT.SEARCH_RESULTS_CLICKED,
						entityType: SEARCH_ENTITY_TYPE.CATEGORY,
						entityId: category.get('id'),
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
		<div className='horizontal-scroll-wrapper categories-card-scroll-wrapper'>
			<HorizontalScroll {...settings}>{categoryCards}</HorizontalScroll>
		</div>
	);
};

SearchCategoryCardList.propTypes = {
	categories: PropTypes.array.isRequired,
	categoryClickTarget: PropTypes.oneOf(['_blank', '_self']),
};

export default SearchCategoryCardList;
