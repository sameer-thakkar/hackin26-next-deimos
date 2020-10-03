import { List } from 'immutable';
import React from 'react';
import PropTypes from 'prop-types';
import { SORT_ORDER, SORT_TYPE } from 'Constants/constants';
import { trackEvent } from 'Utils/analytics';

import LSpan from '../common/localizedTags/localizedSpan';
/* Const */
import { strings } from 'Constants/strings';
import { StarSvg } from 'Assets/svg/feedPage';
import { SortIconSvg } from 'Assets/svg/tourListPage';
/* Comp */

const { POPULARITY, PRICE } = SORT_TYPE;
const { ASC, DESC } = SORT_ORDER;

/**
 * The component that allows user to change the sorting order
 * of the product cards in tour list page
 */
class SortOrders extends React.PureComponent {
	static propTypes = {
		productIds: PropTypes.instanceOf(List).isRequired,
		filterPage: PropTypes.bool,
	};

	constructor(props) {
		super(props);
	}

	onPopularityClicked = () => {
		this.trackClick('Popularity');
		this.changeFiltersTo(POPULARITY, DESC);
	};

	onPriceLowToHighClicked = () => {
		this.trackClick('Price(Low to High)');
		this.changeFiltersTo(PRICE, ASC);
	};

	onPriceHighToLowClicked = () => {
		this.trackClick('Price(High to Low)');
		this.changeFiltersTo(PRICE, DESC);
	};

	getSortType = () => this.props.filters.get('sort-type');

	getSortOrder = () => this.props.filters.get('sort-order');

	changeFiltersTo = (sortType, sortOrder) => {
		this.props.onChange(sortType, sortOrder);
	};

	isPopularityOrder = () =>
		this.getSortType() === POPULARITY &&
		(!this.getSortOrder() || this.getSortOrder() === DESC);

	isPriceLowToHighOrder = () =>
		this.getSortType() === PRICE && this.getSortOrder() === ASC;

	isPriceHighToLowOrder = () =>
		this.getSortType() === PRICE && this.getSortOrder() === DESC;

	trackClick = order => {
		const { filterPage } = this.props;
		// Analytics Mobile Events # Category Sorted
		if (!filterPage) {
			trackEvent({
				eventName: 'Category Sorted',
				sortType: order,
				productList: this.props.productIds.toJS(),
			});
		}
	};

	render() {
		return (
			<div className='sort-orders'>
				<div
					className={`sort-orders-item ${
						this.isPopularityOrder() ? 'highlighted' : ''
					}`}
					onClick={this.onPopularityClicked}
				>
					<StarSvg className='star-svg' />
					<LSpan>{strings.CP_SORT_POPULARITY}</LSpan>
					<div className='sort-radio' />
				</div>
				<div
					className={`sort-orders-item ${
						this.isPriceLowToHighOrder() ? 'highlighted' : ''
					}`}
					onClick={this.onPriceLowToHighClicked}
				>
					<SortIconSvg />
					<LSpan>{strings.CP_PRICE_LOW_HIGH}</LSpan>
					<div className='sort-radio' />
				</div>
				<div
					className={`sort-orders-item ${
						this.isPriceHighToLowOrder() ? 'highlighted' : ''
					}`}
					onClick={this.onPriceHighToLowClicked}
				>
					<SortIconSvg className='flipped-svg' />
					<LSpan>{strings.CP_PRICE_HIGH_LOW}</LSpan>
					<div className='sort-radio' />
				</div>
			</div>
		);
	}
}

SortOrders.propTypes = {
	filters: PropTypes.object.isRequired,
	onChange: PropTypes.func.isRequired,
};

export default SortOrders;
