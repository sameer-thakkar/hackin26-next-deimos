import React, { useEffect } from 'react';
import classNames from 'classnames';
/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import usePricingTrimingRule from 'Hooks/usePriceTrimingRule';
import { getPriceFormatWithTrimRule } from 'Utils/currencyUtils';
import { format, getHumanReadableDate } from 'Utils/dateUtils';
import { floorPrice } from 'Utils/gen';
import { getCurrenciesMap } from 'Utils/stateUtils';

/* Colors, Typography */
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const CalendarWrapper = styled.div<{ isSvgCalendar?: boolean }>`
	position: absolute;
	margin-top: 0.25rem;
	background: ${colors.WHITE};
	border: 1px solid ${colors.GREY_DS.G6};
	border-radius: 0.25rem;
	max-height: 16.5rem;
	overflow-y: auto;
	box-shadow: 0px 0px 1px rgba(0, 0, 0, 0.1), 0px 2px 8px rgba(0, 0, 0, 0.1);
	min-width: 15rem;
	width: max-content;
	z-index: 100;
	right: 1.125rem;
	display: flex;
	flex-direction: column;

	-webkit-overflow-scrolling: touch;

	&::-webkit-scrollbar-track {
		background-color: ${colors.GREY_DS.G7};
	}

	&::-webkit-scrollbar {
		width: 0.125rem;
		height: 0.125rem;
	}

	&::-webkit-scrollbar-thumb {
		background-color: ${colors.GREY_DS.G5};
	}

	${({ isSvgCalendar }) =>
		isSvgCalendar
			? `
			width: 100%;
			left: 0;
		`
			: ''}
`;

const SelectedAndHoveredState = css`
	background: ${colors.PURPS_LEVEL[10]};

	.formatted-date {
		color: ${colors.PURPS};
	}

	.price-wrapper {
		.display-price,
		.original-price {
			color: ${colors.PURPS};

			&.min-price {
				background: ${colors.WHITE};
			}
		}

		.original-price {
			&:after {
				border-color: ${colors.PURPS};
			}
		}
	}
`;

const StyledDate = styled.div`
	padding: 0.75rem 0.5rem 0.75rem 0.75rem;
	height: 2.75rem;
	display: flex;
	justify-content: space-between;
	align-items: center;
	cursor: pointer;
	background: ${colors.WHITE};

	.formatted-date {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		color: ${colors.GREY_DS.G2};
	}

	.price-wrapper {
		margin-left: 3rem;

		.original-price {
			${getFontDetailsByLabel(TYPE_LABELS.MISC_TAG_REGULAR)};
			color: ${colors.GREY_DS.G4a};
			position: relative;
			display: inline-flex;

			&:after {
				content: '';
				position: absolute;
				width: 100%;
				top: calc(50% - 0.0313rem);
				border-bottom: 0.0625rem solid ${colors.GREY_DS.G4a};
			}
		}

		.display-price {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
			color: ${colors.GREY_DS.G2};
			margin-left: 0.25rem;

			&.min-price {
				color: ${colors.OKAY_GREEN_DARK_TONE};
				background: ${colors.SOOTHING_GREEN};
				padding: 0 0.0625rem;
				border-radius: 0.125rem;
			}
		}
	}

	&.selected,
	&:hover {
		${SelectedAndHoveredState}
	}
`;

const DateListCalendar = ({
	node,
	selfRef,
	inventoryListsMap,
	medianPrice,
	selectedDate,
	onDateSelected,
	wrapperClass,
	id,
	type,
	sendCalendarOpenedEvent,
	currenciesMap,
	lang = 'en',
	isSvgCalendar = false,
	showOriginalPriceAsPrimary = false,
}: any) => {
	const inventoryMonths = inventoryListsMap.keys();
	const pricingTrimRule = usePricingTrimingRule(
		inventoryListsMap,
		inventoryMonths.next().value,
		inventoryMonths.next().value,
		currenciesMap,
	);
	const getCalendarHTML = () => {
		const invMonths = [...inventoryListsMap.keys()];

		return invMonths.map(month => {
			return inventoryListsMap.get(month).map((invDetails: any) => {
				const { key, date, priceTag } = invDetails;
				const { originalPrice, price, currency } = priceTag;
				const currencyObj = currenciesMap[currency];
				const fullDateAsString = format(date, 'yyyy-mm-dd', true);
				const localeDate = getHumanReadableDate(
					date,
					lang,
					'ddd[,] D MMM YYYY',
				);

				const isMinPriceDate = price <= medianPrice;
				const isSelected = fullDateAsString === selectedDate;
				const cutPrice =
					originalPrice > price ? floorPrice(originalPrice) : null;
				const priceToDisplay = getPriceFormatWithTrimRule(
					showOriginalPriceAsPrimary ? cutPrice : price,
					currencyObj,
					pricingTrimRule,
				);
				return (
					<StyledDate
						className={classNames({ selected: isSelected })}
						key={key}
						onClick={() =>
							onDateSelected(
								fullDateAsString,
								priceTag,
								type,
								false,
								isMinPriceDate,
							)
						}
					>
						<span className='formatted-date'>{localeDate}</span>
						<div className='price-wrapper'>
							{!showOriginalPriceAsPrimary && cutPrice && (
								<span className='original-price'>
									{getPriceFormatWithTrimRule(
										cutPrice,
										currencyObj,
										pricingTrimRule,
									)}
								</span>
							)}
							<span
								className={classNames({
									'display-price': true,
									'min-price':
										isMinPriceDate && priceToDisplay,
								})}
							>
								{priceToDisplay}
							</span>
						</div>
					</StyledDate>
				);
			});
		});
	};

	useEffect(() => {
		(node as any)?.scrollIntoView({
			behavior: 'smooth',
			block: 'center',
		});
	}, [node]);

	useEffect(() => {
		sendCalendarOpenedEvent(id, type);
	}, [id, sendCalendarOpenedEvent, type]);

	return (
		<CalendarWrapper
			isSvgCalendar={isSvgCalendar}
			ref={selfRef}
			className={wrapperClass}
		>
			{getCalendarHTML()}
		</CalendarWrapper>
	);
};

const mapStateToProps = (state: any) => ({
	currenciesMap: getCurrenciesMap(state),
});

const ConnectedDateListCalendar = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) => mapStateToProps(state));
	const dispatch = useAppDispatch();
	return (
		<DateListCalendar {...ownProps} {...stateProps} dispatch={dispatch} />
	);
};

export default ConnectedDateListCalendar;
