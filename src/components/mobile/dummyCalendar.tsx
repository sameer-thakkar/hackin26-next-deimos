import React from 'react';
import styled from 'styled-components';

import { CALENDAR_CONSTS } from 'Constants/constants';

import colors from 'Static/typography/colors';

const { CAL_TYPES, REGULAR_DUMMY_CAL_ROWS_COUNT, DUMMY_CAL_MONTHS_COUNT_MWEB } =
	CALENDAR_CONSTS;

const CalendarContainer = styled.div<{ isSvg?: boolean }>`
	bottom: 0;
	top: ${({ isSvg }) => (isSvg ? '5.6rem' : 0)};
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
	border-radius: 0.8rem 0.8rem 0 0;
	box-shadow: 0px 0px 1px rgba(0, 0, 0, 0.1), 0px 2px 8px rgba(0, 0, 0, 0.1);

	.calendar-content-wrapper {
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	${({ isSvg }) =>
		isSvg &&
		`top: 5.6rem;
			height: calc(100% - 5.6rem);
			box-shadow: none;
			border-radius: 0;
			border: none;`}
`;

const DayListContainer = styled.div`
	width: 100%;
	position: fixed;
	z-index: 1;
	background: ${colors.GREY_DS.G8};
	height: 4.8rem;
	border-radius: 0.8rem 0.8rem 0 0;
`;

const CalendarBody = styled.div`
	margin: 4.8rem 0 8.8rem;
	width: 33.6rem;
`;

const MonthWrapper = styled.div`
	margin: 3.2rem 0 0;

	.month-dates {
		.date-row {
			width: 33.6rem;
			height: 5.8rem;
			background: ${colors.GREY_DS.G8};

			&.row-1,
			&.row-5 {
				width: 24rem;
			}

			&.row-1 {
				margin-left: 9.6rem;
			}
		}

		.days-row {
			width: 100%;
			height: 9rem;
			background: ${colors.GREY_DS.G8};
		}
	}
`;

const MonthTitle = styled.div`
	margin: 0 0 2.4rem 0.5rem;
	height: 2.4rem;
	width: 11.2rem;
	background: ${colors.GREY_DS.G8};
	position: relative;

	&:after {
		content: '';
		position: absolute;
		left: 11rem;
		bottom: 0.5rem;
		margin-left: 1.6rem;
		width: 20.3rem;
		border-bottom: 1px solid ${colors.GREY_DS.G6};
	}
`;

const StyledFootNote = styled.div`
	height: 4.8rem;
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
