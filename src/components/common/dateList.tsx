import React from 'react';

import { formatDateToYYYYMMDD } from 'Utils/dateUtils';

type Props = {
	dateList?: any;
	selectedDate?: any;
	clickable?: any;
	onDateChange?: (...args: any[]) => any;
};

/**
 * Date list component used in stickybooker
 */

class DateList extends React.Component<Props> {
	getSearchedDatesComponent() {
		const dateToDay = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
		return this.props.dateList.map((date: any, index: any) => {
			const dateKey = formatDateToYYYYMMDD(date);
			const clickableDiv = this.props.clickable?.[date];
			return (
				<div
					key={index}
					className={`${clickableDiv ? 'possible' : ''} ${
						this.props.selectedDate &&
						date.getTime() === this.props.selectedDate.getTime()
							? 'selected'
							: ''
					} date-list-item`}
					onClick={() => {
						if (clickableDiv === true) {
							// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
							this.props.onDateChange(dateKey);
						}
					}}
				>
					<div className='date-list-item-inner-wrapper'>
						<div className='date-list-day'>
							<span>{dateToDay[date.getDay()]}</span>
						</div>
						<div className='date-list-date'>
							<span>{date.getDate()}</span>
						</div>
					</div>
				</div>
			);
		});
	}

	render() {
		const searchedDatesComponent = this.getSearchedDatesComponent();
		return <div className='date-list'>{searchedDatesComponent}</div>;
	}
}

export default DateList;
