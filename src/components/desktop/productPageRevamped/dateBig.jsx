import React from 'react';
import PropTypes from 'prop-types';
import styled, { css } from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

import LSpan from 'Components/common/localizedTags/localizedSpan';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import { formatPrice } from 'Utils/gen';
import TYPE_LABELS from 'Static/typography/labels';

const selectedAndHoveredDate = css`
	border-radius: 0.8rem;
	background-color: ${colors.PALE_PINK};

	.date-label span,
	.price {
		color: ${colors.PINK};
	}
`;

export const DateBigWrapper = styled.div`
	text-align: center;
	opacity: 1;
	display: flex;
	flex-direction: column;
	justify-content: center;
	width: calc(100% / 7);
	height: 4em;
	min-height: 3.1vw;
	box-shadow: none;
	cursor: pointer;
	transition: all 0.6 ease;

	.date-label span {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
		color: ${colors.CHARCOAL};
	}

	&:hover {
		${selectedAndHoveredDate}
	}

	${props =>
		props.isSeatMap &&
		`justify-content: center;
    margin-bottom: 0.5rem;`}

	&.empty {
		pointer-events: none;
		outline: none;
		border: none;
		cursor: auto;
	}
	&.unavailable {
		pointer-events: none;
		cursor: auto;
		.date-label span {
			color: ${colors.GREY.C4};
		}
	}
	&.selected-date {
		${selectedAndHoveredDate}
	}
`;

const PriceWrapper = styled.div`
	width: 100%;
	/* margin-top: -0.2em; */

	${props =>
		props.unavailable &&
		`span {
				display: none;
		
			}`}
`;

const Price = styled.div`
	display: inline-block;
	margin-top: 0.4rem;
	.price {
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
		letter-spacing: 0.02em;
		word-wrap: break-word;
	}
`;

class DateBig extends React.Component {
	static propTypes = {
		dateAsString: PropTypes.string,
		cutPrice: PropTypes.number,
		price: PropTypes.number,
		isAvailable: PropTypes.bool,
		isEmpty: PropTypes.bool,
		isMinPrice: PropTypes.bool,
		currency: PropTypes.object,
		onClick: PropTypes.func,
		isSeatMap: PropTypes.bool,
		fullDate: PropTypes.string,
		selectedDate: PropTypes.string,
	};

	onClick = () => {
		const { onClick } = this.props;
		if (onClick) onClick();
	};

	getPriceDiv = () => {
		const {
			price,
			cutPrice,
			isAvailable,
			currency,
			isMinPrice,
		} = this.props;
		const cutPriceDiv = cutPrice ? (
			<div className='cut-price'>
				<span>{formatPrice(price, currency, true)}</span>
			</div>
		) : (
			''
		);
		return isAvailable ? (
			<PriceWrapper>
				<Price className={`${isMinPrice ? 'min-price' : ''}`}>
					<span className='price'>
						{formatPrice(price, currency, true)}
					</span>
				</Price>
				{cutPriceDiv}
			</PriceWrapper>
		) : (
			<PriceWrapper unavailable={!isAvailable}>
				<span>Unavailable</span>
			</PriceWrapper>
		);
	};

	render() {
		const {
			dateAsString,
			isEmpty,
			isAvailable,
			isSeatMap,
			selectedDate,
			fullDate,
		} = this.props;
		const selected = fullDate === selectedDate;
		return isEmpty ? (
			<DateBigWrapper isSeatMap={isSeatMap} className={`empty`} />
		) : (
			<DateBigWrapper
				isSeatMap={isSeatMap}
				className={`${isAvailable ? '' : 'unavailable'} ${
					isSeatMap && selected ? 'selected-date' : ''
				} `}
				onClick={this.onClick}
			>
				<div className='date-label'>
					<LSpan>{dateAsString}</LSpan>
				</div>
				{this.getPriceDiv()}
			</DateBigWrapper>
		);
	}
}

export default DateBig;
