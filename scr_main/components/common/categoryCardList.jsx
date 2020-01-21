import React from 'react';
import PropTypes from 'prop-types';
import { List } from 'immutable';
import Category from './category';

/**
 * Shows category cards in horizontal list using horizontal scroll
 *
 * @author sg
 */

class CategoryCardList extends React.Component {
	static propTypes = {
		categoryIds: PropTypes.instanceOf(List).isRequired,
		categoryClickTarget: PropTypes.oneOf(['_blank', '_self']),
		limit: PropTypes.number,
		nServerRenderedImages: PropTypes.number,
	};

	getSquareCategories = () => {
		const limit = this.props.limit || this.props.categoryIds.size;
		return this.props.categoryIds
			.slice(0, limit)
			.map((categoryId, index) => (
				<Category
					categoryId={categoryId}
					key={categoryId}
					imageWidth={320}
					imageHeight={320}
					openInNewTab={false}
					renderImageInServer={
						index < (this.props.nServerRenderedImages || 0)
					}
					className='square-category-wrapper'
				/>
			));
	};

	render() {
		const squareCategories = this.getSquareCategories();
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
	}
}

export default CategoryCardList;
