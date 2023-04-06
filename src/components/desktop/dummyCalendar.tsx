import React from 'react';
import styled from 'styled-components';

/* Components, Assets */
import Modal from 'Components/common/modalRevamped';

import { RightArrowSvgThicker } from 'Assets/svg/productPage';

import { CALENDAR_CONSTS } from 'Constants/constants';

/* Colors */
import colors from 'Static/typography/colors';

const {
	CAL_TYPES,
	SEVEN_DAY_CAL: { MAX_MONTHS_IN_A_COL },
	REGULAR_DUMMY_CAL_ROWS_COUNT,
} = CALENDAR_CONSTS;

const CalendarContainer = styled.div`
	background: ${colors.WHITE};
	border-radius: 0.8rem;
	box-shadow: 0px 0px 1px rgba(0, 0, 0, 0.1), 0px 2px 8px rgba(0, 0, 0, 0.1);
	border: 1px solid ${colors.GREY['EB']};

	.calendar-content {
		display: flex;
	}
`;

const MonthWrapper = styled.div``;

const TopBar = styled.div<{ isSingleMonth?: boolean; isSecondMonth?: boolean }>`
	padding: ${({ isSingleMonth, isSecondMonth }) =>
		isSingleMonth
			? '1.6rem 4.4rem 1.2rem'
			: isSecondMonth
			? '1.6rem 4.4rem 1.2rem 2rem'
			: '1.6rem 2rem 1.2rem 4.4rem'};
	border-bottom: 1px solid ${colors.GREY_DS.G6};
	position: relative;

	.month-name {
		margin-left: 1.6rem;
		height: 2.8rem;
		width: 16rem;
		background: ${colors.GREY_DS.G8};
	}

	.week-days {
		margin-top: 1.2rem;
		background: ${colors.GREY_DS.G8};
		width: 42rem;
		height: 2rem;
	}

	.arrow {
		position: absolute;
		top: 2.4rem;
		right: 1.6rem;

		&.arrow-left {
			left: 1.6rem;
			right: unset;
			transform: rotate(180deg);
		}
	}
`;

const CalendarBody = styled.div<{
	isSingleMonth?: boolean;
	isSecondMonth?: boolean;
}>`
	padding: ${({ isSingleMonth, isSecondMonth }) =>
		isSingleMonth
			? '2.2rem 4.4rem 2.4rem'
			: isSecondMonth
			? '2.2rem 4.4rem 2.4rem 2rem'
			: '2.2rem 2rem 2.4rem 4.4rem'};

	.date-row {
		width: 42rem;
		height: 6rem;
		margin-top: 0.4rem;
		border-radius: 0.4rem;
		background: ${colors.GREY_DS.G8};

		&.row-1,
		&.row-5 {
			width: 30rem;
		}

		&.row-1 {
			margin-left: 12rem;
		}
	}
`;

const FootNote = styled.div`
	margin: 0 4.4rem;
	padding: 1.2rem 1.6rem 1.6rem;
	border-top: 1px dashed ${colors.GREY_DS.G6};

	.footnote-content {
		background: ${colors.GREY_DS.G8};
		height: 1.6rem;
		width: 24.6rem;
	}
`;

const ColumnWrapper = styled.div``;

const MonthRow = styled.div<{
	isFirst?: boolean;
	isFirstCol?: boolean;
	hasTwoCol?: boolean;
}>`
	padding: ${({ hasTwoCol, isFirstCol }) =>
		!hasTwoCol
			? '1.6rem 4.4rem'
			: isFirstCol
			? '1.6rem 2rem 1.6rem 4.4rem'
			: '1.6rem 4.4rem 1.6rem 2rem'};
	border-top: ${({ isFirst }) =>
		isFirst ? 'none' : `1px solid ${colors.GREY_DS.G6}`};

	.month-name {
		margin-left: 1.6rem;
		width: 16rem;
		height: 2.8rem;
		background: ${colors.GREY_DS.G8};
	}

	.month-dates {
		margin-top: 2rem;
		width: 42rem;
		height: 8.8rem;
		background: ${colors.GREY_DS.G8};
	}
`;

const CalendarWrapper = styled.div`
	position: absolute;
	margin-top: 0.4rem;
	background: ${colors.WHITE};
	border: 1px solid ${colors.GREY_DS.G6};
	border-radius: 0.4rem;
	box-shadow: 0px 0px 1px rgba(0, 0, 0, 0.1), 0px 2px 8px rgba(0, 0, 0, 0.1);
	z-index: 1;
	width: 24.2rem;
`;

const StyledDate = styled.div`
	height: 4.2rem;
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 1.2rem;

	.formatted-date {
		width: 8.4rem;
		height: 1.6rem;
		background: ${colors.GREY_DS.G8};
	}

	.price {
		margin-left: 3.2rem;
		width: 10.2rem;
		height: 1.8rem;
		background: ${colors.GREY_DS.G8};
	}
`;

