import React from 'react';
import moment from 'moment';
import PropTypes from 'prop-types';
import { List } from 'immutable';
import HorizontalScroll from './horizontalScroll';
import DateUtils from 'Utils/dateUtils';
import PricingUtils from 'Utils/pricingUtils';

class DatePickerSmall extends React.PureComponent {
	static propTypes = {
		className: PropTypes.string,
		pricing: PropTypes.object.isRequired,
		selectedDate: PropTypes.string,
		onDateChange: PropTypes.func.isRequired,
	};

	onDateClicked = dateObject => {
		if (dateObject.isAvailable) {
			this.props.onDateChange(dateObject.formattedDate);
		}
	};

	getAllDates() {
		let allDates = new List([]);
		const {
			fromDate: fromDateAsString,
			toDate: toDateAsString,
		} = this.props.pricing;
		const fromDate = DateUtils.localDateToJsDate(fromDateAsString);
		const toDate = DateUtils.localDateToJsDate(toDateAsString);
		let curDate = DateUtils.addDay(fromDate, 0);
		while (curDate.getTime() < toDate.getTime()) {
			allDates = allDates.push(curDate);
			curDate = DateUtils.addDay(curDate, 1);
		}
		return allDates;
	}

	getDateObjects() {
		const dates = this.getAllDates();
		return dates.map(date => {
			const day = moment(date).format('ddd');
			const formattedDate = DateUtils.format(date, 'yyyy-mm-dd');
			const isSelected = formattedDate === this.props.selectedDate;
			const inventoriesForDate = PricingUtils.getInventoriesForTuple(
				{ date: formattedDate, time: null, tourId: null },
				this.props.pricing,
			);
			const isAvailable = inventoriesForDate !== null;
			return {
				date: date.getDate(),
				day,
				isSelected,
				formattedDate,
				isAvailable,
			};
		});
	}

	getDateDivs = dateObjects =>
		dateObjects.map((dateObject, index) => (
			<div
				className={`date-small ${
					dateObject.isSelected ? 'selected' : ''
				} ${!dateObject.isAvailable ? 'unavailable' : ''}`}
				onClick={() => this.onDateClicked(dateObject)}
				key={index}
				title={!dateObject.isAvailable ? 'unavailable' : ''}
			>
				<div className='day-label'>
					<span>{dateObject.day}</span>
				</div>
				<div className='date-label'>
					<span>{dateObject.date}</span>
				</div>
			</div>
		));

	getInitialScrollIndex = dateObjects => {
		const size = dateObjects.size;
		const selectedIndex = dateObjects
			.map(dateObject => dateObject.isSelected)
			.map((isSelected, index) => (isSelected ? index : 0))
			.reduce((sum, cur) => sum + cur, 0);
		let initialScrollIndex = 0;
		if (selectedIndex - 3 >= 0 && selectedIndex + 3 <= size) {
			initialScrollIndex = selectedIndex - 3;
		} else if (selectedIndex + 3 > size) {
			initialScrollIndex = size - 6;
		}
		return initialScrollIndex;
	};

	render() {
		const settings = {
			className: 'date-list-small',
			elementsToSlide: 7,
			itemsInView: 7,
			arrowProps: {
				scaleX: 0.22221979,
				scaleY: 0.22221979,
				translateX: -2.1387033,
				translateY: -1.8887697,
				height: 18,
				width: 18,
			},
		};
		const dateObjects = this.getDateObjects();
		settings.initialIndex = this.getInitialScrollIndex(dateObjects);
		const dateDivs = this.getDateDivs(dateObjects);
		return (
			<div
				className={`horizontal-scroll-wrapper date-picker-small ${this.props.className}`}
			>
				<HorizontalScroll {...settings}>
					{dateDivs.toArray()}
				</HorizontalScroll>
			</div>
		);
	}
}

export default DatePickerSmall;
