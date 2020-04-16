import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import { List, Map } from 'immutable';
import EnvUtils from 'Utils/envUtils';
import FeedSectionHeader from '../core/common/feedSectionHeader';
import CategoryUtils from 'Utils/categoryUtils';
import StateUtils from 'Utils/stateUtils';
import ViewAllProducts from '../common/viewAllProducts';
import ProductCardGrid from '../common/productCardGrid';

// if (!EnvUtils.isServer()) {
// 	require('Less/desktop/expanded-sub-category.less');
// }

class ExpandedSubCategoryElements extends React.PureComponent {
	render() {
		const {
			subCategory,
			productIds: inputProductIds,
			location,
			paramLang,
		} = this.props;
		if (!subCategory) return null;
		const { subtext, displayName } = subCategory;
		const productIds = inputProductIds || new List();
		const clickUrl = `${CategoryUtils.getCategoryUrl({
			category: subCategory,
			paramLang,
			withBase: false,
		})}?filters=1`;
		if (productIds === null || productIds.size === 0) {
			return null;
		}
		return (
			<div className='expanded-sub-category'>
				<div className='core-content-section-separator' />
				<FeedSectionHeader title={displayName} description={subtext} />
				<ProductCardGrid
					location={location}
					productIds={productIds}
					limit={7}
					showCityName={false}
					showShowMore={false}
					showMoreItem={
						<ViewAllProducts
							viewAllLink={clickUrl}
							href={`${
								paramLang ? '/[lang]' : ''
							}/category/[id]/[...slug]?filters=1`}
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
};

const mapStateToProps = (state, ownProps) => {
	const subCategory = StateUtils.getCategory(state, ownProps.subCategoryId);
	const location = ownProps.router;
	const paramLang = location.query.lang;
	let productIds = List();
	if (subCategory) {
		productIds = state.getIn([
			'categoryStore',
			'categoryMap',
			ownProps.subCategoryId,
			'productIds',
		]);
	}
	const categoryMap = StateUtils.getCategoryMap(state);
	return {
		subCategory,
		productIds,
		categoryMap,
		paramLang,
		location,
	};
};

const ExpandedSubCategory = withRouter(
	connect(mapStateToProps, null)(ExpandedSubCategoryElements),
);

export default ExpandedSubCategory;
