import React, { Fragment, useEffect } from 'react';
import styled from 'styled-components';
import { connect } from 'react-redux';
import { getFontDetailsByLabel } from '@headout/aer';

/* Utils */
import {
	getCitiesMap,
	getCurrenciesMap,
	getCurrentCityCode,
	getCurrentCurrency,
} from 'Utils/stateUtils';
import { format, formatInMonthTitleFormat } from 'Utils/dateUtils';
import { floorPrice } from 'Utils/gen';

/* Components, Assets */
import Modal from 'Components/common/modalRevamped';
import DateBig from 'Containers/common/dateBig';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import DummyCalendar from 'Components/desktop/dummyCalendar';
import { RightArrowSvgThicker } from 'Assets/svg/productPage';

/* colors, typographies, constants */
import { strings } from 'Constants/strings';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
import { CALENDAR_CONSTS } from 'Constants/constants';

const { SEVEN_DAY_CAL } = CALENDAR_CONSTS;
const { MAX_MONTHS_IN_A_COL, MAX_MONTHS_AT_A_TIME } = SEVEN_DAY_CAL;

const ModalWrapper = styled.div``;

const CalendarWrapper = styled.div`
	background: ${colors.WHITE};
	border-radius: 0.8rem;
	box-shadow: 0px 0px 1px rgba(0, 0, 0, 0.1), 0px 2px 8px rgba(0, 0, 0, 0.1);
	border: 1px solid ${colors.GREY['EB']};
	display: flex;
`;

const CalendarContainer = styled.div`
	display: grid;
	grid-template-columns: ${({ isSingleCol }) =>
		isSingleCol ? 'auto' : 'max-content max-content'};
`;

const MonthWrapper = styled.div`
	padding: ${({ isSingleCol, isSecondCol }) =>
		isSingleCol
			? '1.6rem 4.4rem'
			: !isSecondCol
			? '1.6rem 2rem 1.6rem 4.4rem'
			: '1.6rem 4.4rem 1.6rem 2rem'};
	border-top: ${({ isFirst }) =>
		isFirst ? 'none' : `1px solid ${colors.GREY_DS.G6}`};

	.month-name {
		margin-left: 1.6rem;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
	}
`;

const DateComponentsWrapper = styled.div`
	display: flex;
	margin-top: 2rem;
`;

const StyledDay = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
	width: 6rem;
	color: ${colors.GREY_DS.G4};
	margin-bottom: 0.8rem;
	text-align: center;
`;

const StyledFootNote = styled.div`
	border-top: 1px dashed ${colors.GREY_DS.G6};
	padding: 1.2rem 0 0 1.6rem;
	margin: 0 4.4rem 1.6rem;

	.calendar-footnote {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_XS)};
		color: ${colors.GREY['75']};
	}
`;

const StyledStrip = styled.div`
	width: 4rem;
	display: flex;
	align-items: center;
	justify-content: center;
	cursor: pointer;

	${({ isLeft }) =>
		isLeft
			? `border-right: 1px solid ${colors.GREY_DS.G6};
			svg {
				transform: rotate(180deg);
			}`
			: `border-left: 1px solid ${colors.GREY_DS.G6};`}
