/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import moment from 'moment';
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


const getWeekDays = () =>
	moment.weekdaysMin().map((wd, index) => (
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
			<DateText className={'day-text'}>
				{format(date, 'd')}
			</DateText>
			<Conditional
				if={
					moment(date).format('MMMM Do YYYY') ===
					moment().format('MMMM Do YYYY')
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
	<div className='month-view'>
		<div className={'week-container'}>{getWeekDays()}</div>
		{getDates(props)}
	</div>
);

MonthView.propTypes = {
	startDate: PropTypes.object,
	onDateClick: PropTypes.func,
	highlightedDates: PropTypes.object,
};

export default MonthView;
