/* Node Dependencies */
import { List } from 'immutable';
import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Constants */
import { SORT_ORDER, SORT_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

const { POPULARITY, PRICE, RECOMMENDED } = SORT_TYPE;
const { ASC, DESC } = SORT_ORDER;

/* Styled Components */
const SortTypeText = styled.span`
	&.sort-type-text{
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	}
`

class SortOrders extends React.Component {
	static propTypes = {
		productIds: PropTypes.instanceOf(List),
		filterPage: PropTypes.bool,
	};

	constructor(props) {
		super(props);
	}

	onPopularityClicked = () => {
		this.changeFiltersTo(POPULARITY, DESC);
	};

	onRecommendedClicked = () => {
		this.changeFiltersTo(null, null);
	};

	onPriceLowToHighClicked = () => {
		this.changeFiltersTo(PRICE, ASC);
	};

	onPriceHighToLowClicked = () => {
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

	isRecommendedOrder = () => !this.getSortType() ||
		(this.getSortType() && this.getSortType() === RECOMMENDED);

	isPriceLowToHighOrder = () =>
		this.getSortType() === PRICE && this.getSortOrder() === ASC;

	isPriceHighToLowOrder = () =>
		this.getSortType() === PRICE && this.getSortOrder() === DESC;

	render() {
		return (
			<div className='sort-orders'>
				<div
					className={`sort-orders-item ${
						this.isRecommendedOrder() ? 'highlighted' : ''
					}`}
					onClick={this.onRecommendedClicked}
				>
					<SortTypeText className={'sort-type-text'}>
						{strings.CP_OUR_RECOMMENDATION}
					</SortTypeText>
					<div className='sort-radio' />
				</div>
				<div
					className={`sort-orders-item ${
						this.isPopularityOrder() ? 'highlighted' : ''
					}`}
					onClick={this.onPopularityClicked}
				>
					<SortTypeText className={'sort-type-text'}>
						{strings.CP_SORT_POPULARITY}
					</SortTypeText>
					<div className='sort-radio' />
				</div>
				<div
					className={`sort-orders-item ${
						this.isPriceLowToHighOrder() ? 'highlighted' : ''
					}`}
					onClick={this.onPriceLowToHighClicked}
				>
					<SortTypeText className={'sort-type-text'}>
						{strings.CP_PRICE_LOW_HIGH}
					</SortTypeText>
					<div className='sort-radio' />
				</div>
				<div
					className={`sort-orders-item ${
						this.isPriceHighToLowOrder() ? 'highlighted' : ''
					}`}
					onClick={this.onPriceHighToLowClicked}
				>
					<SortTypeText className={'sort-type-text'}>
						{strings.CP_PRICE_HIGH_LOW}
					</SortTypeText>
					<div className='sort-radio' />
				</div>
			</div>
		);
	}
}

SortOrders.propTypes = {
	filters: PropTypes.object,
	onChange: PropTypes.func,
};

export default SortOrders;