`;

const MonthScrollDir = { LEFT: -1, RIGHT: +1 };

const SevenDaysCalendar = ({
	inventoryListsMap,
	medianPrice,
	selectedDate,
	onDateSelected,
	selfRef,
	wrapperClass,
	hidePrice,
	sendCalendarOpenedEvent,
	id,
	type,
	currencyCode,
	currenciesMap,
	currentCityCode,
	citiesMap,
	sendNextClickedEvent,
}) => {
	const [firstColIndexs, setFirstColIndexs] = React.useState();
	const [secondColIndexs, setSecondColIndexs] = React.useState();

	const onMonthChange = direction => {
		const monthsLength = [...inventoryListsMap.keys()].length;

		if (direction === MonthScrollDir.LEFT) {
			const updatedFirstIndexes = [
				firstColIndexs[0] - MAX_MONTHS_IN_A_COL,
				firstColIndexs[0],
			];
			setSecondColIndexs(firstColIndexs);
			setFirstColIndexs(updatedFirstIndexes);
		} else {
			const updatedSecondIndexes = secondColIndexs
				? [
						secondColIndexs[1],
						secondColIndexs[1] + MAX_MONTHS_IN_A_COL > monthsLength
							? monthsLength
							: secondColIndexs[1] + MAX_MONTHS_IN_A_COL,
				  ]
				: null;
			setFirstColIndexs(secondColIndexs);
			setSecondColIndexs(updatedSecondIndexes);
		}
		sendNextClickedEvent(type, direction);
	};

	const getDateComponents = month => (
		<DateComponentsWrapper>
			{inventoryListsMap.get(month).map(invDetails => {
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
					<div key={invDetails.key}>
						<StyledDay>{invDetails.day}</StyledDay>
						<DateBig
							isAvailable={invDetails.isAvailable}
							isEmpty={invDetails.isEmpty}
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
							showDay={true}
							selectedDate={selectedDateAsString}
							hidePrice={hidePrice}
						/>
					</div>
				);
			})}
		</DateComponentsWrapper>
	);

	const getCalendarHTML = () => {
		const months = [...inventoryListsMap.keys()];
		const firstColMonths = months.slice(
			firstColIndexs[0],
			firstColIndexs[1],
		);
		const secondColMonths = secondColIndexs
			? months.slice(secondColIndexs[0], secondColIndexs[1])
			: null;
		return (
			<CalendarContainer isSingleCol={!secondColIndexs}>
				{firstColMonths.map((month, index) => (
					<Fragment key={index}>
						<MonthWrapper
							isFirst={index === 0}
							isSingleCol={!secondColIndexs}
						>
							<LSpan className='month-name'>{month}</LSpan>
							{getDateComponents(month)}
						</MonthWrapper>
						{secondColMonths && (
							<MonthWrapper
								isFirst={index === 0}
								isSingleCol={!secondColIndexs}
								isSecondCol
							>
								{secondColMonths.length >= index + 1 && (
									<>
										<LSpan className='month-name'>
											{secondColMonths[index]}
										</LSpan>
										{getDateComponents(
											secondColMonths[index],
										)}
									</>
								)}
							</MonthWrapper>
						)}
					</Fragment>
				))}
			</CalendarContainer>
		);
	};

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

	useEffect(() => {
		const months = [...inventoryListsMap.keys()];
		const length = months.length;
		let firstCol = [
				0,
				length >= MAX_MONTHS_IN_A_COL ? MAX_MONTHS_IN_A_COL : length,
			],
			secondCol =
				length > MAX_MONTHS_IN_A_COL
					? [
							MAX_MONTHS_IN_A_COL,
							length >= MAX_MONTHS_AT_A_TIME
								? MAX_MONTHS_AT_A_TIME
								: length,
					  ]
					: null;

		// If a date is already selected and we have extended calendar
		if (selectedDate && length > MAX_MONTHS_AT_A_TIME) {
			const currSelectedMonth = formatInMonthTitleFormat(selectedDate);
			const selectedDateMonthIndex = months.indexOf(currSelectedMonth);
			let currMonthIndex =
				selectedDateMonthIndex >= 0 ? selectedDateMonthIndex : 0;
			const firstIndex =
				parseInt(currMonthIndex / MAX_MONTHS_IN_A_COL) *
				MAX_MONTHS_IN_A_COL;

			firstCol = [firstIndex, firstIndex + MAX_MONTHS_IN_A_COL];
			secondCol = [
				firstIndex + MAX_MONTHS_IN_A_COL,
				length >= firstIndex + MAX_MONTHS_AT_A_TIME
					? firstIndex + MAX_MONTHS_AT_A_TIME
					: length,
			];

			// if user selects a month in the last col
			if (length <= firstIndex + MAX_MONTHS_IN_A_COL) {
				firstCol = [firstIndex - MAX_MONTHS_IN_A_COL, firstIndex];
				secondCol = [firstIndex, length];
			}
		}

		setFirstColIndexs(firstCol);
		setSecondColIndexs(secondCol);
	}, [selectedDate, inventoryListsMap]);

	useEffect(() => {
		sendCalendarOpenedEvent(id, type);
	}, [id, sendCalendarOpenedEvent, type]);

	if (!firstColIndexs)
		return (
			<DummyCalendar
				selfRef={selfRef}
				type={type}
				inventoryListsMap={inventoryListsMap}
				wrapperClass={wrapperClass}
			/>
		);

	const monthsLength = [...inventoryListsMap.keys()].length;
	return (
		<ModalWrapper>
			<Modal
				open={true}
				containerClassName={'calendar-modal-container'}
				contentClassName={'calendar-content-wrapper'}
			>
				<CalendarWrapper className={wrapperClass} ref={selfRef}>
					{monthsLength > MAX_MONTHS_AT_A_TIME &&
						firstColIndexs[0] !== 0 && (
							<StyledStrip
								isLeft
								onClick={() =>
									onMonthChange(MonthScrollDir.LEFT)
								}
							>
								<RightArrowSvgThicker />
							</StyledStrip>
						)}
					<div>
						{getCalendarHTML()}
						{getFootNote()}
					</div>
					{monthsLength > MAX_MONTHS_AT_A_TIME &&
						secondColIndexs[1] !== monthsLength && (
							<StyledStrip
								onClick={() =>
									onMonthChange(MonthScrollDir.RIGHT)
								}
							>
								<RightArrowSvgThicker />
							</StyledStrip>
						)}
				</CalendarWrapper>
			</Modal>
		</ModalWrapper>
	);
};

const mapStateToProps = state => ({
	currenciesMap: getCurrenciesMap(state),
	currencyCode: getCurrentCurrency(state),
	currentCityCode: getCurrentCityCode(state),
	citiesMap: getCitiesMap(state),
});

export default connect(mapStateToProps)(SevenDaysCalendar);
