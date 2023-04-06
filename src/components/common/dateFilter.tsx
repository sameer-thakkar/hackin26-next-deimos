
import React from 'react';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import MonthView from 'Components/common/monthView';

import {
	LeftNoTailArrowSvg,
	RightNoTailArrowSvg,
} from 'Assets/svg/tourListPage';

import { format } from 'Utils/dateUtils';
import dayjs from 'Utils/dayjsUtil';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const MonthText = styled.span`
	${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
	color: ${colors.GREY['44']};
`;

type Props = {
	startDate?: any;
	filterDates?: any;
	onChange?: (...args: any[]) => any;
};

type State = any;

class DateFilter extends React.Component<Props, State> {
	state = {
		currentDate: this.props.startDate, // to represent current month
	};

	onDateClick = (date: any) => {
		const dateString = format(date, 'yyyy-mm-dd');
		const { filterDates, onChange } = this.props;
		if (filterDates.indexOf(dateString) !== -1)
			filterDates.splice(filterDates.indexOf(dateString), 1);
		else {
			filterDates.push(dateString);
		}

		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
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
		// @ts-expect-error TS(2339): Property 'lang' does not exist on type 'Readonly<P... Remove this comment to see the full error message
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
		dayjs.locale(localeCode);
		return dayjs(this.state.currentDate)?.format('MMMM YYYY') || '';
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

export default DateFilter;
