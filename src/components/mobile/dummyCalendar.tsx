import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { CALENDAR_CONSTS } from 'Constants/constants';

import colors from 'Static/typography/colors';

const { CAL_TYPES, REGULAR_DUMMY_CAL_ROWS_COUNT, DUMMY_CAL_MONTHS_COUNT_MWEB } =
	CALENDAR_CONSTS;

const CalendarContainer = styled.div<{ isSvg?: boolean }>`
	bottom: 0;
	top: ${({ isSvg }) => (isSvg ? '3.5rem' : 0)};
	position: fixed;
	background: rgb(68 68 68 / 50%);
	z-index: 1001;
	width: 100%;
`;

const CalendarWrapper = styled.div<{ isSvg?: boolean }>`
	height: 76vh;
	width: 100%;
	position: fixed;
	bottom: 0;
	overflow-y: scroll;
	background: ${colors.WHITE};
	border-radius: 0.5rem 0.5rem 0 0;
	box-shadow: 0px 0px 1px rgba(0, 0, 0, 0.1), 0px 2px 8px rgba(0, 0, 0, 0.1);

	.calendar-content-wrapper {
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	${({ isSvg }) =>
		isSvg &&
		`top: 3.5rem;
            height: calc(100% - 3.5rem);
            box-shadow: none;
            border-radius: 0;
            border: none;`}
`;

const DayListContainer = styled.div`
	width: 100%;
	position: fixed;
	z-index: 1;
	background: ${colors.GREY_DS.G8};
	height: 3rem;
	border-radius: 0.5rem 0.5rem 0 0;
`;

const CalendarBody = styled.div`
	margin: 3rem 0 5.5rem;
	width: 21rem;
`;

const MonthWrapper = styled.div`
	margin: 2rem 0 0;

	.month-dates {
		.date-row {
			width: 21rem;
			height: 3.625rem;
			background: ${colors.GREY_DS.G8};

			&.row-1,
			&.row-5 {
				width: 15rem;
			}

			&.row-1 {
				margin-left: 6rem;
			}
		}

		.days-row {
			width: 100%;
			height: 5.625rem;
			background: ${colors.GREY_DS.G8};
		}
	}
`;

const MonthTitle = styled.div`
	margin: 0 0 1.5rem 0.3125rem;
	height: 1.5rem;
	width: 7rem;
	background: ${colors.GREY_DS.G8};
	position: relative;

	&:after {
		content: '';
		position: absolute;
		left: 6.875rem;
		bottom: 0.3125rem;
		margin-left: 1rem;
		width: 12.6875rem;
		border-bottom: 1px solid ${colors.GREY_DS.G6};
	}
`;

const StyledFootNote = styled.div`
	height: 3rem;
	background: ${colors.GREY_DS.G7};
	position: fixed;
	bottom: 0;
	width: 100%;
`;

// @ts-expect-error TS(7031): Binding element 'type' implicitly has an 'any' typ... Remove this comment to see the full error message
const DummyCalendar = ({ type, isSvg, selfRef, wrapperClass }) => {
	const getMonthWrapper = () => (
		<MonthWrapper>
			<MonthTitle />
			{type === CAL_TYPES.REGULAR_CALENDAR ? (
				<div className='month-dates'>
					{Array(REGULAR_DUMMY_CAL_ROWS_COUNT)
						// @ts-expect-error TS(2554): Expected 1-3 arguments, but got 0.
						.fill()
						.map((_, i) => (
							<div key={i} className={`date-row row-${i + 1}`} />
						))}
				</div>
			) : (
				<div className='month-dates'>
					<div className='days-row' />
				</div>
			)}
		</MonthWrapper>
	);

	return (
		<CalendarContainer className={wrapperClass} isSvg={isSvg}>
			<CalendarWrapper ref={selfRef} isSvg={isSvg}>
				<div className='calendar-content-wrapper'>
					<DayListContainer />
					<CalendarBody>
						{Array(DUMMY_CAL_MONTHS_COUNT_MWEB)
							// @ts-expect-error TS(2554): Expected 1-3 arguments, but got 0.
							.fill()
							.map(() => getMonthWrapper())}
					</CalendarBody>
					<StyledFootNote />
				</div>
			</CalendarWrapper>
		</CalendarContainer>
	);
};

export default DummyCalendar;
