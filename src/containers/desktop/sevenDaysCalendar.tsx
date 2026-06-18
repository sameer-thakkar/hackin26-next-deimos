import { Fragment, useEffect, useState } from 'react';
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

import DateBig from 'Containers/common/dateBig';

import LSpan from 'Components/common/localizedTags/localizedSpan';
/* Components, Assets */
import Modal from 'Components/common/modalRevamped';
import DummyCalendar from 'Components/desktop/dummyCalendar';

import { RightArrowSvgThicker } from 'Assets/svg/productPage';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { format, formatInMonthTitleFormat } from 'Utils/dateUtils';
import { getCurrenciesMap, getCurrentCurrency } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { CALENDAR_CONSTS } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const { SEVEN_DAY_CAL } = CALENDAR_CONSTS;
const { MAX_MONTHS_IN_A_COL, MAX_MONTHS_AT_A_TIME } = SEVEN_DAY_CAL;

const ModalWrapper = styled.div``;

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

const CalendarWrapper = styled.div`
	background: ${colors.WHITE};
	border-radius: 0.5rem;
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
			? '1rem 2.75rem'
			: !isSecondCol
			? '1rem 1.25rem 1rem 2.75rem'
			: '1rem 2.75rem 1rem 1.25rem'};
	border-top: ${({
		// @ts-expect-error TS(2339): Property 'isFirst' does not exist on type 'Pick<De... Remove this comment to see the full error message
		isFirst,
	}) => (isFirst ? 'none' : `1px solid ${colors.GREY_DS.G6}`)};

	.month-name {
		margin-left: 1rem;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
	}
`;

const DateComponentsWrapper = styled.div`
	display: flex;
	margin-top: 1.25rem;
`;

const StyledDay = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
	width: 3.75rem;
	color: ${colors.GREY_DS.G4};
	margin-bottom: 0.5rem;
	text-align: center;
`;

const StyledFootNote = styled.div`
	border-top: 1px dashed ${colors.GREY_DS.G6};
	padding: 0.75rem 0 0 1rem;
	margin: 0 2.75rem 1rem;

	.calendar-footnote {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_XS)};
		color: ${colors.GREY['75']};
	}
`;

const StyledStrip = styled.div`
	width: 2.5rem;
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
	currentCity,
	sendNextClickedEvent,
	showOriginalPriceAsPrimary = false,
}: any) => {
	const intl = useIntlAdapter();
	const [firstColIndexs, setFirstColIndexs] = useState();
	const [secondColIndexs, setSecondColIndexs] = useState();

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
					isMinPriceDate = false;

				if (priceTag) {
					const { price, originalPrice, currency } = priceTag;
					displayCurrency = currency;
					displayPrice = showOriginalPriceAsPrimary
						? originalPrice
						: price;
					isMinPriceDate = displayPrice <= medianPrice;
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
							fullDate={fullDateAsString}
							isMinPrice={isMinPriceDate}
							onClick={() =>
								onDateSelected(
									fullDateAsString,
									priceTag,
									type,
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
			currencyCode || currentCity?.country?.currency?.code || 'USD';
		const symbol = currenciesMap?.[currencyName]?.localSymbol || '$';

		return (
			<StyledFootNote>
				<span className='calendar-footnote'>
					*{' '}
					{intl.formatMessage(
						'HORIZONTAL_DATE_LIST.FOOTNOTE',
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
				ariaLabel='Select a date'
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
						<LimitedDatesStrip>
							<LSpan className='limited-dates-text'>
								{intl.t('LIMITED_DATES_AVAILABLE')}
							</LSpan>
						</LimitedDatesStrip>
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

const mapStateToProps = (state: any, ownProps: any) => {
	const zState = ownProps?.zState ?? {};
	return {
		currenciesMap: getCurrenciesMap(state),
		currencyCode: getCurrentCurrency(state),
		currentCity: getZCurrentCity(zState),
	};
};

const selectSevenDaysCalendarZState = (state: TStoreState) => ({
	currentCityCode: getZCurrentCityCode(state),
	cities: getZCitiesMap(state),
});

const ConnectedSevenDaysCalendar = (ownProps: any) => {
	const zState = useZStore(selectSevenDaysCalendarZState);
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, { ...ownProps, zState }),
	);
	const dispatch = useAppDispatch();
	return (
		<SevenDaysCalendar {...ownProps} {...stateProps} dispatch={dispatch} />
	);
};

export default ConnectedSevenDaysCalendar;
