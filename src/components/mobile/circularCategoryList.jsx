import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import UrlUtils from 'Utils/urlUtils';
import CircularCategory from './circularCategory';
import CategoryUtils from 'Utils/categoryUtils';
import StateUtils from 'Utils/stateUtils';

class CircularCategoryListElements extends React.Component {
	static propTypes = {
		categoryIds: PropTypes.object.isRequired,
		categoryMap: PropTypes.object.isRequired,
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

	getCircularCategoryList = () => {
		const {
			categoryIds: inputCategoryIds,
			limit,
			nServerRenderedImages,
			categoryMap,
			paramLang,
		} = this.props;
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
					clickUrl={CategoryUtils.getCategoryUrl({
						category,
						paramLang,
						withBase: false,
					})}
					renderImageInServer={index < (nServerRenderedImages || 0)}
				/>
			))
			.toArray();
		let moreCard = null;
		if (showMore) {
			const category = categoryMap.get(categoryIds.get(limit - 1));
			moreCard = (
				<CircularCategory
					title={category.get('displayName')}
					imageURL={category.get('cardImageUrl')}
					clickUrl={
						this.props.showMoreLink
							? this.props.showMoreLink
							: `/categories/${UrlUtils.getWebPathString(
									category.get('cityCode'),
							  )}`
					}
					moreText={`+${categoryIds.size - limit - 1} more`}
				/>
			);
		}
		return (
			<div className='circular-categories-wrapper clearfix'>
				{categoryCards}
				{moreCard}
			</div>
		);
	};

	render() {
		return this.getCircularCategoryList();
	}
}

const mapStateToProps = state => ({
	categoryMap: StateUtils.getCategoryMap(state),
});

const CircularCategoryList = connect(mapStateToProps)(
	CircularCategoryListElements,
);

CircularCategoryList.propTypes = {
	categoryIds: PropTypes.object.isRequired,
	showCityName: PropTypes.bool,
	limit: PropTypes.number,
	paramLang: PropTypes.string,
	showMoreLink: PropTypes.string,
	nServerRenderedImages: PropTypes.number,
};

export default CircularCategoryList;
