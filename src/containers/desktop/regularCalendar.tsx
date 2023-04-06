import React, { useEffect } from 'react';
import { connect } from 'react-redux';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import DateBig from 'Containers/common/dateBig';

import LSpan from 'Components/common/localizedTags/localizedSpan';
/* Components, Containers */
import Modal from 'Components/common/modalRevamped';
import DummyCalendar from 'Components/desktop/dummyCalendar';

import { CalendarNewSvg } from 'Assets/svg/calendar';
import { InfoIcon } from 'Assets/svg/infoIcon';
import { RightArrowSvgThicker } from 'Assets/svg/productPage';
import { PromoIcon } from 'Assets/svg/promoIcon';

import { format, formatInMonthTitleFormat } from 'Utils/dateUtils';
import dayjs from 'Utils/dayjsUtil';
import { floorPrice } from 'Utils/gen';
import {
	getCitiesMap,
	getCurrenciesMap,
	getCurrentCityCode,
	getCurrentCurrency,
} from 'Utils/stateUtils';

import { CALENDAR_CONSTS } from 'Constants/constants';
/* colors, typographies, constants */
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const { MONTHS_FIRST_INDEX, MONTHS_LAST_INDEX } = CALENDAR_CONSTS;

const ModalWrapper = styled.div``;

const CalendarWrapper = styled.div`
	background: ${colors.WHITE};
	border-radius: 0.8rem;
	box-shadow: 0px 0px 1px rgba(0, 0, 0, 0.1), 0px 2px 8px rgba(0, 0, 0, 0.1);
	border: 1px solid ${colors.GREY['EB']};
`;

const CalendarContainer = styled.div`
	display: flex;
`;

const TopBar = styled.div`
	display: flex;
	flex-direction: column;
	border-bottom: 1px solid ${colors.GREY_DS.G6};
	padding-top: 1.6rem;

	.day-list-container-dual-month {
		margin: ${({
			// @ts-expect-error TS(2339): Property 'isSecondMonth' does not exist on type 'P... Remove this comment to see the full error message
			isSecondMonth,
		}) =>
			isSecondMonth
				? '1.2rem 4.4rem 1.2rem 2rem'
				: '1.2rem 2rem 1.2rem 4.4rem'};

		.day-list {
			display: flex;

			.day-wrapper span {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
				width: 6rem;
				display: inline-flex;
				justify-content: center;
				color: ${colors.GREY_DS.G4};
			}
		}
	}
`;

const MonthWrapper = styled.div`
	display: flex;
	flex-direction: column;

	.calendar-body-wrapper {
		display: flex;
		height: 100%;
	}
`;

const CalendarBody = styled.div<{
	isSecondMonth?: boolean;
	isSingleMonthCalendar?: boolean;
}>`
	width: 42rem; // 7 blocks of 6rem in a row
	box-sizing: content-box;
	padding: ${({ isSecondMonth, isSingleMonthCalendar }) =>
		isSecondMonth
			? '2.2rem 4.4rem 2.4rem 0.2rem'
			: isSingleMonthCalendar
			? '2.2rem 4.4rem 2.4rem'
			: '2.2rem 0.2rem 2.4rem 0.8rem'};
`;

const DateComponentsWrapper = styled.div`
	display: flex;
	flex-flow: row wrap;

	> div {
		margin-top: 0.4rem;
	}
`;

const MonthTitle = styled.div`
	display: flex;
	flex-direction: row;
	align-items: center;
	position: relative;

	.monthName {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
		color: ${colors.GREY_DS.G2};
		text-transform: capitalize;
		margin: 0 6.4rem 0 3.6rem;

		&.first {
			margin: 0 4rem 0 5.7rem;
		}
	}

	.chevron-icon {
		position: absolute;
		cursor: pointer;
		top: 0.8rem;

		&.scroll-left {
			left: 1.6rem;
			transform: rotate(180deg);
		}

		&.scroll-right {
			right: 1.6rem;
		}
	}
`;

