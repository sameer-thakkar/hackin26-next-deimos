import React, { useEffect } from 'react';
import { getFontDetailsByLabel } from '@headout/aer';
import styled from 'styled-components';
import dayjs from 'Utils/dayjsUtil';
import { connect } from 'react-redux';

/* Utils */
import {
	getCitiesMap,
	getCurrenciesMap,
	getCurrentCityCode,
	getCurrentCurrency,
} from 'Utils/stateUtils';
import { format, formatInMonthTitleFormat } from 'Utils/dateUtils';
import { floorPrice } from 'Utils/gen';

/* Components, Containers */
import Modal from 'Components/common/modalRevamped';
import DateBig from 'Containers/common/dateBig';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import DummyCalendar from 'Components/desktop/dummyCalendar';

/* Assets */
import { RightArrowSvgThicker } from 'Assets/svg/productPage';

/* colors, typographies, constants */
import { strings } from 'Constants/strings';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
import Conditional from 'Components/common/conditional';
import PlatformUtils from 'Utils/platformUtils';
import { getRemValueForAllScreenSizes } from 'Utils/stylingUtils';

const ModalWrapper = styled.div``;

const CalendarWrapper = styled.div`
	background: ${colors.WHITE};
	border-radius: 0.8rem;
	border: 1px solid ${colors.GREY['EB']};

	${({ isDesktop }) =>
		isDesktop
			? 'display: inline-block;width: 50.8rem;'
			: 'width:calc(100% - 13px);margin:0 auto;display:block;'}
`;
const CalendarContainer = styled.div`
	display: flex;
	${({ isDesktop }) => {
		const remVal = getRemValueForAllScreenSizes(24, isDesktop);
		if (typeof remVal === 'number') return `margin-bottom:${remVal}rem;`;
		else {
			let style = '';
			Object.keys(remVal).map((minResolution, index) => {
				if (index === 0) {
					style += `margin-bottom:${remVal[minResolution]}rem;`;
				}
				style += `@media (min-width: ${minResolution}px){
					margin-bottom:${remVal[minResolution]}rem;
				}`;
			});
			return style;
		}
	}};
`;

const TopBar = styled.div`
	display: flex;
	flex-direction: column;
	border-bottom: 1px solid ${colors.GREY_DS.G6};
	padding-top: ${({ isDesktop }) => (isDesktop ? `1.6rem` : `2.473rem`)};
	${({ isDesktop }) =>
		!isDesktop && `background-color: ${colors.GREY_DS.G8};`}
	.day-list-container-dual-month {
		margin: ${({ isDesktop }) =>
			isDesktop ? `1.2rem 4.4rem` : `1.649rem 1.2rem 1.244rem`};

		.day-list {
			display: flex;

			.day-wrapper span {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)}
				width: ${({ isDesktop }) => (isDesktop ? `6rem` : `4.8rem`)};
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
	width: 100%;

	.calendar-body-wrapper {
		display: flex;
		height: 100%;
		margin-top: ${({ isDesktop }) => (isDesktop ? `2.4rem` : `0.8rem`)};
	}
`;

const CalendarBody = styled.div`
	width: ${({ isDesktop }) =>
		isDesktop ? `42rem` : `34rem`}; // 7 blocks of 6rem in a row
	box-sizing: content-box;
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
		${({ isDesktop }) =>
			isDesktop
				? getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)
				: getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${colors.GREY_DS.G2};
		text-transform: capitalize;
		margin: 0 4rem 0 3.6rem;

		&.first {
			${({ isDesktop }) =>
				isDesktop ? 'margin-left: 6rem;' : 'margin: 0 auto;'}
		}
	}

	.chevron-icon {
		position: absolute;
		cursor: pointer;

		&.scroll-left {
			left: 1.6rem;
			transform: rotate(180deg);
		}

		&.scroll-right {
			right: ${({ isDesktop }) => (isDesktop ? `1.6rem` : `2.683rem`)};
		}
	}
`;

const StyledFootNote = styled.div`
	border-top: 1px dashed ${colors.GREY_DS.G6};
	padding-top: 1.2rem;
	margin: 0 4.4rem 1.6rem;

	.calendar-footnote {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_XS)};
		color: ${colors.GREY_DS.G3};
	}
`;

const CalendarBodyWrapper = styled.div`
	justify-content: center;
`;

const ArrowButton = styled.div`
	path {
		${({ disabled }) =>
			disabled ? `stroke: ${colors.GREY['LIGHTEST']} !important;` : ''}
	}
	${({ disabled }) => (disabled ? `pointer-events:none;` : '')}
	color: ${colors.GREY['88']};
`;

const MonthScrollDir = { LEFT: -1, RIGHT: +1 };

