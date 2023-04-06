import React, { Fragment, useEffect } from 'react';
import { connect } from 'react-redux';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import DateBig from 'Containers/common/dateBig';

import LSpan from 'Components/common/localizedTags/localizedSpan';
/* Components, Assets */
import Modal from 'Components/common/modalRevamped';
import DummyCalendar from 'Components/desktop/dummyCalendar';

import { RightArrowSvgThicker } from 'Assets/svg/productPage';

import { format, formatInMonthTitleFormat } from 'Utils/dateUtils';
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
	grid-template-columns: ${({
		// @ts-expect-error TS(2339): Property 'isSingleCol' does not exist on type 'Pic... Remove this comment to see the full error message
		isSingleCol,
	}) => (isSingleCol ? 'auto' : 'max-content max-content')};
`;

const MonthWrapper = styled.div<{
	isSingleCol?: boolean;
	isSecondCol?: boolean;
}>`
	padding: ${({ isSingleCol, isSecondCol }) =>
		isSingleCol
			? '1.6rem 4.4rem'
			: !isSecondCol
			? '1.6rem 2rem 1.6rem 4.4rem'
			: '1.6rem 4.4rem 1.6rem 2rem'};
	border-top: ${({
		// @ts-expect-error TS(2339): Property 'isFirst' does not exist on type 'Pick<De... Remove this comment to see the full error message
		isFirst,
	}) => (isFirst ? 'none' : `1px solid ${colors.GREY_DS.G6}`)};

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

	${({
		// @ts-expect-error TS(2339): Property 'isLeft' does not exist on type 'Pick<Det... Remove this comment to see the full error message
		isLeft,
	}) =>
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
}: any) => {
	const [firstColIndexs, setFirstColIndexs] = React.useState();
	const [secondColIndexs, setSecondColIndexs] = React.useState();

	const onMonthChange = (direction: any) => {
		const monthsLength = [...inventoryListsMap.keys()].length;

		if (direction === MonthScrollDir.LEFT) {
			const updatedFirstIndexes = [
				// @ts-expect-error TS(2532): Object is possibly 'undefined'.
				firstColIndexs[0] - MAX_MONTHS_IN_A_COL,
				// @ts-expect-error TS(2532): Object is possibly 'undefined'.
				firstColIndexs[0],
			];
			setSecondColIndexs(firstColIndexs);
			// @ts-expect-error TS(2345): Argument of type 'any[]' is not assignable to para... Remove this comment to see the full error message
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
			// @ts-expect-error TS(2345): Argument of type 'number[] | null' is not assignab... Remove this comment to see the full error message
			setSecondColIndexs(updatedSecondIndexes);
		}
		sendNextClickedEvent(type, direction);
	};

	const getDateComponents = (month: any) => (
		<DateComponentsWrapper>
			{inventoryListsMap.get(month).map((invDetails: any) => {
				const { priceTag, date } = invDetails;
				const dateAsString = String(new Date(date).getUTCDate());
				const selectedDateAsString = String(selectedDate);
				const fullDateAsString = format(date, 'yyyy-mm-dd', true);
				let displayCurrency,
					displayPrice,
					displayCutPrice,
					isMinPriceDate = false,
					// @ts-expect-error TS(7034): Variable 'isFaded' implicitly has type 'any' in so... Remove this comment to see the full error message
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
							// @ts-expect-error TS(2322): Type 'any' is not assignable to type 'never'.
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
									// @ts-expect-error TS(7005): Variable 'isFaded' implicitly has an 'any' type.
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
			// @ts-expect-error TS(2532): Object is possibly 'undefined'.
			firstColIndexs[0],
			// @ts-expect-error TS(2532): Object is possibly 'undefined'.
			firstColIndexs[1],
		);
		const secondColMonths = secondColIndexs
			? months.slice(secondColIndexs[0], secondColIndexs[1])
			: null;
		return (
			// @ts-expect-error TS(2769): No overload matches this call.
			<CalendarContainer isSingleCol={!secondColIndexs}>
				{firstColMonths.map((month, index) => (
					<Fragment key={index}>
						<MonthWrapper
							// @ts-expect-error TS(2769): No overload matches this call.
							isFirst={index === 0}
							isSingleCol={!secondColIndexs}
						>
							<LSpan className='month-name'>{month}</LSpan>
							{getDateComponents(month)}
						</MonthWrapper>
						{secondColMonths && (
							<MonthWrapper
								// @ts-expect-error TS(2769): No overload matches this call.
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
				// @ts-expect-error TS(2345): Argument of type 'number' is not assignable to par... Remove this comment to see the full error message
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

		// @ts-expect-error TS(2345): Argument of type 'number[]' is not assignable to p... Remove this comment to see the full error message
		setFirstColIndexs(firstCol);
		// @ts-expect-error TS(2345): Argument of type 'number[] | null' is not assignab... Remove this comment to see the full error message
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
								// @ts-expect-error TS(2769): No overload matches this call.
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
						// @ts-expect-error TS(2532): Object is possibly 'undefined'.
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

const mapStateToProps = (state: any) => ({
	currenciesMap: getCurrenciesMap(state),
	currencyCode: getCurrentCurrency(state),
	currentCityCode: getCurrentCityCode(state),
	citiesMap: getCitiesMap(state),
});

export default connect(mapStateToProps)(SevenDaysCalendar);
