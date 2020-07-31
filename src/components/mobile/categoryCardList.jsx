import React from 'react';
import PropTypes from 'prop-types';
import CategoryCard from './categoryCard';
import { getWebPathString } from 'Utils/urlUtils';
import CategoryUtils from 'Utils/categoryUtils';

const CategoryCardList = ({
	categoryIds,
	showAll,
	showCityName,
	categoryMap,
	paramLang,
	showViewMore,
	showMoreLink,
	scrollable,
	limit,
}) => {
	const filteredCategoryIds = categoryIds.filter(id => categoryMap.has(id));
	const categoryLimit = showAll ? filteredCategoryIds.size : limit;
	const showMore = showViewMore && filteredCategoryIds.size > categoryLimit;
	let extraClass = 'scrollable-list';
	if (!scrollable) {
		extraClass = '';
		if (showMore) {
			extraClass = 'more-card-show';
		} else if (categoryLimit % 2 !== 0) {
			extraClass = 'odd-number-cards';
		}
	}
	const cardsList = filteredCategoryIds
		.slice(0, showMore ? categoryLimit - 1 : categoryLimit)
		.map(id => categoryMap.get(id));
	const categoryCards = cardsList.map((category, index) => (
		<CategoryCard
			title={category.get('displayName')}
			imageURL={category.get('cardImageUrl')}
			key={index}
			cityName={category.get('cityName')}
			showCityName={showCityName}
			svg={category.get('svg')}
			clickUrl={CategoryUtils.getCategoryUrl({ category, paramLang })}
			clickUrlHref={`${
				paramLang ? '/[lang]' : ''
			}/category/[id]/[...slug]`}
		/>
	));
	let showMoreCard = null;
	if (showMore) {
		const category = categoryMap.get(
			filteredCategoryIds.get(categoryLimit - 1),
		);
		const { displayName, cardImageUrl, cityName, svg, cityCode } = category;
		showMoreCard = (
			<CategoryCard
				title={displayName}
				imageURL={cardImageUrl}
				cityName={cityName}
				showCityName={showCityName}
				svg={svg}
				clickUrl={
					showMoreLink ||
					`${
						paramLang ? `/${paramLang}` : ''
					}/categories/${getWebPathString(cityCode)}`
				}
				clickUrlHref={`${paramLang ? '/[lang]' : ''}/categories/[city]`}
				moreText={`+${
					filteredCategoryIds.size - categoryLimit + 1
				} more`}
			/>
		);
	}
	return (
		<div className={`categories-card-wrapper clearfix ${extraClass}`}>
			{categoryCards}
			{showMoreCard}
		</div>
	);
};

CategoryCardList.propTypes = {
	categoryMap: PropTypes.object.isRequired,
	categoryIds: PropTypes.object.isRequired,
	scrollable: PropTypes.bool,
	showAll: PropTypes.bool,
	showCityName: PropTypes.bool,
	limit: PropTypes.number,
	paramLang: PropTypes.string,
	showViewMore: PropTypes.bool,
	showMoreLink: PropTypes.string,
	imagesInView: PropTypes.number,
};

CategoryCardList.defaultProps = {
	limit: 8,
	showViewMore: true,
	showCityName: true,
};

export default CategoryCardList;