const RegularCalendarForBroadway = ({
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
	isStaticPositioned,
}) => {
	const [currVisibleMonth, setCurrVisibleMonth] = React.useState(null);
	const [nextVisibleMonth, setNextVisibleMonth] = React.useState(null);
	const isDesktop = PlatformUtils.isDesktop();

	const onMonthChange = direction => {
		const months = [...inventoryListsMap.keys()];
		const currIndex = months.indexOf(currVisibleMonth),
			nextIndex = nextVisibleMonth
				? months.indexOf(nextVisibleMonth)
				: null;
		if (currIndex < 0 || currIndex >= months.size) {
			return;
		}
		setCurrVisibleMonth(months[currIndex + direction]);
		setNextVisibleMonth(nextIndex ? months[nextIndex + direction] : null);
		sendNextClickedEvent(type, direction);
	};

	const getDaysDiv = () => {
		const dayInitials = dayjs.weekdaysShort();
		const divArray = dayInitials.map((day, index) => (
			<div className='day-wrapper' key={index} isDesktop={isDesktop}>
				<LSpan>{day}</LSpan>
			</div>
		));
		return (
			<div className='day-list-container-dual-month'>
				<div className='day-list'>{divArray}</div>
			</div>
		);
	};

	const getMonthHeader = isSecondMonth => {
		const currMonthIndex = [...inventoryListsMap.keys()].indexOf(
			currVisibleMonth,
		);
		const leftButton = (
			<ArrowButton
				className='chevron-icon scroll-left'
				disabled={currMonthIndex <= 0}
				onClick={() => onMonthChange(MonthScrollDir.LEFT)}
			>
				<RightArrowSvgThicker />
			</ArrowButton>
		);
		const rightButton = (
			<ArrowButton
				className='chevron-icon scroll-right'
				disabled={currMonthIndex >= inventoryListsMap.size - 1}
				onClick={() => onMonthChange(MonthScrollDir.RIGHT)}
			>
				<RightArrowSvgThicker />
			</ArrowButton>
		);
		return (
			<MonthTitle isSecondMonth={isSecondMonth} isDesktop={isDesktop}>
				{leftButton}
				{!isSecondMonth ? (
					<span className='monthName first'>{currVisibleMonth}</span>
				) : null}
				{nextVisibleMonth && isSecondMonth ? (
					<span className='monthName second'>{nextVisibleMonth}</span>
				) : null}
				{rightButton}
			</MonthTitle>
		);
	};

	const getDateComponents = isSecondMonth => (
		<DateComponentsWrapper>
			{inventoryListsMap
				.get(isSecondMonth ? nextVisibleMonth : currVisibleMonth)
				.map(invDetails => {
					const { priceTag, date } = invDetails;
					const dateAsString = String(new Date(date).getUTCDate());
					const selectedDateAsString = String(selectedDate);
					const fullDateAsString = format(date, 'yyyy-mm-dd', true);
					let displayCurrency,
						displayPrice,
						displayCutPrice,
						isMinPriceDate = false,
						isFaded;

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
							medianPrice={medianPrice}
							unavailableText={''}
							currency={displayCurrency}
							cutPriceAsString={String(displayCutPrice)}
							fullDate={fullDateAsString}
							isMinPrice={isMinPriceDate}
							onClick={() =>
								onDateSelected(
									fullDateAsString,
									priceTag,
									type,
									isFaded,
									isMinPriceDate,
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

		return (
			<StyledFootNote>
				<span className='calendar-footnote'>
					{strings.formatString(
						strings.HORIZONTAL_DATE_LIST.FOOTNOTE,
						`${currencyName} (${symbol})`,
					)}
				</span>
			</StyledFootNote>
		);
	};

	const getCalendarHTML = () => (
		<CalendarContainer>
			<MonthWrapper isSecondMonth={false}>
				<TopBar isSingleMonthCalendar={true} isDesktop={isDesktop}>
					{getMonthHeader(false)}
					{getDaysDiv()}
				</TopBar>
				<CalendarBodyWrapper className='calendar-body-wrapper'>
					<CalendarBody
						isSecondMonth={false}
						isSingleMonthCalendar={true}
						isDesktop={isDesktop}
					>
						{getDateComponents(false)}
					</CalendarBody>
				</CalendarBodyWrapper>
			</MonthWrapper>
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
				currMonthIndex > months.length - 1 ? null : currMonthIndex + 1;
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
	const getCalendarWrapper = () => (
		<CalendarWrapper
			ref={selfRef}
			className={wrapperClass}
			isDesktop={isDesktop}
		>
			{getCalendarHTML()}
			{getFootNote()}
		</CalendarWrapper>
	);
	return (
		<>
			<Conditional if={isStaticPositioned}>
				{getCalendarWrapper()}
			</Conditional>
			<Conditional if={!isStaticPositioned}>
				<ModalWrapper>
					<Modal
						open={true}
						containerClassName={'calendar-modal-container'}
						contentClassName={'calendar-content-wrapper'}
					>
						{getCalendarWrapper()}
					</Modal>
				</ModalWrapper>
			</Conditional>
		</>
	);
};

const mapStateToProps = state => {
	return {
		currenciesMap: getCurrenciesMap(state),
		currencyCode: getCurrentCurrency(state),
		currentCityCode: getCurrentCityCode(state),
		citiesMap: getCitiesMap(state),
	};
};

export default connect(mapStateToProps)(RegularCalendarForBroadway);
