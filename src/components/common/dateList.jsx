import React from 'react';
import PropTypes from 'prop-types';
import { formatDateToYYYYMMDD } from 'Utils/dateUtils';

/**
 * Date list component used in stickybooker
 * @author bhavya
 */

class DateList extends React.Component {
	static propTypes = {
		dateList: PropTypes.object.isRequired,
		selectedDate: PropTypes.object,
		clickable: PropTypes.object.isRequired,
		onDateChange: PropTypes.func.isRequired,
	};

	getSearchedDatesComponent() {
		const dateToDay = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
		return this.props.dateList.map((date, index) => {
			const dateKey = formatDateToYYYYMMDD(date);
			const clickableDiv = this.props.clickable.has(date);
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
