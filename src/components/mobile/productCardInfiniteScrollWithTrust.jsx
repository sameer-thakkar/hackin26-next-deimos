import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
/* Comps */
import ProductCardInfiniteScroll from './productCardInfiniteScroll';
import OnVisible from 'Components/core/common/onVisible';
import WhyHeadoutStrip from './whyHeadoutStrip';
import CategoryReviews from 'Containers/mobile/categoryReviewHorizontal';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import StateUtils from 'Utils/stateUtils';

class ProductCardInfiniteScrollWithTrustElements extends ProductCardInfiniteScroll {
	static propTypes = {
		host: PropTypes.string.isRequired,
	};

	/*
	 if {# of products in All Experiences list <= 5}
	 - Feefo review stream and Why book with Headout?: after All Experiences product list
	 else
	 - Feefo review stream: after 3 products in All Experiences product list
	 - Why book with Headout?: after 6 products in All Experiences product list
	* */
	addTrustElements(productCardComps) {
		let ret;
		const { host } = this.props;
		const categoryReviewsComp = this.props.category ? (
			<CategoryReviews
				key='category-reviews-list'
				category={this.props.category}
				cityName={this.props.cityName}
			/>
		) : null;
		const whyHeadoutStrip = (
			<WhyHeadoutStrip key='why-headout-strip' host={host} />
		);
		if (productCardComps.size <= 5) {
			ret = productCardComps.push(categoryReviewsComp);
			ret = ret.push(whyHeadoutStrip);
		} else {
			ret = productCardComps.insert(3, categoryReviewsComp);
			ret = ret.insert(6, whyHeadoutStrip);
		}
		return ret;
	}
	render() {
		const productCardComps = this.getProductCardsHTML();
		const productCardCompsWithTrust = this.addTrustElements(
			productCardComps,
		);
		const loadMoreDiv =
			this.props.nextPageUrl && !this.state.visible ? (
				<OnVisible onChange={this.onVisibilityChange}>
					<div className='loading-indicator'>
						<LSpan>{strings.CMN_LOADING}</LSpan>LSpan>
					</div>
				</OnVisible>
			) : null;
		return (
			<div
				className={`product-list-infinite-wrapper ${this.props
					.className || ''}`}
			>
				<div className='infinite-vertical-list'>
					{productCardCompsWithTrust}
				</div>
				{loadMoreDiv}
			</div>
		);
	}
}

const mapStateToProps = (state, _ownProps) => ({
	host: StateUtils.getHost(state),
});

const mapDispatchToProps = _dispatch => ({});

const ProductCardInfiniteScrollWithTrust = connect(
	mapStateToProps,
	mapDispatchToProps,
)(ProductCardInfiniteScrollWithTrustElements);

export default ProductCardInfiniteScrollWithTrust;
