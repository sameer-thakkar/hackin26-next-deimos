import React, { useEffect, useMemo, useState } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';
import {
	getCitiesMap as getZCitiesMap,
	getCurrentCity as getZCurrentCity,
	getCurrentCityCode as getZCurrentCityCode,
} from 'Zustand/slices/cities/utils';
import type { TStoreState } from 'Zustand/type';
import { useZStore } from 'Zustand/ZustandProvider';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Button, Text } from '@headout/eevee';
import ZapFilled from '@headout/onix/web/ui/fill/ZapFilled';
import { css } from '@headout/pixie/css';

import DateBig from 'Containers/common/dateBig';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
/* Components, Containers */
import Modal from 'Components/common/modalRevamped';
import FilterTime from 'Components/common/seatmapSelectPage/timeSelection';
import SingleTypePaxSelector from 'Components/common/singleTypePaxSelector';
import DummyCalendar from 'Components/desktop/dummyCalendar';

import { CalendarNewSvg } from 'Assets/svg/calendar';
import { InfoIcon } from 'Assets/svg/infoIcon';
import { RightArrowSvgThicker } from 'Assets/svg/productPage';
import { PromoIcon } from 'Assets/svg/promoIcon';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import usePricingTrimingRule from 'Hooks/usePriceTrimingRule';
import { getTotalGuestCount } from 'Utils/bookingUtils';
import { getPriceFormatWithTrimRule } from 'Utils/currencyUtils';
import { format, formatInMonthTitleFormat } from 'Utils/dateUtils';
import dayjs from 'Utils/dayjsUtil';
import { getDistinctTimes } from 'Utils/pricingUtils';
import {
	hideScarcityBoosters,
	isCalendarDateScarce,
	isSomeCalendarDateScarce,
} from 'Utils/scarcityBoosters/common';
import { getCurrenciesMap, getCurrentCurrency } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { setBookingPeople } from 'Actions/booking';

import {
	CALENDAR_CONSTS,
	SEATMAP_DATE_TIME_DRAWER_ANIMATION_TIME,
} from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const { MONTHS_FIRST_INDEX, MONTHS_LAST_INDEX } = CALENDAR_CONSTS;

const ModalWrapper = styled.div``;

const CalendarWrapper = styled.div<{
	animateOpening?: boolean;
	animateClosing?: boolean;
	close?: boolean;
}>`
	align-items: stretch;
	@keyframes openAnimation {
		from {
			scale: 0.9;
		}
		to {
			scale: 1;
		}
	}
	@keyframes closeAnimation {
		from {
			scale: 1;
		}
		to {
			scale: 0.9;
		}
	}
	background: ${colors.WHITE};
	border-radius: 0.5rem;
	box-shadow: 0 0 0.0625rem rgba(0, 0, 0, 0.1),
		0 0.125rem 0.5rem rgba(0, 0, 0, 0.1);
	border: 1px solid ${colors.GREY['EB']};
	display: flex;
	overflow: hidden;
	animation: ${({ animateOpening, animateClosing, close }) => {
		if (close && animateClosing)
			return `closeAnimation 150ms cubic-bezier(0.7, 0, 1, 1) forwards`;
		if (animateOpening)
			return `openAnimation 200ms cubic-bezier(0, 0, 0.3, 1) forwards`;
	}};
`;

const CalendarContainer = styled.div`
	display: flex;
`;

const TopBar = styled.div`
	display: flex;
	flex-direction: column;
	border-bottom: 1px solid ${colors.GREY_DS.G6};
	padding-top: 1rem;

	.day-list-container-dual-month {
		margin: ${({
			// @ts-expect-error TS(2339): Property 'isSecondMonth' does not exist on type 'P... Remove this comment to see the full error message
			isSecondMonth,
		}) =>
			isSecondMonth
				? '0.75rem 2.75rem 0.75rem 1.25rem'
				: '0.75rem 1.25rem 0.75rem 2.75rem'};

		.day-list {
			display: flex;

			.day-wrapper span {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
				width: 3.75rem;
				display: inline-flex;
				justify-content: center;
				color: ${colors.GREY_DS.G4};
				user-select: none;
			}
		}
	}
`;

