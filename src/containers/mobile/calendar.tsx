import { Fragment, useEffect, useState } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Text } from '@headout/eevee';
import { Conditional } from '@headout/espeon/components/common/Conditional';
import ZapFilled from '@headout/onix/web/ui/fill/ZapFilled';
import SvgInfoCircle from '@headout/onix/web/ui/stroke/InfoCircle';
import { css } from '@headout/pixie/css';

import DateBig from 'Containers/common/dateBig';

import LSpan from 'Components/common/localizedTags/localizedSpan';
import DummyCalendar from 'Components/mobile/dummyCalendar';

import { CalendarNewSvg } from 'Assets/svg/calendar';
import { PromoIcon } from 'Assets/svg/promoIcon';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import usePricingTrimingRule from 'Hooks/usePriceTrimingRule';
import { getPriceFormatWithTrimRule } from 'Utils/currencyUtils';
import { format } from 'Utils/dateUtils';
import dayjs from 'Utils/dayjsUtil';
import { isLttCollectionId } from 'Utils/productUtils';
import {
	hideScarcityBoosters,
	isCalendarDateScarce,
	isSomeCalendarDateScarce,
} from 'Utils/scarcityBoosters/common';
import { getCurrenciesMap, getProduct } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { BOOKING_FLOW_TYPE, CALENDAR_CONSTS } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const { CAL_TYPES, MONTHS_FIRST_INDEX, MONTHS_LAST_INDEX, TOTAL_WEEK_DAYS } =
	CALENDAR_CONSTS;

const CalendarWrapperContainer = styled.div<{
	isLtt?: boolean;
	isSvg?: boolean;
	isStaticPositioned?: boolean;
	showOverlay?: boolean;
	animateOpening?: boolean;
	animateClosing?: boolean;
	close?: boolean;
	isSeatmap?: boolean;
	showRawCalendar?: boolean;
}>`
	${({ isStaticPositioned }) =>
		!isStaticPositioned &&
		`position: fixed;
		z-index: 300000;
		bottom: 0;
		top: 0;
		left: 0;
	`}
	background: ${({ showOverlay }) => showOverlay && `#44444480`};

	width: 100%;

	.calendar-wrapper {
		@keyframes openAnimation {
			from {
				transform: translateY(100vh);
			}
			to {
				transform: translateY(0);
			}
		}

		@keyframes closeAnimation {
			from {
				transform: translateY(0);
			}
			to {
				transform: translateY(100vh);
			}
		}

		animation: ${({
			animateOpening,
			animateClosing,
			close,
			showRawCalendar,
		}) => {
			if (showRawCalendar) return 'none';
			if (close && animateClosing)
				return `closeAnimation 350ms cubic-bezier(0.7, 0, 0.3, 1) forwards`;
			if (animateOpening)
				return `openAnimation 350ms cubic-bezier(0.7, 0, 0.3, 1) forwards`;
		}};

		${({ isStaticPositioned, isLtt }) =>
			!isStaticPositioned &&
			`height: ${isLtt ? 'calc(100% - 16px)' : '76vh'};
		position: fixed;
		bottom: 0;

		overflow-y: scroll;
		overflow-x: hidden;
		`}
		max-height: 85vh;
		height: ${({ isSeatmap }) => (isSeatmap ? '76vh' : '')};
		height: ${({ isSeatmap }) =>
			isSeatmap ? 'calc( var(--1dvh , 1vh) * 85)' : ''};
		height: ${({ isSeatmap }) => (isSeatmap ? '85dvh' : '')};
		width: 100%;
		background: ${colors.WHITE};
		border-radius: 1.25rem 1.25rem 0 0;
		box-shadow: 0px 0px 1px rgba(0, 0, 0, 0.1),
			0px 2px 8px rgba(0, 0, 0, 0.1);
	}

	${({ isSvg }) =>
		isSvg &&
		`
        top: 3.5rem;

        .calendar-wrapper {
            top: 3.5rem;
            height: calc(100% - 3.5rem);
            max-height: none;
            box-shadow: none;
            border-radius: 0;
            border: none;
        }
    `}
`;

const CalendarContainer = styled.div`
	display: flex;
	flex-direction: column;
	align-items: center;