const StyledFootNote = styled.div`
	border-top: 1px dashed ${colors.GREY_DS.G6};
	padding: 1.2rem 0 0 1.6rem;
	margin: 0 4.4rem 1.6rem;

	.calendar-footnote {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_XS)};
		color: ${colors.GREY_DS.G3};
		display: flex;
		flex-direction: row;
		span {
			margin-right: 24px;
			display: flex;
			align-items: center;
			svg {
				margin-right: 4px;
			}
		}
	}
`;

const UpcomingMonthStrip = styled.div`
	width: 3.6rem;
	display: flex;
	align-items: center;
	justify-content: center;
	writing-mode: vertical-lr;
	transform: rotate(180deg);
	margin-left: ${({
		// @ts-expect-error TS(2339): Property 'isSecondMonth' does not exist on type 'P... Remove this comment to see the full error message
		isSecondMonth,
	}) => (isSecondMonth ? '-1.8rem' : 0)};
	background: ${({
		// @ts-expect-error TS(2339): Property 'isUpcoming' does not exist on type 'Pick... Remove this comment to see the full error message
		isUpcoming,
	}) => (isUpcoming ? `${colors.PALE_YELLOW}` : `${colors.WHITE}`)};

	.upcoming-month-strip-content {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
		display: flex;
		align-items: center;
		color: ${colors.DARK_YELLOW};

		svg {
			margin-bottom: 0.6rem;
			transform: rotate(90deg);
		}
	}
`;

const MonthScrollDir = { LEFT: -1, RIGHT: +1 };

