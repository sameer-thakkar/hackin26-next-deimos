import React from 'react';
import { connect } from 'react-redux';
import classNames from 'classnames';
import styled, { css } from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { PromoIcon } from 'Assets/svg/promoIcon';

import { formatPrice } from 'Utils/gen';
import { getCurrenciesMap } from 'Utils/stateUtils';
import { isAlphabeticString } from 'Utils/stringUtils';

import { CALENDAR_CONSTS } from 'Constants/constants';
import { strings } from 'Constants/strings';

/* Colors, Labels, Constants */
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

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
		(props as any).isSeatMap &&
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

	${({
		// @ts-expect-error TS(2339): Property 'isSvgOrSeatmap' does not exist on type '... Remove this comment to see the full error message
		isSvgOrSeatmap,
	}) =>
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

		${({
			// @ts-expect-error TS(2339): Property 'isSvgOrSeatmap' does not exist on type '... Remove this comment to see the full error message
			isSvgOrSeatmap,
		}) =>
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
		(props as any).unavailable &&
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
			color: ${colors.OKAY_GREEN_DARK_TONE};
			background: ${colors.SOOTHING_GREEN};
			border-radius: 0.2rem;
			padding: 0.1rem;
		}
	}

	.faded-price::after {
		content: attr(faded-chars);
		opacity: 0.4;
	}

	${({
		// @ts-expect-error TS(2339): Property 'isSvgOrSeatmap' does not exist on type '... Remove this comment to see the full error message
		isSvgOrSeatmap,
	}) =>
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

interface DateBigProps {
	dateAsString?: string;
	cutPrice?: number;
	price?: number;
	isAvailable?: boolean;
	isEmpty?: boolean;
	isMinPrice?: boolean;
	currency?: any;
	onClick?: (...args: any[]) => any;
	isSvgOrSeatMap?: boolean;
	fullDate?: string;
	selectedDate?: string;
	hidePrice?: boolean;
	highlightSelectedDate?: boolean;
	currenciesMap?: any;
}

class DateBig extends React.Component<DateBigProps, {}> {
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
			// @ts-expect-error TS(2339): Property 'isSvgOrSeatmap' does not exist on type '... Remove this comment to see the full error message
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

		const getFadedChars = (price: any) =>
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
				{/* @ts-expect-error TS(2769): No overload matches this call. */}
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
			// @ts-expect-error TS(2769): No overload matches this call.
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
			// @ts-expect-error TS(2339): Property 'isSvgOrSeatmap' does not exist on type '... Remove this comment to see the full error message
			isSvgOrSeatmap,
			// @ts-expect-error TS(2339): Property 'hasDiscount' does not exist on type 'Rea... Remove this comment to see the full error message
			hasDiscount,
			highlightSelectedDate = true,
		} = this.props;

		const selected = fullDate === selectedDate;
		return isEmpty ? (
			<DateBigWrapper
				// @ts-expect-error TS(2769): No overload matches this call.
				isSvgOrSeatmap={isSvgOrSeatmap}
				className={`empty`}
			/>
		) : (
			<DateBigWrapper
				// @ts-expect-error TS(2769): No overload matches this call.
				isSvgOrSeatmap={isSvgOrSeatmap}
				className={classNames({
					unavailable: !isAvailable,
					'selected-date': highlightSelectedDate && selected,
				})}
				aria-label={dateAsString}
				role='button'
				aria-hidden={!isAvailable}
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

const mapStateToProps = (state: any) => ({
	currenciesMap: getCurrenciesMap(state),
});

export default connect(mapStateToProps)(DateBig);
