/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import dayjs from 'Utils/dayjsUtil';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Utilities */
import { range } from 'Utils/gen';
import { addDay, format } from 'Utils/dateUtils';

/* Components */
import Conditional from 'Components/common/conditional';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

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
	width: 28.2em;

	.week-container {
		display: flex;
		width: 28.2em;
		background: ${colors.GREY_DS.G8};
		border-radius: 0.4em;
	}

	.week-day,
	.month-view-day {
		display: inline-block;
		text-align: center;
		width: 3.42857142857rem;
		margin: 0 0.2rem;
		height: 3.2em;
		vertical-align: middle;
		line-height: 3.42857142857em;
		text-transform: capitalize;
		position: relative;
	}

	.today-date {
		width: 0.4em;
		height: 0.4em;
		border-radius: 50%;
		background: ${colors.PURPS};
		position: absolute;
		top: 2.4em;
		left: 1.414285715em;
	}

	.month-view-day {
		cursor: pointer;
		margin-top: 1.2em;

		&.prev,
		&.next {
			visibility: hidden;
		}

		&.highlighted {
			border-radius: 0.6em;
			background: ${colors.PURPS_LEVEL[10]};

			span.day-text {
				color: ${colors.PURPS};
			}
		}

		&:hover {
			border-radius: 0.6em;
			background: ${colors.GREY_DS.G7};
		}
	}

	.week-text {
		font-size: 1.4em;
		color: ${colors.GREY_DS.G4};
		line-height: 1.1428571429em;
	}

	.day-text {
		font-size: 1.5em;
		color: ${colors.GREY_DS.G3};
		line-height: 1.3333333333em;
	}

	@media (max-width: 768px) {
		overflow: auto;
		cursor: pointer;
		width: calc(100vw - 4.8em);

		.week-container {
			display: flex;
			width: calc(100vw - 4.8em);
			background: ${colors.GREY_DS.G8};
			border-radius: 0.4em;
		}

		.week-day,
		.month-view-day {
			display: inline-block;
			text-align: center;
			width: calc(14.2857142857vw - 0.6857142857142rem - 0.4rem);
			margin: 0 0.2rem;
			height: 3.2em;
			vertical-align: middle;
			line-height: calc(14.2857142857vw - 0.6857142857142em - 0.8em);
			text-transform: capitalize;
			position: relative;
		}

		.today-date {
			width: 0.4em;
			height: 0.4em;
			border-radius: 50%;
			background: ${colors.PURPS};
			position: absolute;
			top: 2.75em;
			left: calc(7.142855vw - 0.82857em);
		}

		.month-view-day {
			cursor: pointer;
			margin-top: 1.2em;

			&.prev,
			&.next {
				visibility: hidden;
			}

			&.highlighted {
				border-radius: 0.6em;
				background: ${colors.PURPS};

				span.day-text {
					color: ${colors.WHITE};
				}
			}
		}

		.week-text {
			font-size: 1.4em;
			color: ${colors.GREY_DS.G4};
			line-height: 1.1428571429em;
		}

		.day-text {
			font-size: 1.5em;
			color: ${colors.GREY_DS.G3};
			line-height: 1.3333333333em;
		}
	}
`;

const getWeekDays = () =>
	dayjs.weekdaysMin().map((wd, index) => (
		<div key={index} className='week-day'>
			<DayText className={'week-text'}>{wd}</DayText>
		</div>
	));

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

const getDates = ({ startDate, highlightedDates, onDateClick }) => {
	const isHighlighted = date =>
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

const MonthView = props => (
	<MonthViewStyled className='month-view'>
		<div className={'week-container'}>{getWeekDays()}</div>
		{getDates(props)}
	</MonthViewStyled>
);

MonthView.propTypes = {
	startDate: PropTypes.object,
	onDateClick: PropTypes.func,
	highlightedDates: PropTypes.object,
};

export default MonthView;
