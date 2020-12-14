import React from 'react';
import PropTypes from 'prop-types';
import { Map } from 'immutable';
import { getWebPathString } from 'Utils/urlUtils';
import CircularCategory from './circularCategory';
import { getCategoryUrl } from 'Utils/categoryUtils';

const CircularCategoryList = ({
	categoryIds: inputCategoryIds,
	limit,
	imagesInView,
	categoryMap,
	paramLang,
	showMoreLink,
}) => {
	const categoryIds = inputCategoryIds.filter(id => categoryMap.has(id));
	const showMore = categoryIds.size > limit;
	const cardsList = categoryIds
		.slice(0, showMore ? limit - 1 : limit)
		.map(id => categoryMap.get(id));
	const categoryCards = cardsList
		.map((category, index) => (
			<CircularCategory
				title={category.get('displayName')}
				imageURL={category.get('cardImageUrl')}
				key={index}
				clickUrl={getCategoryUrl({
					category,
					paramLang,
					withBase: false,
				})}
				hrefPage={`/[lang]/category/[id]/?id=${category.get(
					'id',
				)}&lang=${paramLang}`}
				renderImageInServer={index < (imagesInView || 0)}
			/>
		))
		.toArray();
	let showMoreCard = null;
	if (showMore) {
		const category = categoryMap.get(categoryIds.get(limit - 1));
		const remainingCategoriesCount = categoryIds.size - limit + 1;
		showMoreCard = (
			<CircularCategory
				title={category.get('displayName')}
				imageURL={category.get('cardImageUrl')}
				clickUrl={
					showMoreLink ||
					`${
						paramLang && paramLang !== 'en' ? `/${paramLang}` : ''
					}/categories/${getWebPathString(category.get('cityCode'))}`
				}
				hrefPage={`/[lang]/category/[id]/?id=${category.get(
					'id',
				)}&lang=${paramLang}`}
				moreText={`+${remainingCategoriesCount} more`}
			/>
		);
	}
	return (
		<div className='circular-categories-wrapper clearfix'>
			{categoryCards}
			{showMoreCard}
		</div>
	);
};

CircularCategoryList.defaultProps = {
	showCityName: true,
	limit: 8,
};

CircularCategoryList.propTypes = {
	categoryMap: PropTypes.instanceOf(Map).isRequired,
	categoryIds: PropTypes.object.isRequired,
	showCityName: PropTypes.bool,
	limit: PropTypes.number,
	paramLang: PropTypes.string,
	showMoreLink: PropTypes.string,
	imagesInView: PropTypes.number,
};

export default CircularCategoryList;
