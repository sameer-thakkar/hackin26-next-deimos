import React from 'react';
import PropTypes from 'prop-types';
import styled, { css } from 'styled-components';

import LSpan from 'Components/common/localizedTags/localizedSpan';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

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
		cutPriceAsString: PropTypes.string,
		priceAsString: PropTypes.string,
		isAvailable: PropTypes.bool.isRequired,
		isEmpty: PropTypes.bool.isRequired,
		isMinPrice: PropTypes.bool,
		localSymbol: PropTypes.string,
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
			priceAsString,
			cutPriceAsString,
			isAvailable,
			localSymbol,
			isMinPrice,
		} = this.props;
		const hasLocalSymbol = !!(localSymbol && localSymbol.length === 1);
		const cutPriceDiv = cutPriceAsString ? (
			<div className='cut-price'>
				<span>{`${
					hasLocalSymbol ? localSymbol : ''
				}${cutPriceAsString}`}</span>
			</div>
		) : (
			''
		);
		return isAvailable ? (
			<PriceWrapper>
				<Price className={`${isMinPrice ? 'min-price' : ''}`}>
					<span className='price'>{`${
						hasLocalSymbol ? localSymbol : ''
					}${priceAsString}`}</span>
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
