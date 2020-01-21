import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import DatePickerBigBase, {
	mapDispatchToProps,
	mapStateToProps,
} from '../common/datePickerBig';
import PageLoader from '../core/common/pageLoader';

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

	// Being used in the childs
	getMonthDivs = monthDateMap =>
		monthDateMap.map((month, index) => (
			<div className='month-wrapper' key={index}>
				<div className='month-title'>
					<span>{month.name}</span>
				</div>
				<div className='date-list'>{month.dates}</div>
			</div>
		));

	goToNextPage(date) {
		super.goToNextPage(date);
	}
	render() {
		if (!this.minInventoryMap) {
			return <PageLoader />;
		}
		const { daysDiv, monthDateMap } = this.getProcessedData();
		const monthDivs = this.getMonthDivs(monthDateMap);
		return (
			<div className='date-picker-big'>
				{daysDiv}
				<div className='month-list'>{monthDivs}</div>
			</div>
		);
	}
}

const DatePickerBig = withRouter(
	connect(
		mapStateToProps,
		mapDispatchToProps,
	)(DatePickerBigElements),
);

export default DatePickerBig;