const MonthWrapper = styled.div<{
	isSecondMonth?: boolean;
	slideAnimate?: boolean;
}>`
	display: flex;
	flex-direction: column;

	.calendar-body-wrapper {
		display: flex;
		height: 100%;
	}

	@keyframes slideIn {
		from {
			transform: translateX(100%);
			z-index: auto;
			background-color: white;
		}
		to {
			transform: translateX(0);
			background-color: white;
		}
	}

	animation: ${({ isSecondMonth, slideAnimate }) =>
		!isSecondMonth &&
		slideAnimate &&
		`slideIn ${SEATMAP_DATE_TIME_DRAWER_ANIMATION_TIME}ms ease-out forwards`};
`;

const CalendarBody = styled.div<{
	isSecondMonth?: boolean;
	isSingleMonthCalendar?: boolean;
}>`
	width: 26.25rem; // 7 blocks of 3.75rem in a row
	box-sizing: content-box;
	padding: ${({ isSecondMonth, isSingleMonthCalendar }) =>
		isSecondMonth
			? '1.375rem 2.75rem 1.5rem 0.125rem'
			: isSingleMonthCalendar
			? '1.375rem 2.75rem 1.5rem'
			: '1.375rem 0.125rem 1.5rem 0.5rem'};
`;

const DateComponentsWrapper = styled.div`
	display: flex;
	flex-flow: row wrap;

	> div {
		margin-top: 0.25rem;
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
		margin: 0 4rem 0 2.25rem;
		user-select: none;

		&.first {
			margin: 0 2.5rem 0 3.5625rem;
		}
	}

	.chevron-icon {
		position: absolute;
		cursor: pointer;
		top: 0.5rem;

		&.scroll-left {
			left: 1rem;
			transform: rotate(180deg);
		}

		&.scroll-right {
			right: 1rem;
		}
	}
`;

const StyledFootNote = styled.div`
	border-top: 1px dashed ${colors.GREY_DS.G6};
	padding: 0.75rem 0 0;
	margin: 0 2.75rem 1rem;
	svg {
		g {
			stroke: ${colors.GREY_DS.G2};
		}
	}

	.calendar-footnote {
		color: ${colors.GREY_DS.G2};
		display: flex;
		flex-direction: row;
		span {
			margin-right: 12px;
			display: flex;
			align-items: center;
			background-color: ${colors.GREY_DS.G8};
			padding: 6px;
			border-radius: 6px;
			svg {
				margin-right: 4px;
			}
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

const UpcomingMonthStrip = styled.div`
	width: 2.25rem;
	display: flex;
	align-items: center;
	justify-content: center;
	writing-mode: vertical-lr;
	transform: rotate(180deg);
	margin-left: ${({
		// @ts-expect-error TS(2339): Property 'isSecondMonth' does not exist on type 'P... Remove this comment to see the full error message
		isSecondMonth,
	}) => (isSecondMonth ? '-1.125rem' : 0)};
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
			margin-bottom: 0.375rem;
			transform: rotate(90deg);
		}
	}
`;

const TimeSlotWrapper = styled.div<{
	delayAnimation: boolean;
	isMultiTimeSlot?: boolean;
	isBroadwayTimeSlot?: boolean;
	skipAnimation?: boolean;
}>`
	@keyframes fadeIn {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}
	opacity: ${({ skipAnimation }) => (skipAnimation ? 1 : 0)};
	animation: ${({ skipAnimation }) =>
			skipAnimation ? 'none' : 'fadeIn 300ms ease-in'}
		${({ delayAnimation }) => (delayAnimation ? '300ms' : '')} forwards;
	width: 30.25rem;
	flex-grow: 1;
	border-left: 0.0625rem ${colors.GREY_DS.G6} solid;
	padding: 1rem
		${({ isMultiTimeSlot }) => (isMultiTimeSlot ? '3.125rem' : '4.25rem')}
		1rem 1.5rem;

	${({ isBroadwayTimeSlot }) =>
		isBroadwayTimeSlot &&
		`display: flex;
		flex-direction: column;
		justify-content: space-between;
		padding: 1rem 2rem;
	`};
	.date {
		color: ${colors.GREY_DS.G3};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)}
	}
	.heading {
		color: #000;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)}
		margin: 0.25rem 0 1rem;
	}
`;

const TimeSlotAvailableTimeWrapper = styled.div`
	display: flex;
	flex-direction: column;
	flex-grow: 1;
`;

const PaxSelectorWrapper = styled.div`
	margin-top: 1.75rem;
	.heading {
		margin-top: 0;
	}
