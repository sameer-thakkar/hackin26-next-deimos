/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import moment from 'moment-timezone';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Utilities */
import { format } from 'Utils/dateUtils';

/* Components */
import MonthView from 'Components/common/monthView';

/* Assets */
import {
	LeftNoTailArrowSvg,
	RightNoTailArrowSvg,
} from 'Assets/svg/tourListPage';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

const MonthText = styled.span`
	${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
	color: ${colors.GREY['44']};
`;

class DateFilter extends React.Component {
	state = {
		currentDate: this.props.startDate, // to represent current month
	};

	onDateClick = date => {
		const dateString = format(date, 'yyyy-mm-dd');
		const { filterDates, onChange } = this.props;
		if (filterDates.indexOf(dateString) !== -1)
			filterDates.splice(filterDates.indexOf(dateString), 1);
		else {
			filterDates.push(dateString);
		}

		onChange(filterDates);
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

	getCurrentMonthText = () => {
		const { lang = 'en' } = this.props;
		let localeCode = lang;
		if (!localeCode) {
			return;
		}
		if (localeCode === 'zh-hans') {
			localeCode = 'zh-cn';
		} else if (localeCode === 'zh-hant') {
			localeCode = 'zh-tw';
		}
		// Set language from moment JS
		moment.locale(localeCode);
		return moment(this.state.currentDate)?.format('MMMM YYYY') || '';
	};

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
						<LeftNoTailArrowSvg />
					</div>
					<div className='date-filter-current-month'>
						<MonthText className='month-name-span'>
							{this.getCurrentMonthText()}
						</MonthText>
					</div>
					<div
						className={nextMonthClassName}
						onClick={this.onNextMonthClick}
					>
						<RightNoTailArrowSvg />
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
	startDate: PropTypes.object,
	filterDates: PropTypes.object,
	onChange: PropTypes.func,
};

export default DateFilter;
