import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_EVENTS, SORT_TYPE_LABELS } from 'Constants/analytics';
import { SORT_ORDER, SORT_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { EN } from 'Static/labels/english';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const { POPULARITY, PRICE, RECOMMENDED } = SORT_TYPE;
const { ASC, DESC } = SORT_ORDER;

/* Styled Components */
const StyledSortOrders = styled.div`
	.sort-orders-item {
		align-items: center;
		display: flex;
		justify-content: space-between;
		margin-top: 0.75rem;
	}

	.sort-radio {
		border: 1px solid #c4c4c4;
		border-radius: 50%;
		float: right;
		height: 1.25rem;
		position: relative;
		width: 1.25rem;

		&:after {
			border-radius: 50%;
			content: '';
			height: 0.5rem;
			left: 50%;
			position: absolute;
			top: 50%;
			transform: translate(-50%, -50%);
			width: 0.5rem;
		}
	}

	.sort-orders-item.highlighted .sort-radio {
		border: 6px solid #8000ff;
	}
`;

const SortTypeText = styled.span`
	&.sort-type-text {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	}
`;

type Props = {
	filterPage?: boolean;
	onChange?: (sortType: any, sortOrder: any) => void;
	filters?: any;
	productIds?: Array<number>;
};

class SortOrders extends React.Component<Props> {
	constructor(props: Props) {
		super(props);
	}

	onPopularityClicked = () => {
		this.trackSortEvent(SORT_TYPE_LABELS.POPULARITY);
		this.changeFiltersTo(POPULARITY, DESC);
	};

	onRecommendedClicked = () => {
		this.trackSortEvent(SORT_TYPE_LABELS.RECOMMENDED);
		this.changeFiltersTo(null, null);
	};

	onPriceLowToHighClicked = () => {
		this.trackSortEvent(SORT_TYPE_LABELS.PRICE_LOW_TO_HIGH);
		this.changeFiltersTo(PRICE, ASC);
	};

	onPriceHighToLowClicked = () => {
		this.trackSortEvent(SORT_TYPE_LABELS.PRICE_HIGH_TO_LOW);
		this.changeFiltersTo(PRICE, DESC);
	};

	getSortType = () => (this.props as any).filters?.['sort-type'];

	getSortOrder = () => (this.props as any).filters?.['sort-order'];

	changeFiltersTo = (sortType: any, sortOrder: any) => {
		(this.props as any).onChange(sortType, sortOrder);
	};

	isPopularityOrder = () =>
		this.getSortType() === POPULARITY &&
		(!this.getSortOrder() || this.getSortOrder() === DESC);

	isRecommendedOrder = () =>
		!this.getSortType() ||
		(this.getSortType() && this.getSortType() === RECOMMENDED);

	isPriceLowToHighOrder = () =>
		this.getSortType() === PRICE && this.getSortOrder() === ASC;

	isPriceHighToLowOrder = () =>
		this.getSortType() === PRICE && this.getSortOrder() === DESC;

	trackSortEvent = (sortLabel: string) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.CATEGORY_SORTED,
			sortType: EN[sortLabel as keyof typeof EN] || sortLabel, //TODO: change it to static labels for both mweb and dweb
			productList: this.props.productIds || [],
		});
	};

	render() {
		return (
			<StyledSortOrders className='sort-orders'>
				<div
					className={`sort-orders-item ${
						this.isRecommendedOrder() ? 'highlighted' : ''
					}`}
					onClick={this.onRecommendedClicked}
				>
					<SortTypeText className={'sort-type-text'}>
						{strings.CP_PICKED_FOR_YOU}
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
			</StyledSortOrders>
		);
	}
}

export default SortOrders;
