import React from 'react';
import PropTypes from 'prop-types';
import styled, { css } from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import { connect } from 'react-redux';

/* Utils */
import { formatPrice } from 'Utils/gen';
import { isAlphabeticString } from 'Utils/stringUtils';
import { getCurrenciesMap } from 'Utils/stateUtils';

/* Components */
import LSpan from 'Components/common/localizedTags/localizedSpan';
import Conditional from 'Components/common/conditional';

/* Colors, Labels, Constants */
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
import { strings } from 'Constants/strings';
import { CALENDAR_CONSTS } from 'Constants/constants';
import { PromoIcon } from 'Assets/svg/promoIcon';

const { FADED_DATE_PRICE_LEN } = CALENDAR_CONSTS;

const selectedAndHoveredDate = css`
	border-radius: 0.4rem;
	background-color: ${colors.PURPS_LEVEL[10]};

	.date-label span,
	.price {
		color: ${colors.PURPS};

		&.min-price {
			color: ${colors.PURPS};
			background: ${colors.WHITE};
		}
	}
`;

export const DateBigWrapper = styled.div`
	text-align: center;
	opacity: 1;
	display: flex;
	flex-direction: column;
	width: 6rem;
	height: 6rem;
	box-shadow: none;
	cursor: pointer;
	transition: all 0.6 ease;

	.date-label {
		margin-top: 1.3rem;
		margin-bottom: 0.2rem;
		display: flex;
		flex-direction: row-reverse;
		justify-content: center;
		svg {
			margin-left: 1px;
			height: 10px;
			width: 10px;
		}
	}

	.date-label span {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
		color: ${colors.GREY_DS.G2};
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

	@media (min-width: 768px) {
		&:hover {
			${selectedAndHoveredDate}
		}
	}

	${({ isSvgOrSeatmap }) =>
		isSvgOrSeatmap &&
		`
		width: 8rem;
		height: 8rem;
		margin: 1rem;
		box-shadow: 0 0.5em 1.5em 0 rgb(0 0 0 / 10%);

		.date-label {
			margin-top: 0.8rem;
		}

		.date-label span{
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
		}

		&.empty {
			box-shadow: none;
		}

		&:hover {
			background-color: #f2f2f2;
    		box-shadow: 0 1px 5px 0 rgb(0 0 0 / 30%);

			.date-label span,
			.price {
				color: ${colors.GREY_DS.G2};

				&.min-price {
					color: ${colors.GREY_DS.G2};
				}
			}
		}
	`}

	@media (max-width: 768px) {
		width: 4.8rem;
		height: 5.8rem;

		.date-label {
			margin-top: 1.2rem;

			span {
				${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
			}
		}

		${({ isSvgOrSeatmap }) =>
			isSvgOrSeatmap &&
			`
			width: 14.28571%;
			margin: 0;
			box-shadow: none;
		`}
	}
`;

const PriceWrapper = styled.div`
	width: 100%;
	margin-bottom: 1.3rem;
	.sold-out {
		${getFontDetailsByLabel(TYPE_LABELS.MISC_TAG_REGULAR)};
		color: ${colors.GREY_DS.G4a};
		text-transform: capitalize;
	}

	.cut-price {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
		color: ${colors.GREY_DS.G4};
		text-decoration: line-through;
	}

	${props =>
		props.unavailable &&
		`span {
				display: none;
		
			}`}
`;

