import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { List } from 'immutable';
import Analytics from 'Utils/analytics';
import Heading from 'Components/common/heading';
import ProductCardGrid from './productCardGrid';
import StateUtils from 'Utils/stateUtils';
import CategoryUtils from 'Utils/categoryUtils';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';

class ExpandedCategoryElements extends React.PureComponent {
	componentDidMount() {
		this.sendAnalyticsEvents();
	}

	sendAnalyticsEvents = () => {
		const { category, productIds } = this.props;

		Analytics.trackCategoryView({
			category_name: category.get('displayName'),
			product_ids: productIds.take(10).toArray(),
		});
	};

	render() {
		const {
			category,
			className,
			gridClassName,
			productIds,
			paramLang,
		} = this.props;
		if (!category || !productIds || productIds.size === 0) return null;
		return (
			<div className={className || 'expanded-category'}>
				<Heading
					headingDesc={<LSpan>{strings.CPEX_TITLE}</LSpan>}
					className='feed-elements-heading'
				>
					<h2>{category.get('displayName')}</h2>
				</Heading>
				<ProductCardGrid
					productIds={productIds.take(12)}
					showCityName={false}
					showMoreText={<LSpan>{strings.CMN_VIEW_ALL}</LSpan>}
					showMoreLink={CategoryUtils.getCategoryUrl({
						category,
						paramLang,
						withBase: false,
					})}
					className={gridClassName}
					horizontal={true}
				/>
			</div>
		);
	}
}

ExpandedCategoryElements.propTypes = {
	category: PropTypes.object.isRequired,
	productIds: PropTypes.instanceOf(List).isRequired,
	className: PropTypes.string,
	paramLang: PropTypes.string,
	gridClassName: PropTypes.string,
};

const mapStateToProps = (state, ownProps) => {
	const category = StateUtils.getCategory(state, ownProps.categoryId);
	let productIds = new List();
	if (category) {
		productIds =
			state.getIn([
				'categoryStore',
				'categoryMap',
				ownProps.categoryId,
				'productIds',
			]) || new List();
	}
	return { category, productIds };
};

const ExpandedCategory = connect(mapStateToProps)(ExpandedCategoryElements);

ExpandedCategory.propTypes = {
	categoryId: PropTypes.string.isRequired,
	className: PropTypes.string,
	paramLang: PropTypes.string,
	gridClassName: PropTypes.string,
};

export default ExpandedCategory;
