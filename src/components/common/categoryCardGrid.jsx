import React from 'react';
import PropTypes from 'prop-types';
import CategoryCard from './categoryCard';
import CategoryUtils from 'Utils/categoryUtils';
import Analytics from 'Utils/analytics';
import { SEARCH_ENTITY_TYPE, SEARCH_EVENT } from 'Constants/constants';

const CategoryCardGrid = ({ categories, appendParams }) => (
	<div className='category-grid-wrapper'>
		{categories
			.map((category, index) => (
				<CategoryCard
					title={category.get('displayName')}
					imageURL={category.get('cardImageUrl')}
					key={index}
					clickUrl={`${CategoryUtils.getCategoryUrl({
						category,
					})}?${appendParams || ''}`}
					clickEvent={() => {
						Analytics.trackEvent({
							eventName: SEARCH_EVENT.SEARCH_RESULTS_CLICKED,
							entityType: SEARCH_ENTITY_TYPE.CATEGORY,
							entityId: category.get('id'),
						});
					}}
				/>
			))
			.toArray()}
	</div>
);

CategoryCardGrid.propTypes = {
	categories: PropTypes.object.isRequired,
	cityCode: PropTypes.string.isRequired,
	appendParams: PropTypes.string,
};

export default CategoryCardGrid;
