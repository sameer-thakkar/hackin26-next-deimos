import React from 'react';
import PropTypes from 'prop-types';
import { List } from 'immutable';
import Category from 'Components/common/category';

const CategoryCardList = ({
	limit,
	categoryIds,
	imagesInView,
	categoryClickTarget,
}) => {
	const categoryLimit = limit || categoryIds?.size;
	const squareCategories = categoryIds
		.slice(0, categoryLimit)
		.map((categoryId, index) => (
			<Category
				categoryId={categoryId}
				key={categoryId}
				imageWidth={320}
				imageHeight={320}
				openInNewTab={categoryClickTarget === '_blank'}
				renderImageInServer={index < (imagesInView || 0)}
				className='square-category-wrapper'
			/>
		));

	return (
		<div
			className={
				squareCategories.length < 3
					? 'square-categories-wrapper justify-content-left'
					: 'square-categories-wrapper'
			}
		>
			{squareCategories}
		</div>
	);
};

CategoryCardList.propTypes = {
	categoryIds: PropTypes.instanceOf(List).isRequired,
	categoryClickTarget: PropTypes.oneOf(['_blank', '_self']),
	limit: PropTypes.number,
	imagesInView: PropTypes.number,
};

export default CategoryCardList;
