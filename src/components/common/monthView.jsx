import React from 'react';
import PropTypes from 'prop-types';
import moment from 'moment';
import Gen from 'Utils/gen';
import DateUtils from 'Utils/dateUtils';
/* Const */
import LSpan from '../core/common/localizedTags/localizedSpan';

const getWeekDays = () =>
	moment.weekdaysMin().map((wd, index) => (
		<div key={index} className='week-day'>
			<LSpan>{wd}</LSpan>
		</div>
	));

const getDate = (date, className = '', onDateClick) => (
	<div
		key={date.getTime()}
		className={`month-view-day ${className}`}
		onClick={() => onDateClick(date)}
	>
		<span>{DateUtils.format(date, 'd')}</span>
	</div>
);

const getDates = ({ startDate, highlightedDates, onDateClick }) => {
	const isHighlighted = date =>
		highlightedDates.includes(DateUtils.format(date, 'yyyy-mm-dd'));
	const prevDates = Gen.range(0, startDate.getDay())
		.filter(n => n >= 0)
		.map(n => n - startDate.getDay())
		.map(n => DateUtils.addDay(startDate, n))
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
	const monthEnd = DateUtils.addDay(nextMonthStart, -1);
	const monthDates = Gen.range(startDate.getDate(), monthEnd.getDate() + 1) // end is exclusive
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
	const nextDates = Gen.range(nextMonthStart.getDay(), 7)
		.map(n => n - nextMonthStart.getDay())
		.map(n => DateUtils.addDay(nextMonthStart, n))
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
		{getWeekDays()}
		{getDates(props)}
	</div>
);

MonthView.propTypes = {
	startDate: PropTypes.object.isRequired,
	onDateClick: PropTypes.func.isRequired,
	highlightedDates: PropTypes.object.isRequired,
};

export default MonthView;
