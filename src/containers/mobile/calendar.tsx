import React, { Fragment, useEffect, useState } from 'react';
import { connect } from 'react-redux';
import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import DateBig from 'Containers/common/dateBig';

import LSpan from 'Components/common/localizedTags/localizedSpan';
import DummyCalendar from 'Components/mobile/dummyCalendar';

import { CalendarNewSvg } from 'Assets/svg/calendar';
import { InfoIcon } from 'Assets/svg/infoIcon';
import { PromoIcon } from 'Assets/svg/promoIcon';

import { format } from 'Utils/dateUtils';
import dayjs from 'Utils/dayjsUtil';
import { floorPrice } from 'Utils/gen';
import { getProduct } from 'Utils/stateUtils';

import { BOOKING_FLOW_TYPE, CALENDAR_CONSTS } from 'Constants/constants';
/* colors, typographies, constants */
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const {
	CAL_TYPES,
	FADED_DATE_PRICE_LEN,
	MONTHS_FIRST_INDEX,
	MONTHS_LAST_INDEX,
	TOTAL_WEEK_DAYS,
} = CALENDAR_CONSTS;

const CalendarWrapperContainer = styled.div<{
	isLtt?: boolean;
	isStaticPositioned?: boolean;
	showOverlay?: boolean;
	animateOpening?: boolean;
	animateClosing?: boolean;
	close?: boolean;
	isSeatmap?: boolean;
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

		animation: ${({ animateOpening, animateClosing, close }) => {
			if (close && animateClosing)
				return `closeAnimation 250ms cubic-bezier(0.7,0,1,1) forwards`;
			if (animateOpening)
				return `openAnimation 400ms cubic-bezier(0.7,0,0.3,1) forwards`;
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
		border-radius: 2rem 2rem 0 0;
		box-shadow: 0px 0px 1px rgba(0, 0, 0, 0.1),
			0px 2px 8px rgba(0, 0, 0, 0.1);
	}

	${({
		// @ts-expect-error TS(2339): Property 'isSvg' does not exist on type 'Pick<Deta... Remove this comment to see the full error message
		isSvg,
	}) =>
		isSvg &&
		`
		top: 5.6rem;

		.calendar-wrapper {
			top: 5.6rem;
			height: calc(100% - 5.6rem);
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
		justify-content: center;
		padding: 1.6rem 2rem 0.8rem;
		background: ${colors.GREY_DS.G8};
		border-radius: 2rem 2rem 0 0;

		.day-wrapper span {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};

			display: flex;
			justify-content: center;
			width: 4.8rem;
			display: inline-flex;
			color: ${colors.GREY_DS.G4};
		}
	}
`;

const CalendarBody = styled.div`
	margin-bottom: 8.8rem;
`;

const MonthWrapper = styled.div`
	margin: 3.2rem 2rem 0;
`;

const MonthTitle = styled.div`
	margin: 0 0 2.4rem 0.5rem;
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
			bottom: 0.5rem;
			margin-left: 1.6rem;
			width: 100%;
			border-bottom: 1px solid ${colors.GREY_DS.G6};
		}
	}
`;

const DatePicker = styled.div`
	display: flex;
	flex-flow: row wrap;
	width: 33.6rem;
`;

const DateWrapper = styled.div`
	.day-name {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${colors.GREY_DS.G4};
		margin-bottom: 0.8rem;
		width: 4.8rem;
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
		padding: 1.2rem 0;
		text-align: center;
		background: ${colors.PALE_YELLOW};
		border-radius: 0.8rem 0.8rem 0 0;
	}
`;

const NoEarlyDatesStrip = styled.div`
	background: ${colors.PALE_YELLOW};
	width: 33.6rem;
	border-radius: 0.4rem;
	margin: 1.6rem auto 2.4rem;
	display: flex;
	padding: 0.8rem 0;
	justify-content: center;
	align-items: center;

	svg {
		margin-right: 0.4rem;
	}

	.no-earlier-dates {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
		color: ${colors.PEACHY_ORANGE};
	}
`;

const StyledFootNote = styled.div`
	padding: 1.9rem 2.4rem 2rem;
	background: ${colors.GREY_DS.G7};
	display: flex;
	justify-content: start;
	position: sticky;
	bottom: 0;
	width: 100%;

	svg {
		g {
			stroke: ${colors.GREY_DS.G3};
		}
	}

	.calendar-footnote {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${colors.GREY_DS.G3};
		display: flex;
		flex-direction: column;
		span {
			&.promo-legend {
				margin-bottom: 6px;
			}
			display: flex;
			align-items: center;
			svg {
				margin-right: 4px;
			}
		}
	}
`;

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
	isLtt,
	inventoryMap,
	afterDateChange,
	isCalendarClosing,
	showOverlay = true,
	animateOpening = true,
	animateClosing = true,
	highlightSelectedDate = true,
}: any) => {
	const [truncatedInvListsMap, setTruncatedInvListsMap] = useState(null);

	const isSeatmap = product?.flowType === BOOKING_FLOW_TYPE.SEATMAP;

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
				{strings.LIMITED_DATES_AVAILABLE}
			</LSpan>
		</LimitedDatesStrip>
	);

	const getFootNote = () => {
		const {
			currency: { currencyName, symbol },
		} = product;
		let showDiscountsLegend =
			Object.values(inventoryMap).some(
				// @ts-expect-error TS(2345): Argument of type '({ discountAvailable }: { discou... Remove this comment to see the full error message
				({ discountAvailable }) => discountAvailable,
			) && isLtt;

		return (
			<StyledFootNote>
				<span className='calendar-footnote'>
					{showDiscountsLegend && (
						<span className='promo-legend'>
							<PromoIcon />
							{strings.DISCOUNTED_SEATS_AVAILABLE}
						</span>
					)}

					<span>
						<InfoIcon />
						{strings
							.formatString(
								strings.HORIZONTAL_DATE_LIST.FOOTNOTE,
								`${currencyName} (${symbol})`,
							)
							.replace('*', '')}
					</span>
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
			rangeStr = '',
			localizedStr = '';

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
			localizedStr =
				diff > 1
					? strings.UPCOMING_MONTHS_STRIP
					: strings.UPCOMING_MONTHS_STRIP_SINGLE_MONTH;
		}

		return (
			<>
				{isUpcoming && (
					<NoEarlyDatesStrip>
						<CalendarNewSvg />
						<LSpan className='no-earlier-dates'>
							{strings.formatString(localizedStr, rangeStr)}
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
				const { listingPrice, retailPrice, discountAvailable } =
					inventory ?? {};

				const dateAsString = String(new Date(date).getUTCDate());
				const selectedDateAsString = String(selectedDate);
				const fullDateAsString = format(date, 'yyyy-mm-dd', true);
				let displayCurrency,
					displayPrice,
					displayCutPrice,
					isMinPriceDate = false,
					// @ts-expect-error TS(7034): Variable 'isFaded' implicitly has type 'any' in so... Remove this comment to see the full error message
					isFaded;
				const hasDiscount =
					isLtt && (retailPrice > listingPrice || discountAvailable);
				if (priceTag) {
					const { price, currency, originalPrice } = priceTag;
					displayCutPrice =
						originalPrice > price
							? floorPrice(originalPrice)
							: null;

					displayCurrency = currency;
					displayPrice = price;
					isMinPriceDate = price <= medianPrice;
					isFaded =
						String(price).length >= FADED_DATE_PRICE_LEN
							? true
							: false;
				}

				const handleDateSelect = () => {
					onDateSelected(
						fullDateAsString,
						priceTag,
						type,
						// @ts-expect-error TS(7005): Variable 'isFaded' implicitly has an 'any' type.
						isFaded,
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
							currency={displayCurrency}
							cutPriceAsString={String(displayCutPrice)}
							fullDate={fullDateAsString}
							isMinPrice={isMinPriceDate}
							onClick={handleDateSelect}
							selectedDate={selectedDateAsString}
							hidePrice={hidePrice}
							hasDiscount={hasDiscount}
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
			let firstMonthInvs = invListsMap.get(months[0]),
				i = 0,
				count = 0;
			while (i < (firstMonthInvs as any).length) {
				if (!(firstMonthInvs as any)[i].isAvailable) count++;
				/**
				 * If first 7 invs of the array are unavailable => Slice first 7 invs (remove the whole row from calendar)
				 * If count < 7, then we have atleast one available inv => Show the complete row and whole calendar afterwards
				 */
				if ((i + 1) % TOTAL_WEEK_DAYS === 0) {
					if (count === TOTAL_WEEK_DAYS) {
						// reset counters values and slice first seven invs
						count = 0;
						i = -1;
						firstMonthInvs = (firstMonthInvs as any).slice(
							TOTAL_WEEK_DAYS,
							(firstMonthInvs as any).length,
						);
					} else {
						break;
					}
				}
				i++;
			}
			invListsMap.set(months[0], firstMonthInvs);
		}
		// @ts-expect-error TS(2345): Argument of type 'Map<unknown, unknown>' is not as... Remove this comment to see the full error message
		setTruncatedInvListsMap(invListsMap);
	}, [inventoryListsMap, type]);

	useEffect(() => {
		sendCalendarOpenedEvent(id, type);
	}, [id, sendCalendarOpenedEvent, type]);

	if (!truncatedInvListsMap)
		return (
			<DummyCalendar
				type={type}
				isSvg={isSvg}
				wrapperClass={wrapperClass}
				selfRef={selfRef}
			/>
		);

	return (
		<CalendarWrapperContainer
			className={wrapperClass}
			// @ts-expect-error TS(2769): No overload matches this call.
			isSvg={isSvg}
			isStaticPositioned={isStaticPositioned}
			isLtt={isLtt}
			isSeatmap={isSeatmap}
			showOverlay={showOverlay}
			animateOpening={animateOpening}
			animateClosing={animateClosing}
			close={isCalendarClosing}
		>
			<div ref={selfRef} className='calendar-wrapper'>
				{getCalendarHTML()}
			</div>
		</CalendarWrapperContainer>
	);
};

const mapStateToProps = (state: any, ownProps: any) => ({
	product: getProduct(state, ownProps.id),
});

export default connect(mapStateToProps)(Calendar);
