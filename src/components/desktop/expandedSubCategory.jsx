import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import { List, Map } from 'immutable';
import ViewAllProducts from 'Components/common/viewAllProducts';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import ProductCardGrid from 'Components/common/productCardGrid';
import { getCategoryUrl } from 'Utils/categoryUtils';
import { getCategory, getCategoryMap } from 'Utils/stateUtils';
import { CATEGORY_PRODUCT_LIST_LIMIT } from 'Constants/constants';

class ExpandedSubCategoryElements extends React.PureComponent {
	render() {
		const {
			subCategory,
			productIds: inputProductIds,
			location,
			paramLang,
			totalAvailableProducts,
		} = this.props;
		if (!subCategory) return null;
		const { subtext, displayName } = subCategory;
		const productIds = inputProductIds || new List();
		const clickUrl = `${getCategoryUrl({
			category: subCategory,
			paramLang,
			withBase: false,
		})}?filters=1`;
		if (productIds === null || productIds.size === 0) {
			return null;
		}
		const remaining = totalAvailableProducts - CATEGORY_PRODUCT_LIST_LIMIT;

		return (
			<div className='expanded-sub-category'>
				<FeedSectionHeader title={displayName} description={subtext} />
				<ProductCardGrid
					location={location}
					productIds={productIds}
					limit={CATEGORY_PRODUCT_LIST_LIMIT}
					showCityName={false}
					showShowMore={false}
					showMoreItem={
						<ViewAllProducts
							viewAllLink={clickUrl}
							remainingCardCount={remaining}
							href={`/[lang]/category/[id]/?id=${subCategory.get(
								'id',
							)}&lang=${paramLang}&filters=1`}
						/>
					}
					isLoading={productIds.size === 0}
					listNameInAnalytics={displayName}
				/>
			</div>
		);
	}
}

ExpandedSubCategoryElements.propTypes = {
	location: PropTypes.object.isRequired,
	subCategory: PropTypes.object.isRequired,
	productIds: PropTypes.instanceOf(List),
	categoryMap: PropTypes.instanceOf(Map),
	subCategoryId: PropTypes.string.isRequired,
	paramLang: PropTypes.string,
	totalAvailableProducts: PropTypes.number,
};

const mapStateToProps = (state, ownProps) => {
	const subCategory = getCategory(state, ownProps.subCategoryId);
	const location = ownProps.router;
	const paramLang = location.query.lang;
	let productIds = List();
	let totalAvailableProducts = 0;
	if (subCategory) {
		const category = state.getIn([
			'categoryStore',
			'categoryMap',
			ownProps.subCategoryId,
		]);
		productIds = category && category.get('productIds', List([]));
		totalAvailableProducts =
			category && category.get('totalAvailableProducts', 0);
	}
	const categoryMap = getCategoryMap(state);
	return {
		subCategory,
		productIds,
		categoryMap,
		totalAvailableProducts,
		paramLang,
		location,
	};
};

const ExpandedSubCategory = withRouter(
	connect(mapStateToProps, null)(ExpandedSubCategoryElements),
);

export default ExpandedSubCategory;