`;

const ButtonWrapper = styled.div`
	margin-top: auto;
`;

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
	currentCity,
	sendNextClickedEvent,
	inventoryMap,
	showDiscountStars,
	showTimeSlots,
	pricing,
	booking,
	afterDateChange,
	onFetchPricing,
	lang,
	isCalendarClosing,
	onClose,
	animateOpening = true,
	animateClosing = true,
	routeToBookingFlow = true,
	highlightSelectedDate = true,
	showOriginalPriceAsPrimary = false,
	isBroadwayTimeSlot = false,
	onPeopleChange,
	skipTimeSlotAnimation = false,
}: any) => {
	const intl = useIntlAdapter();
	const [currVisibleMonth, setCurrVisibleMonth] = useState(null);
	const [nextVisibleMonth, setNextVisibleMonth] = useState(null);
	const [timeSlotsVisible, setTimeSlotsVisible] = useState(false);
	const [isSingleMonthCalendar, setIsSingleMonthCalendar] = useState(false);
	const MonthScrollDir = timeSlotsVisible
		? { LEFT: -1, RIGHT: +1 }
		: { LEFT: -2, RIGHT: +2 };
	const pricingTrimRule = usePricingTrimingRule(
		inventoryListsMap,
		currVisibleMonth,
		nextVisibleMonth,
		currenciesMap,
	);
	const [dateSelectedInSecondMonth, setDateSelectedInSecondMonth] =
		useState(false);

	const shouldShowScarcityBooster =
		!hideScarcityBoosters(id) && isSomeCalendarDateScarce(inventoryMap);

	useEffect(() => {
		if (isBroadwayTimeSlot && selectedDate) {
			setTimeSlotsVisible(true);
		}
	}, [isBroadwayTimeSlot]);

	const onMonthChange = (direction: any) => {
		const months = [...inventoryListsMap.keys()];
		const currIndex = months.indexOf(currVisibleMonth),
			nextIndex = nextVisibleMonth
				? months.indexOf(nextVisibleMonth)
				: null;
		if (currIndex < 0 || currIndex >= (months as any).size) {
			return;
		}
		if (!timeSlotsVisible && nextIndex + direction > months.length - 1) {
			direction -= 1;
		}
		if (!timeSlotsVisible && currIndex + direction < 0) {
			direction += 1;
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

	const getMonthHeader = (isSecondMonth: any, showBothArrows?: boolean) => {
		const currMonthIndex = [...inventoryListsMap.keys()].indexOf(
			currVisibleMonth,
		);
		const leftButton =
			!isSecondMonth || showBothArrows ? (
				<div
					className='chevron-icon scroll-left'
					onClick={() => onMonthChange(MonthScrollDir.LEFT)}
					role='button'
					tabIndex={0}
					aria-label='Previous Month'
				>
					<RightArrowSvgThicker />
				</div>
			) : null;
		const rightButton =
			isSecondMonth || showBothArrows ? (
				<div
					className='chevron-icon scroll-right'
					onClick={() => onMonthChange(MonthScrollDir.RIGHT)}
					role='button'
					tabIndex={0}
					aria-label='Next Month'
				>
					<RightArrowSvgThicker />
				</div>
			) : null;
		const showRightButton =
			currMonthIndex >=
			inventoryListsMap.size - (timeSlotsVisible ? 1 : 2);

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
				{showRightButton ? null : rightButton}
			</MonthTitle>
		);
	};

	const getDateComponents = (isSecondMonth: any) => (
		<DateComponentsWrapper>
			{inventoryListsMap
				?.get(isSecondMonth ? nextVisibleMonth : currVisibleMonth)
				?.map((invDetails: any) => {
					const { priceTag, date } = invDetails;
					const dateAsString = String(new Date(date).getUTCDate());
					const selectedDateAsString = String(selectedDate);
					const fullDateAsString = format(date, 'yyyy-mm-dd', true);
					const inventory = inventoryMap[date];
					const showScarcity =
						shouldShowScarcityBooster &&
						isCalendarDateScarce(inventory);
					const { listingPrice, retailPrice, discountAvailable } =
						inventory ?? {};
					let displayCurrency,
						displayPrice,
						isMinPriceDate = false;

					const hasDiscount =
						showDiscountStars &&
						(retailPrice > listingPrice || discountAvailable);
					if (priceTag) {
						const { price, currency, originalPrice } = priceTag;
						displayCurrency = currency;
						displayPrice = getPriceFormatWithTrimRule(
							showOriginalPriceAsPrimary ? originalPrice : price,
							currenciesMap?.[priceTag.currency],
							pricingTrimRule,
						);
						isMinPriceDate =
							(showOriginalPriceAsPrimary
								? originalPrice
								: price) <= medianPrice;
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
							fullDate={fullDateAsString}
							isMinPrice={isMinPriceDate}
							hasDiscount={hasDiscount}
							highlightSelectedDate={highlightSelectedDate}
							onClick={() => {
								onDateSelected(
									fullDateAsString,
									priceTag,
									type,
									isMinPriceDate,
									hasDiscount,
								);
								showTimeSlots && setTimeSlotsVisible(true);
								afterDateChange?.();
								if (isSecondMonth)
									setDateSelectedInSecondMonth(true);
							}}
							selectedDate={selectedDateAsString}
							hidePrice={hidePrice}
							showScarcity={showScarcity}
						/>
					);
				})}
		</DateComponentsWrapper>
	);

	const getFootNote = () => {
		const currencyName =
			currencyCode || currentCity?.country?.currency?.code || 'USD';
		const symbol = currenciesMap?.[currencyName]?.localSymbol || '$';

		let showDiscountsLegend =
			Object.values(inventoryMap).some(
				// @ts-expect-error TS(2345): Argument of type '({ discountAvailable }: { discou... Remove this comment to see the full error message
				({ discountAvailable }) => discountAvailable,
			) && showDiscountStars;

		return (
			<StyledFootNote>
				<span className='calendar-footnote'>
					{showDiscountsLegend && (
						<span>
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
							textStyle: 'ui.label.small.heavy',
						})}
					>
						<InfoIcon />
						{intl.formatMessage(
							'HORIZONTAL_DATE_LIST.FOOTNOTE',
							`${currencyName} (${symbol})`,
						)}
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

	const getUpcomingMonthStrip = (isSecondMonth: any) => {
		let isUpcoming = false,
			firstMonth = null,
			secondMonth = null;
		const monthsList = dayjs.months().map(x => x.toLowerCase());
		const monthsShortList = dayjs.months();
		let prevIndex,
			nextIndex,
			rangeStr = '';

		const getMonthInLowerCase = (monthTitle: any) =>
			monthTitle?.split(' ')[0].toLowerCase();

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
						{intl.formatMessage(
							diff > 1
								? 'UPCOMING_MONTHS_STRIP'
								: 'UPCOMING_MONTHS_STRIP_SINGLE_MONTH',
							rangeStr,
						)}
					</LSpan>
				) : (
					''
				)}
			</UpcomingMonthStrip>
		);
	};

	const getCalendarHTML = () => (
		<CalendarContainer>
			<MonthWrapper
				isSecondMonth={false}
				slideAnimate={dateSelectedInSecondMonth && showTimeSlots}
			>
				<TopBar
					// @ts-expect-error
					isSingleMonthCalendar={isSingleMonthCalendar}
				>
					{getMonthHeader(false, timeSlotsVisible)}
					{getDaysDiv()}
				</TopBar>
				<div className='calendar-body-wrapper'>
					{!isSingleMonthCalendar && getUpcomingMonthStrip(false)}
					<CalendarBody isSingleMonthCalendar={isSingleMonthCalendar}>
						{getDateComponents(false)}
					</CalendarBody>
				</div>
			</MonthWrapper>
			{!isSingleMonthCalendar && !timeSlotsVisible && (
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
			if (
				nextMonthIndex === null &&
				months.length > 1 &&
				!timeSlotsVisible
			) {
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

	const { availabilities } = pricing ?? {};
	const showTimeHeading = pricing
		? getDistinctTimes(availabilities, { date: selectedDate }, true)
				?.length > 1
		: undefined;
	const { selectedTime } = booking ?? {};
	const paxCount = timeSlotsVisible ? getTotalGuestCount(booking) : 0;

	const allTimes =
		timeSlotsVisible && availabilities
			? getDistinctTimes(availabilities, { date: selectedDate })
			: [];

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
				ariaLabel='Select a date'
				containerClassName={'calendar-modal-container'}
				contentClassName={'calendar-content-wrapper'}
				animateOpening={animateOpening}
				animateClosing={animateClosing}
				close={isCalendarClosing}
			>
				<CalendarWrapper
					ref={selfRef}
					className={wrapperClass}
					animateOpening={animateOpening}
					animateClosing={animateClosing}
					close={isCalendarClosing}
				>
					<div>
						{getCalendarHTML()}
						{getFootNote()}
					</div>
					<Conditional if={timeSlotsVisible}>
						<TimeSlotWrapper
							skipAnimation={skipTimeSlotAnimation}
							delayAnimation={dateSelectedInSecondMonth}
							isMultiTimeSlot={showTimeHeading}
							isBroadwayTimeSlot={isBroadwayTimeSlot}
						>
							<TimeSlotAvailableTimeWrapper>
								<Conditional if={selectedDate}>
									<div
										data-qa-marker='calendar-date-heading'
										className='date'
									>
										{dayjs(selectedDate).format(
											'MMM DD, YYYY',
										)}
									</div>
								</Conditional>

								<div
									data-qa-marker='calendar-time-heading'
									className='heading'
								>
									{showTimeHeading
										? intl.t('LTT.SELECT_TIME')
										: intl.t('LTT.AVAILABLE_TIME')}
								</div>
								<FilterTime
									id={id}
									pricing={pricing}
									autoSelect={
										!isBroadwayTimeSlot
											? true
											: allTimes?.length === 1
									}
									date={selectedDate}
									filteredTime={selectedTime}
									fetchPricing={onFetchPricing}
									lang={lang}
									showContinueButton
									routeToBookingFlow={
										!isBroadwayTimeSlot
											? routeToBookingFlow
											: false
									}
									isInCalendar
									highlightSelectedTimeSlot={
										isBroadwayTimeSlot
									}
									onConfirm={
										!isBroadwayTimeSlot
											? onClose
											: undefined
									}
									isBroadwayTimeSlot={isBroadwayTimeSlot}
								/>

								<Conditional
									if={isBroadwayTimeSlot && selectedTime}
								>
									<PaxSelectorWrapper>
										<div
											data-qa-marker='calendar-pax-selector-heading'
											className='heading'
										>
											{intl.t('CP_SELECT_NUMBER_OF_TIX')}
										</div>
										<SingleTypePaxSelector
											id={id}
											isInCalendar={true}
											pricing={pricing}
											booking={booking}
											onPeopleChange={onPeopleChange}
											maxPax={6}
											broadwayClick={null}
											isDesktop={true}
										/>
									</PaxSelectorWrapper>
								</Conditional>
							</TimeSlotAvailableTimeWrapper>
							<Conditional
								if={
									isBroadwayTimeSlot &&
									selectedTime &&
									paxCount
								}
							>
								<ButtonWrapper>
									<Button
										as='button'
										onClick={onClose}
										primaryText={intl.t('NEXT')}
										size='medium'
										state='default'
										btnType='primary'
										variant='primary'
										data-qa-marker={
											'cta-proceed-to-payment'
										}
										data-qa-id={'cta-proceed-to-payment'}
									/>
								</ButtonWrapper>
							</Conditional>
						</TimeSlotWrapper>
					</Conditional>
				</CalendarWrapper>
			</Modal>
		</ModalWrapper>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const zState = ownProps?.zState ?? {};
	return {
		currenciesMap: getCurrenciesMap(state),
		currencyCode: getCurrentCurrency(state),
		currentCity: getZCurrentCity(zState),
	};
};

const mapDispatchToProps = (dispatch: any) => {
	return {
		onPeopleChange({ id, pricing, people }: any) {
			dispatch(setBookingPeople({ id, pricing, people }));
		},
	};
};

const selectRegularCalendarZState = (state: TStoreState) => ({
	currentCityCode: getZCurrentCityCode(state),
	cities: getZCitiesMap(state),
});

const ConnectedRegularCalendar = (ownProps: any) => {
	const zState = useZStore(selectRegularCalendarZState);
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, { ...ownProps, zState }),
	);
	const dispatch = useAppDispatch();
	const dispatchProps = useMemo(
		() => mapDispatchToProps(dispatch),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[dispatch],
	);
	return <RegularCalendar {...ownProps} {...stateProps} {...dispatchProps} />;
};

export default ConnectedRegularCalendar;
