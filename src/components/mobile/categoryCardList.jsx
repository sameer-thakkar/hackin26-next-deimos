import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import CategoryCard from './categoryCard';
import UrlUtils from 'Utils/urlUtils';
import CategoryUtils from 'Utils/categoryUtils';
import StateUtils from 'Utils/stateUtils';

/**
 * Shows category cards
 *
 * @author shivi
 */

class CategoryCardListElements extends React.Component {
	static propTypes = {
		categoryIds: PropTypes.object.isRequired,
		categoryMap: PropTypes.object.isRequired,
		scrollable: PropTypes.bool,
		showAll: PropTypes.bool,
		showCityName: PropTypes.bool,
		limit: PropTypes.number,
		paramLang: PropTypes.string,
		showMoreLink: PropTypes.string,
		nServerRenderedImages: PropTypes.number,
	};

	static defaultProps = {
		showCityName: true,
		limit: 8,
	};

	getCategoryCardList = () => {
		const {
			categoryIds: inputCategoryIds,
			showAll,
			showCityName,
			categoryMap,
			paramLang,
		} = this.props;
		const categoryIds = inputCategoryIds.filter(id => categoryMap.has(id));
		const limit = showAll ? categoryIds.size : this.props.limit;
		const showMore = categoryIds.size > limit;
		let extraClass = 'scrollable-list';
		if (!this.props.scrollable) {
			extraClass = '';
			if (showMore) {
				extraClass = 'more-card-show';
			} else if (limit % 2 !== 0) {
				extraClass = 'odd-number-cards';
			}
		}
		const cardsList = categoryIds
			.slice(0, showMore ? limit - 1 : limit)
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
			/>
		));
		let moreCard = null;
		if (showMore) {
			const category = categoryMap.get(categoryIds.get(limit - 1));
			moreCard = (
				<CategoryCard
					title={category.get('displayName')}
					imageURL={category.get('cardImageUrl')}
					cityName={category.get('cityName')}
					showCityName={showCityName}
					svg={category.get('svg')}
					clickUrl={
						this.props.showMoreLink ||
						`${UrlUtils.getBaseUrl()}/categories/${UrlUtils.getWebPathString(
							category.get('cityCode'),
						)}`
					}
					moreText={`+${categoryIds.size - limit + 1} more`}
				/>
			);
		}
		return (
			<div className={`categories-card-wrapper clearfix ${extraClass}`}>
				{categoryCards}
				{moreCard}
			</div>
		);
	};

	render() {
		return this.getCategoryCardList();
	}
}

const mapStateToProps = state => ({
	categoryMap: StateUtils.getCategoryMap(state),
});

const CategoryCardList = connect(mapStateToProps)(CategoryCardListElements);

CategoryCardList.propTypes = {
	categoryIds: PropTypes.object.isRequired,
	scrollable: PropTypes.bool,
	showAll: PropTypes.bool,
	showCityName: PropTypes.bool,
	limit: PropTypes.number,
	paramLang: PropTypes.string,
	showMoreLink: PropTypes.string,
};

export default CategoryCardList;
