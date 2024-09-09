import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';

import { addDay, format } from 'Utils/dateUtils';
import dayjs from 'Utils/dayjsUtil';
import { range } from 'Utils/gen';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const DayText = styled.span`
	${getFontDetailsByLabel(TYPE_LABELS.TABLE_REGULAR_HEAVY)};
	color: ${colors.GREY['88']};
`;

const DateText = styled.span`
	${getFontDetailsByLabel(TYPE_LABELS.TABLE_MEDIUM_HEAVY)};
	color: ${colors.GREY['66']};
`;

const MonthViewStyled = styled.div`
	overflow: auto;
	cursor: pointer;
	width: 17.625rem;

	.week-container {
		display: flex;
		width: 17.625rem;
		background: ${colors.GREY_DS.G8};
		border-radius: 0.25rem;
	}

	.week-day,
	.month-view-day {
		display: inline-block;
		text-align: center;
		width: 2.1429rem;
		margin: 0 0.125rem;
		height: 2rem;
		vertical-align: middle;
		line-height: 2.1429rem;
		text-transform: capitalize;
		position: relative;
	}

	.today-date {
		width: 0.25rem;
		height: 0.25rem;
		border-radius: 50%;
		background: ${colors.PURPS};
		position: absolute;
		top: 1.5rem;
		left: 0.8839rem;
	}

	.month-view-day {
		cursor: pointer;
		margin-top: 0.75rem;

		&.prev,
		&.next {
			visibility: hidden;
		}

		&.highlighted {
			border-radius: 0.375rem;
			background: ${colors.PURPS_LEVEL[10]};

			span.day-text {
				color: ${colors.PURPS};
			}
		}

		&:hover {
			border-radius: 0.375rem;
			background: ${colors.GREY_DS.G7};
		}
	}

	.week-text {
		font-size: 0.875rem;
		color: ${colors.GREY_DS.G4};
		line-height: 0.7143rem;
	}

	.day-text {
		font-size: 0.9375rem;
		color: ${colors.GREY_DS.G3};
		line-height: 0.8333rem;
	}

	@media (max-width: 768px) {
		overflow: auto;
		cursor: pointer;
		width: calc(100vw - 3rem);

		.week-container {
			display: flex;
			width: calc(100vw - 3rem);
			background: ${colors.GREY_DS.G8};
			border-radius: 0.25rem;
		}

		.week-day,
		.month-view-day {
			display: inline-block;
			text-align: center;
			width: calc(14.2857142857vw - 0.4286rem - 0.25rem);
			margin: 0 0.125rem;
			height: 2rem;
			vertical-align: middle;
			line-height: calc(14.2857142857vw - 0.4286rem - 0.5rem);
			text-transform: capitalize;
			position: relative;
		}

		.today-date {
			width: 0.25rem;
			height: 0.25rem;
			border-radius: 50%;
			background: ${colors.PURPS};
			position: absolute;
			top: 1.7188rem;
			left: calc(7.142855vw - 0.5179rem);
		}

		.month-view-day {
			cursor: pointer;
			margin-top: 0.75rem;

			&.prev,
			&.next {
				visibility: hidden;
			}

			&.highlighted {
				border-radius: 0.375rem;
				background: ${colors.PURPS};

				span.day-text {
					color: ${colors.WHITE};
				}
			}
		}

		.week-text {
			font-size: 0.875rem;
			color: ${colors.GREY_DS.G4};
			line-height: 0.7143rem;
		}

		.day-text {
			font-size: 0.9375rem;
			color: ${colors.GREY_DS.G3};
			line-height: 0.8333rem;
		}
	}
`;

const getWeekDays = () =>
	dayjs.weekdaysMin().map((wd, index) => (
		<div key={index} className='week-day'>
			<DayText className={'week-text'}>{wd}</DayText>
		</div>
	));

// @ts-expect-error TS(7006): Parameter 'date' implicitly has an 'any' type.
const getDate = (date, className = '', onDateClick) => {
	return (
		<div
			key={date.getTime()}
			className={`month-view-day ${className}`}
			onClick={() => onDateClick(date)}
		>
			<DateText className={'day-text'}>{format(date, 'd')}</DateText>

			<Conditional
				if={
					dayjs(date).format('MMMM Do YYYY') ===
					dayjs().format('MMMM Do YYYY')
				}
			>
				<div className={'today-date'} />
			</Conditional>
		</div>
	);
};

const getDates = ({ startDate, highlightedDates, onDateClick }: any) => {
	const isHighlighted = (date: any) =>
		highlightedDates.includes(format(date, 'yyyy-mm-dd'));
	const prevDates = range(0, startDate.getDay())
		.filter(n => n >= 0)
		.map(n => n - startDate.getDay())
		.map(n => addDay(startDate, n))
		.map(date =>
			getDate(
				date,
				`prev ${isHighlighted(date) ? 'highlighted' : ''}`,
				onDateClick,
			),
		);
	const month = startDate.getMonth();
	const nextMonthStart = new Date(
		startDate.getFullYear() + (month === 11 ? 1 : 0),
		(month + 1) % 12,
		1,
	);
	const monthEnd = addDay(nextMonthStart, -1);
	const monthDates = range(startDate.getDate(), monthEnd.getDate() + 1) // end is exclusive
		.map(
			dateOfMonth =>
				new Date(startDate.getFullYear(), month, dateOfMonth),
		)
		.map(date =>
			getDate(
				date,
				isHighlighted(date) ? 'highlighted' : '',
				onDateClick,
			),
		);
	const nextDates = range(nextMonthStart.getDay(), 7)
		.map(n => n - nextMonthStart.getDay())
		.map(n => addDay(nextMonthStart, n))
		.map(date =>
			getDate(
				date,
				`next ${isHighlighted(date) ? 'highlighted' : ''}`,
				onDateClick,
			),
		);
	return [...prevDates, ...monthDates, ...nextDates];
};

type MonthViewProps = {
	startDate?: any;
	onDateClick?: (...args: any[]) => any;
	highlightedDates?: any;
};

const MonthView = (props: MonthViewProps) => (
	<MonthViewStyled className='month-view'>
		<div className={'week-container'}>{getWeekDays()}</div>
		{getDates(props)}
	</MonthViewStyled>
);

export default MonthView;