// @ts-expect-error TS(7031): Binding element 'type' implicitly has an 'any' typ... Remove this comment to see the full error message
const DummyCalendar = ({ type, inventoryListsMap, wrapperClass, selfRef }) => {
	const getDateListCalendar = () => {
		return (
			<CalendarWrapper ref={selfRef} className={wrapperClass}>
				{Array(6)
					// @ts-expect-error TS(2554): Expected 1-3 arguments, but got 0.
					.fill()
					// @ts-expect-error TS(6133): 'x' is declared but its value is never read.
					.map((x, index) => (
						<StyledDate key={index}>
							<div className='formatted-date' />
							<div className='price' />
						</StyledDate>
					))}
			</CalendarWrapper>
		);
	};

	const getSevenDaysCalendar = () => {
		const isSevenDaysWideCalendar =
			[...inventoryListsMap.keys()].length > MAX_MONTHS_IN_A_COL
				? true
				: false;

		const getMonth = (isFirst: any, isFirstCol: any, hasTwoCol: any) => (
			<MonthRow
				isFirst={isFirst}
				isFirstCol={isFirstCol}
				hasTwoCol={hasTwoCol}
			>
				<div className='month-name' />
				<div className='month-dates' />
			</MonthRow>
		);

		const getColumnWrapper = (isFirstCol: any, hasTwoCol: any) => (
			<ColumnWrapper>
				{Array(MAX_MONTHS_IN_A_COL)
					// @ts-expect-error TS(2554): Expected 1-3 arguments, but got 0.
					.fill()
					// @ts-expect-error TS(6133): 'x' is declared but its value is never read.
					.map((x, index) =>
						getMonth(index === 0, isFirstCol, hasTwoCol),
					)}
			</ColumnWrapper>
		);

		return (
			<Modal
				open={true}
				containerClassName={'calendar-modal-container'}
				contentClassName={'calendar-content-wrapper'}
			>
				<CalendarContainer ref={selfRef} className={wrapperClass}>
					<div className='calendar-content'>
						{getColumnWrapper(true, isSevenDaysWideCalendar)}
						{isSevenDaysWideCalendar &&
							getColumnWrapper(false, true)}
					</div>
					<FootNote>
						<div className='footnote-content'></div>
					</FootNote>
				</CalendarContainer>
			</Modal>
		);
	};

	const getRegularCalendar = () => {
		const isSingleMonth = [...inventoryListsMap.keys()].length === 1;

		// @ts-expect-error TS(7006): Parameter 'isSingleMonth' implicitly has an 'any' ... Remove this comment to see the full error message
		const getMonthWrapper = (isSingleMonth, isSecondMonth = false) => (
			<MonthWrapper>
				<TopBar
					isSingleMonth={isSingleMonth}
					isSecondMonth={isSecondMonth}
				>
					{!isSingleMonth && !isSecondMonth && (
						<div className='arrow arrow-left'>
							<RightArrowSvgThicker />
						</div>
					)}
					<div className='month-name' />
					<div className='week-days' />
					{isSecondMonth && (
						<div className='arrow arrow-right'>
							<RightArrowSvgThicker />
						</div>
					)}
				</TopBar>
				<CalendarBody
					isSingleMonth={isSingleMonth}
					isSecondMonth={isSecondMonth}
				>
					{Array(REGULAR_DUMMY_CAL_ROWS_COUNT)
						// @ts-expect-error TS(2554): Expected 1-3 arguments, but got 0.
						.fill()
						.map((_, i) => (
							<div key={i} className={`date-row row-${i + 1}`} />
						))}
				</CalendarBody>
			</MonthWrapper>
		);

		return (
			<Modal
				open={true}
				containerClassName={'calendar-modal-container'}
				contentClassName={'calendar-content-wrapper'}
			>
				<CalendarContainer ref={selfRef} className={wrapperClass}>
					<div className='calendar-content'>
						{getMonthWrapper(isSingleMonth)}
						{!isSingleMonth && getMonthWrapper(isSingleMonth, true)}
					</div>
					<FootNote>
						<div className='footnote-content'></div>
					</FootNote>
				</CalendarContainer>
			</Modal>
		);
	};

	const getCalendarComponent = () => {
		switch (type) {
			case CAL_TYPES.DATE_LIST_CALENDAR:
				return getDateListCalendar();
			case CAL_TYPES.SEVEN_DAY_CALENDAR:
				return getSevenDaysCalendar();
			default:
				return getRegularCalendar();
		}
	};

	return getCalendarComponent();
};

export default DummyCalendar;
