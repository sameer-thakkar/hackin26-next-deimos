import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import DatePickerBigBase, {
	mapDispatchToProps,
	mapStateToProps,
} from 'Components/common/datePickerBig';

export class DatePickerBigElements extends DatePickerBigBase {
	componentDidMount() {
		this.computeMinInventoryMap();
	}

	componentDidUpdate(prevProps) {
		if (this.props.pricing !== prevProps.pricing) {
			this.computeMinInventoryMap();
		}
	}

	onDateSelected = date => {
		const { product, onDateSelected } = this.props;
		onDateSelected(product, date);
		this.goToNextPage(date);
	};

	getMonthDivs = monthDateMap => {
		const daysDiv = this.getDaysDiv();
		return monthDateMap.map((month, index) => (
			<div className='month-list' key={index}>
				<div className='month-wrapper'>
					<div className='month-title'>
						<span>{month.name}</span>
					</div>
					{daysDiv}
					<div className='date-list'>{month.dates}</div>
				</div>
			</div>
		));
	};

	goToNextPage(date) {
		super.goToNextPage(date);
	}

	render() {
		const monthDivs = this.getMonthDivs(this.getDateLists());
		return <div className='date-picker-big'>{monthDivs}</div>;
	}
}

const DatePickerBig = withRouter(
	connect(
		mapStateToProps,
		mapDispatchToProps,
	)(DatePickerBigElements),
);

export default DatePickerBig;