const RegularCalendar = ({
	selfRef,
	inventoryListsMap,
	medianPrice,
	selectedDate,
	onDateSelected,
	wrapperClass,
	hidePrice,
	id,
	type,
	sendCalendarOpenedEvent,
	currencyCode,
	currenciesMap,
	currentCityCode,
	citiesMap,
	sendNextClickedEvent,
	inventoryMap,
	isLtt,
}: any) => {
	const [currVisibleMonth, setCurrVisibleMonth] = React.useState(null);
	const [nextVisibleMonth, setNextVisibleMonth] = React.useState(null);
	const [isSingleMonthCalendar, setIsSingleMonthCalendar] =
		React.useState(false);

	const onMonthChange = (direction: any) => {
		const months = [...inventoryListsMap.keys()];
		const currIndex = months.indexOf(currVisibleMonth),
			nextIndex = nextVisibleMonth
				? months.indexOf(nextVisibleMonth)
				: null;
		if (currIndex < 0 || currIndex >= (months as any).size) {
			return;
		}
		setCurrVisibleMonth(months[currIndex + direction]);
		setNextVisibleMonth(nextIndex ? months[nextIndex + direction] : null);
		sendNextClickedEvent(type, direction);
	};

	const getDaysDiv = () => {
		const dayInitials = dayjs.weekdaysShort();
		const divArray = dayInitials.map((day, index) => (
			<div className='day-wrapper' key={index}>
				<LSpan>{day}</LSpan>
			</div>
		));
		return (
			<div className='day-list-container-dual-month'>
				<div className='day-list'>{divArray}</div>
			</div>
		);
	};

	const getMonthHeader = (isSecondMonth: any) => {
		const currMonthIndex = [...inventoryListsMap.keys()].indexOf(
			currVisibleMonth,
		);
		const leftButton = !isSecondMonth ? (
			<div
				className='chevron-icon scroll-left'
				onClick={() => onMonthChange(MonthScrollDir.LEFT)}
			>
				<RightArrowSvgThicker />
			</div>
		) : null;
		const rightButton = isSecondMonth ? (
			<div
				className='chevron-icon scroll-right'
				onClick={() => onMonthChange(MonthScrollDir.RIGHT)}
			>
				<RightArrowSvgThicker />
			</div>
		) : null;
		return (
			// @ts-expect-error TS(2769): No overload matches this call.
			<MonthTitle isSecondMonth={isSecondMonth}>
				{currMonthIndex <= 0 ? null : leftButton}
				{!isSecondMonth ? (
					<span className='monthName first'>{currVisibleMonth}</span>
				) : null}
				{nextVisibleMonth && isSecondMonth ? (
					<span className='monthName second'>{nextVisibleMonth}</span>
				) : null}
				{currMonthIndex >= inventoryListsMap.size - 2
					? null
					: rightButton}
			</MonthTitle>
		);
	};

	const getDateComponents = (isSecondMonth: any) => (
		<DateComponentsWrapper>
			{inventoryListsMap
				.get(isSecondMonth ? nextVisibleMonth : currVisibleMonth)
				.map((invDetails: any) => {
					const { priceTag, date } = invDetails;
					const dateAsString = String(new Date(date).getUTCDate());
					const selectedDateAsString = String(selectedDate);
					const fullDateAsString = format(date, 'yyyy-mm-dd', true);
					const inventory = inventoryMap[date];
					const { listingPrice, retailPrice, discountAvailable } =
						inventory ?? {};
					let displayCurrency,
						displayPrice,
						displayCutPrice,
						isMinPriceDate = false,
						// @ts-expect-error TS(7034): Variable 'isFaded' implicitly has type 'any' in so... Remove this comment to see the full error message
						isFaded;

					const hasDiscount =
						isLtt &&
						(retailPrice > listingPrice || discountAvailable);
					if (priceTag) {
						const { price, currency, originalPrice } = priceTag;
						displayCutPrice =
							originalPrice > price
								? floorPrice(originalPrice)
								: null;
						displayCurrency = currency;
						displayPrice = price;
						isMinPriceDate = price <= medianPrice;
						isFaded = String(price).length >= 8 ? true : false;
					}

					return (
						<DateBig
							isAvailable={invDetails.isAvailable}
							isEmpty={invDetails.isEmpty}
							key={invDetails.key}
							dateAsString={dateAsString}
							price={displayPrice}
							// @ts-expect-error TS(2322): Type 'any' is not assignable to type 'never'.
							medianPrice={medianPrice}
							unavailableText={''}
							currency={displayCurrency}
							cutPriceAsString={String(displayCutPrice)}
							fullDate={fullDateAsString}
							isMinPrice={isMinPriceDate}
							hasDiscount={hasDiscount}
							onClick={() =>
								onDateSelected(
									fullDateAsString,
									priceTag,
									type,
									// @ts-expect-error TS(7005): Variable 'isFaded' implicitly has an 'any' type.
									isFaded,
									isMinPriceDate,
									hasDiscount,
								)
							}
							selectedDate={selectedDateAsString}
							hidePrice={hidePrice}
						/>
					);
				})}
		</DateComponentsWrapper>
	);

	const getFootNote = () => {
		const currencyName =
			currencyCode ||
			citiesMap?.[currentCityCode]?.country?.currency?.code ||
			'USD';
		const symbol = currenciesMap?.[currencyName]?.localSymbol || '$';

		let showDiscountsLegend =
			Object.values(inventoryMap).some(
				// @ts-expect-error TS(2345): Argument of type '({ discountAvailable }: { discou... Remove this comment to see the full error message
				({ discountAvailable }) => discountAvailable,
			) && isLtt;

		return (
			<StyledFootNote>
				<span className='calendar-footnote'>
					{showDiscountsLegend && (
						<span>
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

	const getUpcomingMonthStrip = (isSecondMonth: any) => {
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

		if (!isSecondMonth) {
			const invMonths = [...inventoryListsMap.keys()];
			const currentMonth = new Date().getMonth() - 1;
			const currVisibleMonthIndex = invMonths.indexOf(currVisibleMonth);
			prevIndex =
				currVisibleMonthIndex === 0
					? currentMonth
					: monthsList.indexOf(
							getMonthInLowerCase(
								invMonths[currVisibleMonthIndex - 1],
							),
					  );
			nextIndex = monthsList.indexOf(
				getMonthInLowerCase(currVisibleMonth),
			);
		} else {
			prevIndex = monthsList.indexOf(
				getMonthInLowerCase(currVisibleMonth),
			);
			nextIndex = monthsList.indexOf(
				getMonthInLowerCase(nextVisibleMonth),
			);
		}

		const diff =
			nextIndex > prevIndex
				? nextIndex - prevIndex - 1
				: 11 - prevIndex + nextIndex;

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
			<UpcomingMonthStrip
				// @ts-expect-error TS(2769): No overload matches this call.
				isUpcoming={isUpcoming}
				isSecondMonth={isSecondMonth}
			>
				{isUpcoming ? (
					<LSpan className='upcoming-month-strip-content'>
						<CalendarNewSvg />
						{strings.formatString(localizedStr, rangeStr)}
					</LSpan>
				) : (
					''
				)}
			</UpcomingMonthStrip>
		);
	};

	const getCalendarHTML = () => (
		<CalendarContainer>
			{/* @ts-expect-error TS(2769): No overload matches this call. */}
			<MonthWrapper isSecondMonth={false}>
				{/* @ts-expect-error TS(2769): No overload matches this call. */}
				<TopBar isSingleMonthCalendar={isSingleMonthCalendar}>
					{getMonthHeader(false)}
					{getDaysDiv()}
				</TopBar>
				<div className='calendar-body-wrapper'>
					{!isSingleMonthCalendar && getUpcomingMonthStrip(false)}
					<CalendarBody
						isSecondMonth={false}
						isSingleMonthCalendar={isSingleMonthCalendar}
					>
						{getDateComponents(false)}
					</CalendarBody>
				</div>
			</MonthWrapper>
			{!isSingleMonthCalendar && (
				// @ts-expect-error TS(2769): No overload matches this call.
				<MonthWrapper isSecondMonth={true}>
					{/* @ts-expect-error TS(2769): No overload matches this call. */}
					<TopBar isSecondMonth={true}>
						{getMonthHeader(true)}
						{getDaysDiv()}
					</TopBar>
					<div className='calendar-body-wrapper'>
						{!isSingleMonthCalendar && getUpcomingMonthStrip(true)}
						<CalendarBody isSecondMonth={true}>
							{getDateComponents(true)}
						</CalendarBody>
					</div>
				</MonthWrapper>
			)}
		</CalendarContainer>
	);

	useEffect(() => {
		const months = [...inventoryListsMap.keys()];

		if (selectedDate) {
			const currSelectedMonth = formatInMonthTitleFormat(selectedDate);
			const selectedDateMonthIndex = months.indexOf(currSelectedMonth);
			let currMonthIndex =
				selectedDateMonthIndex >= 0 ? selectedDateMonthIndex : 0;
			let nextMonthIndex =
				currMonthIndex >= months.length - 1 ? null : currMonthIndex + 1;
			//If users selects last month, show nextMonth as currentMonth
			if (nextMonthIndex === null && months.length > 1) {
				nextMonthIndex = currMonthIndex;
				currMonthIndex -= 1;
			}
			setCurrVisibleMonth(
				currMonthIndex !== null ? months[currMonthIndex] : null,
			);
			setNextVisibleMonth(
				nextMonthIndex !== null ? months[nextMonthIndex] : null,
			);
		} else {
			setCurrVisibleMonth(months[0]);
			setNextVisibleMonth(months.length > 1 ? months[1] : null);
		}

		if (months.length === 1) {
			setIsSingleMonthCalendar(true);
		}
	}, [selectedDate, inventoryListsMap]);

	useEffect(() => {
		sendCalendarOpenedEvent(id, type);
	}, [id, sendCalendarOpenedEvent, type]);

	if (!currVisibleMonth)
		return (
			<DummyCalendar
				selfRef={selfRef}
				type={type}
				inventoryListsMap={inventoryListsMap}
				wrapperClass={wrapperClass}
			/>
		);

	return (
		<ModalWrapper>
			<Modal
				open={true}
				containerClassName={'calendar-modal-container'}
				contentClassName={'calendar-content-wrapper'}
			>
				<CalendarWrapper ref={selfRef} className={wrapperClass}>
					{getCalendarHTML()}
					{getFootNote()}
				</CalendarWrapper>
			</Modal>
		</ModalWrapper>
	);
};

const mapStateToProps = (state: any) => {
	return {
		currenciesMap: getCurrenciesMap(state),
		currencyCode: getCurrentCurrency(state),
		currentCityCode: getCurrentCityCode(state),
		citiesMap: getCitiesMap(state),
	};
};

export default connect(mapStateToProps)(RegularCalendar);