`;

const DayListContainer = styled.div`
	width: 100%;
	position: sticky;
	top: 0;
	z-index: 1;

	.day-list {
		display: flex;
		justify-content: space-between;
		padding: 1rem 1.25rem 0.5rem;
		background: ${colors.GREY_DS.G8};
		border-radius: 1.25rem 1.25rem 0 0;

		.day-wrapper span {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};

			display: flex;
			justify-content: center;
			width: 3rem;
			display: inline-flex;
			color: ${colors.GREY_DS.G4};
		}
	}
`;

const CalendarBody = styled.div`
	margin-bottom: 5.5rem;
	width: 100%;
`;

const MonthWrapper = styled.div`
	margin: 2rem 1.25rem 0;
`;

const MonthTitle = styled.div`
	margin: 0 0 1.5rem 0.3125rem;

	.monthName {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${colors.GREY_DS.G3};
		display: block;
		width: 100%;
		overflow: hidden;
		position: relative;
		font-weight: 400;
		text-align: left;

		&:after {
			content: '';
			position: absolute;
			bottom: 0.3125rem;
			margin-left: 1rem;
			width: 100%;
			border-bottom: 1px solid ${colors.GREY_DS.G6};
		}
	}
`;

const DatePicker = styled.div`
	display: grid;
	grid-template-columns: repeat(7, auto);
	justify-content: space-between;
	width: 100%;
`;

const DateWrapper = styled.div`
	.day-name {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${colors.GREY_DS.G4};
		margin-bottom: 0.5rem;
		width: 3rem;
		display: flex;
		justify-content: center;
	}
`;

const LimitedDatesStrip = styled.div`
	position: sticky;
	top: 0;
	z-index: 1;
	width: 100%;

	.limited-dates-text {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
		color: ${colors.PEACHY_ORANGE};
		display: block;
		padding: 0.75rem 0;
		text-align: center;
		background: ${colors.PALE_YELLOW};
		border-radius: 0.5rem 0.5rem 0 0;
	}
`;

const NoEarlyDatesStrip = styled.div`
	background: ${colors.PALE_YELLOW};
	width: 21rem;
	border-radius: 0.25rem;
	margin: 1rem auto 1.5rem;
	display: flex;
	padding: 0.5rem 0;
	justify-content: center;
	align-items: center;

	svg {
		margin-right: 0.25rem;
	}

	.no-earlier-dates {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
		color: ${colors.PEACHY_ORANGE};
	}
`;

const StyledFootNote = styled.div`
	padding: 1.1875rem 1.5rem 1.25rem;
	background: ${colors.WHITE};
	border-top: 1px solid ${colors.GREY.F0};
	display: flex;
	justify-content: start;
	position: sticky;
	bottom: 0;
	width: 100%;

	svg {
		g {
			stroke: ${colors.GREY.F0};
		}
	}

	.calendar-footnote {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
		color: var(--colors-core-grey-800);
		display: flex;
		flex-direction: row;
		gap: 0.75rem;

		span {
			display: flex;
			align-items: center;
			background-color: ${colors.GREY_DS.G8};
			padding: 0.4375rem 0.375rem 0.375rem 0.375rem;
			border-radius: 0.375rem;
			gap: 0.25rem;
		}

		.scarcity-legend {
			background-color: var(--colors-core-candy-100);
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
			svg {
				margin-top: 2px;
			}
		}
	}