const Price = styled.div`
	display: inline-block;
	margin-top: 0.2rem;

	.price {
		${getFontDetailsByLabel(TYPE_LABELS.MISC_TAG_REGULAR)};
		color: ${colors.GREY_DS.G4};
		word-wrap: break-word;
		padding: 0 0.1rem;

		&.min-price {
			color: ${colors.GREEN_3};
			background: ${colors.SOOTHING_GREEN};
			border-radius: 0.2rem;
			padding: 0.1rem;
		}
	}

	.faded-price::after {
		content: attr(faded-chars);
		opacity: 0.4;
	}

	${({ isSvgOrSeatmap }) =>
		isSvgOrSeatmap &&
		`
		.price {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
		}
		`}

	@media (max-width: 768px) {
		.price {
			${getFontDetailsByLabel(TYPE_LABELS.MISC_BADGE_SMALL)};
		}

		.faded-price {
			font-size: 0.9rem;
		}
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
		isSvgOrSeatMap: PropTypes.bool,
		fullDate: PropTypes.string,
		selectedDate: PropTypes.string,
		hidePrice: PropTypes.bool,
		currenciesMap: PropTypes.object,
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
			isSvgOrSeatmap,
			currenciesMap,
		} = this.props;
		const currencyObj = currenciesMap[currency];

		const cutPriceDiv = cutPrice ? (
			<div className='cut-price-wrapper'>
				<span className='cut-price'>
					{formatPrice(cutPrice, currencyObj, true)}
				</span>
			</div>
		) : (
			''
		);

		const getFadedChars = price =>
			price.length === FADED_DATE_PRICE_LEN
				? price.slice(FADED_DATE_PRICE_LEN - 1, priceLength)
				: '';

		let priceWithCurrency = '';
		const priceAsString = price ? String(price) : '';
		const priceLength = priceAsString.length;

		if (currencyObj) {
			const { localSymbol } = currencyObj;
			let space = '';
			if (isAlphabeticString(localSymbol)) space = ' ';
			priceWithCurrency = `${localSymbol}${space}${priceAsString}`;
		}

		return isAvailable ? (
			<PriceWrapper>
				<Price isSvgOrSeatmap={isSvgOrSeatmap}>
					<span
						className={`price ${isMinPrice ? 'min-price' : ''} ${
							priceLength === FADED_DATE_PRICE_LEN &&
							!isSvgOrSeatmap
								? 'faded-price'
								: ''
						}`}
						faded-chars={getFadedChars(priceAsString)}
					>
						{priceWithCurrency.length > 6 &&
						priceLength < FADED_DATE_PRICE_LEN &&
						!isSvgOrSeatmap
							? price
							: priceLength === FADED_DATE_PRICE_LEN &&
							  !isSvgOrSeatmap
							? priceAsString.slice(0, FADED_DATE_PRICE_LEN - 1)
							: formatPrice(price, currencyObj, true)}
					</span>
				</Price>
				{cutPriceDiv}
			</PriceWrapper>
		) : (
			<PriceWrapper unavailable={!isAvailable}>
				<span className='sold-out'>
					{strings.CMN_SOLD_OUT.toLowerCase()}
				</span>
			</PriceWrapper>
		);
	};

	render() {
		const {
			dateAsString,
			isEmpty,
			isAvailable,
			selectedDate,
			fullDate,
			hidePrice,
			isSvgOrSeatmap,
			hasDiscount,
		} = this.props;

		const selected = fullDate === selectedDate;
		return isEmpty ? (
			<DateBigWrapper
				isSvgOrSeatmap={isSvgOrSeatmap}
				className={`empty`}
			/>
		) : (
			<DateBigWrapper
				isSvgOrSeatmap={isSvgOrSeatmap}
				className={`${isAvailable ? '' : 'unavailable'} ${
					selected ? 'selected-date' : ''
				} `}
				onClick={this.onClick}
			>
				<div className='date-label'>
					<Conditional if={hasDiscount && isAvailable}>
						<span className='promo-icon'>
							<PromoIcon />
						</span>
					</Conditional>
					<LSpan>{dateAsString}</LSpan>
				</div>
				<Conditional if={!hidePrice}>{this.getPriceDiv()}</Conditional>
			</DateBigWrapper>
		);
	}
}

const mapStateToProps = state => ({
	currenciesMap: getCurrenciesMap(state),
});

export default connect(mapStateToProps)(DateBig);
