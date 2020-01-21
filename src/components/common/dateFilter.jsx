import React from 'react';
import PropTypes from 'prop-types';
import EmbedSvg from '../core/common/embedSVG';
import DateUtils from 'Utils/dateUtils';
import MonthView from './monthView';

class DateFilter extends React.PureComponent {
	constructor(props, ...args) {
		super(props, ...args);
		this.tourListPageSVG = require('../../../static/svg/tour-list-page.svg');
		this.state = {
			currentDate: props.startDate, // to represent current month
		};
	}

	onDateClick = date => {
		const dateString = DateUtils.format(date, 'yyyy-mm-dd');
		const { filterDates, onChange } = this.props;
		const newFilterDates = filterDates.has(dateString)
			? filterDates.delete(dateString)
			: filterDates.add(dateString);
		onChange(newFilterDates);
	};

	onPrevMonthClick = () => {
		const firstDate = this.props.startDate;
		const { currentDate } = this.state;
		const month = currentDate.getMonth();
		const prevMonth = (month - 1) % 12;
		let prevMonthStart = new Date(
			currentDate.getFullYear() + (month === 0 ? -1 : 0),
			prevMonth,
			1,
		);
		if (prevMonth === firstDate.getMonth()) prevMonthStart = firstDate;
		this.setState({ currentDate: prevMonthStart });
	};

	onNextMonthClick = () => {
		const { currentDate } = this.state;
		const month = currentDate.getMonth();
		const nextMonthStart = new Date(
			currentDate.getFullYear() + (month === 11 ? 1 : 0),
			(month + 1) % 12,
			1,
		);
		this.setState({ currentDate: nextMonthStart });
	};

	getCurrentMonthText = () =>
		DateUtils.format(this.state.currentDate, 'mmmm yyyy');

	isPrevMonthEnabled = () => {
		const firstDate = this.props.startDate;
		const { currentDate } = this.state;
		return currentDate.getMonth() > firstDate.getMonth();
	};

	isNextMonthEnabled = () => {
		const firstDate = this.props.startDate;
		const { currentDate } = this.state;
		return currentDate.getMonth() - firstDate.getMonth() < 3;
	};

	render() {
		const prevMonthClassName = `date-filter-prev-month ${
			this.isPrevMonthEnabled() ? '' : 'disabled'
		}`;
		const nextMonthClassName = `date-filter-next-month ${
			this.isNextMonthEnabled() ? '' : 'disabled'
		}`;
		return (
			<div className='date-filter'>
				<div className='date-filter-month-bar'>
					<div
						className={prevMonthClassName}
						onClick={this.onPrevMonthClick}
					>
						<EmbedSvg
							path={this.tourListPageSVG}
							symbolID='left-no-tail-arrow'
						/>
					</div>
					<div className='date-filter-current-month'>
						<span>{this.getCurrentMonthText()}</span>
					</div>
					<div
						className={nextMonthClassName}
						onClick={this.onNextMonthClick}
					>
						<EmbedSvg
							path={this.tourListPageSVG}
							symbolID='right-no-tail-arrow'
						/>
					</div>
				</div>
				<MonthView
					startDate={this.state.currentDate}
					highlightedDates={this.props.filterDates}
					onDateClick={this.onDateClick}
				/>
			</div>
		);
	}
}

DateFilter.propTypes = {
	startDate: PropTypes.object.isRequired,
	filterDates: PropTypes.object.isRequired,
	onChange: PropTypes.func.isRequired,
};

export default DateFilter;