`;

type CalendarInventoryItem = {
	isDummy: boolean;
	isEmpty: boolean;
	isAvailable: boolean;
	date: string | null;
	day: string | null;
	priceTag: unknown;
	key: string | number;
};

/**
 * Strips leading all-unavailable 7-day rows from the first month's inventory,
 * then pads the remaining items to a full row of 7 with empty placeholder cells.
 * This keeps the calendar grid aligned with the Mon–Sun day-of-week headers.
 * A fresh array is always returned to avoid mutating the original prop.
 *
 * @param invs - Inventory items for the first calendar month, sourced from `inventoryListsMap`.
 * @returns A new array with leading unavailable rows removed and trailing empty cells appended.
 */
export function processFirstMonthInventory(
	invs: CalendarInventoryItem[],
): CalendarInventoryItem[] {
	let result = invs;
	let i = 0,
		count = 0;
	while (i < result.length) {
		if (!result[i].isAvailable) count++;
		if ((i + 1) % TOTAL_WEEK_DAYS === 0) {
			if (count === TOTAL_WEEK_DAYS) {
				// Whole row is unavailable — drop it and restart
				count = 0;
				i = -1;
				result = result.slice(TOTAL_WEEK_DAYS);
			} else {
				// Row has at least one available date — keep the rest
				break;
			}
		}
		i++;
	}
	// Pad the final partial row so the grid doesn't collapse mid-week
	const remainder = result.length % TOTAL_WEEK_DAYS;
	if (remainder > 0 && result.length < TOTAL_WEEK_DAYS) {
		const paddingCount = TOTAL_WEEK_DAYS - remainder;
		const padding = Array.from({ length: paddingCount }, (_, j) => ({
			isDummy: false,
			isEmpty: true,
			isAvailable: false,
			date: null,
			day: null,
			priceTag: null,
			key: `empty-pad-${j}`,
		}));
		result = [...result, ...padding];
	}
	return result;
}

const Calendar = ({
	selfRef,
	product,
	inventoryListsMap,
	medianPrice,
	selectedDate,
	onDateSelected,
	wrapperClass,
	type,
	hidePrice,
	sendCalendarOpenedEvent,
	id,
	isSvg,
	isStaticPositioned,
	inventoryMap,
	afterDateChange,
	isCalendarClosing,
	showOverlay = true,
	animateOpening = true,
	animateClosing = true,
	highlightSelectedDate = true,
	showOriginalPriceAsPrimary = false,
	currenciesMap,
	showRawCalendar = false,
}: any) => {
	const intl = useIntlAdapter();
	const [truncatedInvListsMap, setTruncatedInvListsMap] = useState(new Map());
	const inventoryMonths = truncatedInvListsMap.keys();
	const trimRule = usePricingTrimingRule(
		truncatedInvListsMap,
		inventoryMonths.next().value,
		inventoryMonths.next().value,
		currenciesMap,
	);

	const isSeatmap = product?.flowType === BOOKING_FLOW_TYPE.SEATMAP;
	const isLtt = isLttCollectionId(product);
	const shouldShowScarcityBooster =
		!hideScarcityBoosters(id) && isSomeCalendarDateScarce(inventoryMap);

	const toggleBodyOverflow = (overflow: any) => {
		if (window?.document?.body)
			if (!overflow) {
				window?.document?.body?.classList?.add('overflow-hidden');
			} else if (overflow) {
				window?.document?.body?.classList?.remove('overflow-hidden');
			}
	};

	useEffect(() => {
		toggleBodyOverflow(false);
		return () => toggleBodyOverflow(true);
	}, []);

	const getDaysDiv = () => {
		const dayInitials = dayjs.weekdaysShort();
		const divArray = dayInitials.map((day, index) => (
			<div className='day-wrapper' key={index}>
				<LSpan>{day}</LSpan>
			</div>
		));
		return (
			<DayListContainer>
				<div className='day-list'>{divArray}</div>
			</DayListContainer>
		);
	};

	const getLimitedDatesStrip = () => (
		<LimitedDatesStrip>
			<LSpan className='limited-dates-text'>
				{intl.t('LIMITED_DATES_AVAILABLE')}
			</LSpan>
		</LimitedDatesStrip>
	);

	const getFootNote = () => {
		const {
			currency: { code: currencyCode },
		} = product;
		const symbol = currenciesMap?.[currencyCode]?.localSymbol;
		let showDiscountsLegend =
			Object.values(inventoryMap).some(
				// @ts-expect-error TS(2345): Argument of type '({ discountAvailable }: { discou... Remove this comment to see the full error message
				({ discountAvailable }) => discountAvailable,
			) && isSeatmap;

		return (
			<StyledFootNote>
				<span className='calendar-footnote'>
					{showDiscountsLegend && (
						<span className='promo-legend'>
							<PromoIcon />
							<Text
								textStyle='ui.label.small.heavy'
								color='core.grey.800'
								className={css({
									marginLeft: '3px',
								})}
							>
								{intl.t('DISCOUNTED_SEATS_AVAILABLE')}
							</Text>
						</span>
					)}
					<span
						className={css({
							display: 'flex',
							alignItems: 'center',
							gap: 'space.4',
						})}
					>
						<SvgInfoCircle
							width={14}
							height={14}
							color='core.grey.800'
						/>
						<Text
							textStyle='ui.label.small.heavy'
							color='core.grey.800'
						>
							{intl.formatMessage(
								'HORIZONTAL_DATE_LIST.FOOTNOTE',
								`${currencyCode} (${symbol})`,
							)}
						</Text>
					</span>
					<Conditional if={shouldShowScarcityBooster}>
						<span className='scarcity-legend'>
							<ZapFilled
								width={12}
								height={12}
								color={colors.CANDY_1}
							/>
							{intl.t(
								'SCARCITY_BOOSTERS.LIKELY_TO_SELL_OUT.SELLING_OUT_FAST',
							)}
						</span>
					</Conditional>
				</span>
			</StyledFootNote>
		);
	};

	const getNoEarlyDatesStrip = (month: any, index: any) => {
		let isUpcoming = false,
			firstMonth = null,
			secondMonth = null;
		const monthsList = dayjs.months().map(x => x.toLowerCase());
		const monthsShortList = dayjs.monthsShort();
		let prevIndex,
			nextIndex,
			rangeStr = '';

		const getMonthInLowerCase = (monthTitle: any) =>
			monthTitle.split(' ')[0].toLowerCase();

		// @ts-expect-error TS(2531): Object is possibly 'null'.
		const invMonths = [...truncatedInvListsMap.keys()];
		const currentMonth = new Date().getMonth() - 1;
		prevIndex =
			index === 0
				? currentMonth
				: monthsList.indexOf(getMonthInLowerCase(invMonths[index - 1]));
		nextIndex = monthsList.indexOf(getMonthInLowerCase(month));

		const diff =
			nextIndex > prevIndex
				? nextIndex - prevIndex - 1
				: MONTHS_LAST_INDEX - prevIndex + nextIndex;

		/**
		 * If we have diff between the two months =>
		 * 1. diff === 1 => Show dates not available in `firstMonth`
		 * 2. Else (diff > 1) => Show dates not available in `firstMonth - secondMonth`, for eg: Feb-Mar
		 */
		if (diff) {
			isUpcoming = true;
			firstMonth =
				monthsShortList[
					prevIndex < MONTHS_LAST_INDEX
						? prevIndex + 1
						: MONTHS_FIRST_INDEX
				];
			secondMonth =
				diff > 1
					? monthsShortList[
							nextIndex !== MONTHS_FIRST_INDEX
								? nextIndex - 1
								: MONTHS_LAST_INDEX
					  ]
					: null;
			rangeStr =
				diff > 1 ? `${firstMonth}-${secondMonth}` : `${firstMonth}`;
		}

		return (
			<>
				{isUpcoming && (
					<NoEarlyDatesStrip>
						<CalendarNewSvg />
						<LSpan className='no-earlier-dates'>
							{intl.formatMessage(
								diff > 1
									? 'UPCOMING_MONTHS_STRIP'
									: 'UPCOMING_MONTHS_STRIP_SINGLE_MONTH',
								rangeStr,
							)}
						</LSpan>
					</NoEarlyDatesStrip>
				)}
			</>
		);
	};

	const getDateComponents = (month: any) => (
		<DatePicker>
			{/* @ts-expect-error TS(2531): Object is possibly 'null'. */}
			{truncatedInvListsMap.get(month).map(invDetails => {
				const { priceTag, date } = invDetails;
				const inventory = inventoryMap[date];
				const showScarcity =
					shouldShowScarcityBooster &&
					isCalendarDateScarce(inventory);
				const { listingPrice, retailPrice, discountAvailable } =
					inventory ?? {};

				const dateAsString = String(new Date(date).getUTCDate());
				const selectedDateAsString = String(selectedDate);
				const fullDateAsString = format(date, 'yyyy-mm-dd', true);
				let displayPrice,
					isMinPriceDate = false;
				const hasDiscount =
					isSeatmap &&
					(retailPrice > listingPrice || discountAvailable);
				if (priceTag) {
					const { price, currency, originalPrice } = priceTag;
					displayPrice = getPriceFormatWithTrimRule(
						showOriginalPriceAsPrimary ? originalPrice : price,
						currenciesMap[currency],
						trimRule,
					);
					isMinPriceDate =
						(showOriginalPriceAsPrimary ? originalPrice : price) <=
						medianPrice;
				}

				const handleDateSelect = () => {
					onDateSelected(
						fullDateAsString,
						priceTag,
						type,
						isMinPriceDate,
					);
					afterDateChange?.();
				};

				return (
					<DateWrapper key={invDetails.key}>
						{type === CAL_TYPES.SEVEN_DAY_CALENDAR && (
							<LSpan className='day-name'>{invDetails.day}</LSpan>
						)}
						<DateBig
							highlightSelectedDate={highlightSelectedDate}
							isAvailable={invDetails.isAvailable}
							isEmpty={invDetails.isEmpty}
							dateAsString={dateAsString}
							price={displayPrice}
							// @ts-expect-error TS(2322): Type 'any' is not assignable to type 'never'.
							medianPrice={medianPrice}
							unavailableText={''}
							fullDate={fullDateAsString}
							isMinPrice={isMinPriceDate}
							onClick={handleDateSelect}
							selectedDate={selectedDateAsString}
							hidePrice={hidePrice}
							hasDiscount={hasDiscount}
							showScarcity={showScarcity}
						/>
					</DateWrapper>
				);
			})}
		</DatePicker>
	);

	const getCalendarHTML = () => {
		// @ts-expect-error TS(2531): Object is possibly 'null'.
		const months = [...truncatedInvListsMap.keys()];
		return (
			<CalendarContainer>
				{type === CAL_TYPES.REGULAR_CALENDAR
					? getDaysDiv()
					: getLimitedDatesStrip()}
				<CalendarBody>
					{months.map((month, index) => (
						<Fragment key={index}>
							{type === CAL_TYPES.REGULAR_CALENDAR &&
								getNoEarlyDatesStrip(month, index)}
							<MonthWrapper>
								<MonthTitle>
									<LSpan className='monthName'>{month}</LSpan>
								</MonthTitle>
								{getDateComponents(month)}
							</MonthWrapper>
						</Fragment>
					))}
				</CalendarBody>
				{getFootNote()}
			</CalendarContainer>
		);
	};

	useEffect(() => {
		const invListsMap = new Map(inventoryListsMap);
		// @ts-expect-error TS(2802): Type 'IterableIterator<unknown>' can only be itera... Remove this comment to see the full error message
		const months = [...invListsMap.keys()];
		// Logic for truncated calendars
		if (type === CAL_TYPES.REGULAR_CALENDAR && months.length >= 1) {
			invListsMap.set(
				months[0],
				processFirstMonthInventory(
					invListsMap.get(months[0]) as CalendarInventoryItem[],
				),
			);
		}
		setTruncatedInvListsMap(invListsMap);
	}, [inventoryListsMap, type]);

	useEffect(() => {
		sendCalendarOpenedEvent(id, type);
	}, [id, sendCalendarOpenedEvent, type]);

	// This effect is used to scroll to the month of a selected date instantly
	// when the calendar is opened (but not when closing)
	useEffect(() => {
		if (
			selectedDate &&
			truncatedInvListsMap.size > 0 &&
			!isCalendarClosing
		) {
			const selectedDateElement =
				document.querySelector('.selected-date');
			if (selectedDateElement) {
				const monthWrapper = selectedDateElement.closest(
					'[class*="MonthWrapper"]',
				);

				if (monthWrapper) {
					const scrollContainer =
						monthWrapper.closest('.calendar-wrapper');
					if (scrollContainer) {
						const containerRect =
							scrollContainer.getBoundingClientRect();
						const monthRect = monthWrapper.getBoundingClientRect();

						const marginOffset = 80;
						const scrollTop =
							scrollContainer.scrollTop +
							(monthRect.top - containerRect.top) -
							marginOffset;

						scrollContainer.scrollTo({
							top: scrollTop,
							behavior: 'instant',
						});
					}
				}
			}
		}
	}, [selectedDate, truncatedInvListsMap, isCalendarClosing]);

	if (!truncatedInvListsMap) {
		return (
			<DummyCalendar
				type={type}
				isSvg={isSvg}
				wrapperClass={wrapperClass}
				selfRef={selfRef}
			/>
		);
	}

	if (showRawCalendar) return <div>{getCalendarHTML()}</div>;

	return (
		<CalendarWrapperContainer
			className={wrapperClass}
			isSvg={isSvg}
			isStaticPositioned={isStaticPositioned}
			isLtt={isLtt}
			isSeatmap={isSeatmap}
			showOverlay={showOverlay}
			animateOpening={animateOpening}
			animateClosing={animateClosing}
			close={isCalendarClosing}
			showRawCalendar={showRawCalendar}
		>
			<div ref={selfRef} className='calendar-wrapper'>
				{getCalendarHTML()}
			</div>
		</CalendarWrapperContainer>
	);
};

const mapStateToProps = (state: any, ownProps: any) => ({
	product: getProduct(state, ownProps.id),
	currenciesMap: getCurrenciesMap(state),
});

const ConnectedCalendar = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, ownProps),
	);
	const dispatch = useAppDispatch();
	return <Calendar {...ownProps} {...stateProps} dispatch={dispatch} />;
};

export default ConnectedCalendar;
