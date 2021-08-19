import React from 'react';
import PropTypes from 'prop-types';
import styled, { css } from 'styled-components';

import LSpan from 'Components/common/localizedTags/localizedSpan';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import { formatPrice } from 'Utils/gen';

const selectedAndHoveredDate = css`
	border-radius: 0.8rem;
	background-color: ${colors.BG_PINK};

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
	width: calc(100% / 7);
	height: 4em;
	min-height: 3.1vw;
	box-shadow: none;
	cursor: pointer;
	transition: all 0.6 ease;

	.date-label span {
		font-size: 1.7rem;
		font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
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
	.price {
		color: ${colors.GREY['66']};
		font-size: 1em;
		font-weight: ${fonts.FONT_WEIGHT.NORMAL};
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
				<span>{formatPrice(price, currency)}</span>
			</div>
		) : (
			''
		);
		return isAvailable ? (
			<PriceWrapper>
				<Price className={`${isMinPrice ? 'min-price' : ''}`}>
					<span className='price'>
						{formatPrice(price, currency)}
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
