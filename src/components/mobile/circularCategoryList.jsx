import React from 'react';
import PropTypes from 'prop-types';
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
	const categoryIds = inputCategoryIds.filter(id => categoryMap?.[id]);
	const showMore = categoryIds.length > limit;
	const cardsList = categoryIds
		.slice(0, showMore ? limit - 1 : limit)
		.map(id => categoryMap?.[id]);
	const categoryCards = cardsList
		.map((category, index) => (
			<CircularCategory
				title={category?.displayName}
				imageURL={category?.cardImageUrl}
				key={index}
				clickUrl={getCategoryUrl({
					category,
					paramLang,
					withBase: false,
				})}
				hrefPage={`/[lang]/category/[id]/?id=${category?.id}&lang=${paramLang}`}
				renderImageInServer={index < (imagesInView || 0)}
			/>
		))
		;
	let showMoreCard = null;
	if (showMore) {
		const category = categoryMap?.[categoryIds?.limit - 1];
		const remainingCategoriesCount = categoryIds.length - limit + 1;
		showMoreCard = (
			<CircularCategory
				title={category?.displayName}
				imageURL={category?.cardImageUrl}
				clickUrl={
					showMoreLink ||
					`${
						paramLang && paramLang !== 'en' ? `/${paramLang}` : ''
					}/categories/${getWebPathString(category?.cityCode)}`
				}
				hrefPage={`/[lang]/category/[id]/?id=${category?.id}&lang=${paramLang}`}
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
	categoryIds: PropTypes.object,
	showCityName: PropTypes.bool,
	limit: PropTypes.number,
	paramLang: PropTypes.string,
	showMoreLink: PropTypes.string,
	imagesInView: PropTypes.number,
};

export default CircularCategoryList;
