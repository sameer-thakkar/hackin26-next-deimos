import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';

import DatePickerBigBase, {
	mapDispatchToProps,
	mapStateToProps,
} from '../common/datePickerBig';

export class DatePickerBigElements extends DatePickerBigBase {
	componentDidMount() {
		this.computeMinInventoryMap();
	}

	componentDidUpdate(prevProps: any) {
		if ((this.props as any).pricing !== prevProps.pricing) {
			this.computeMinInventoryMap();
		}
	}

	onDateSelected = (date: any) => {
		const { product, onDateSelected } = this.props;
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onDateSelected(product, date);
		this.goToNextPage(date);
	};

	getMonthDivs = (monthDateMap: any) => {
		const daysDiv = this.getDaysDiv();
		return monthDateMap.map((month: any, index: any) => (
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

	goToNextPage(date: any) {
		super.goToNextPage(date);
	}

	render() {
		const monthDivs = this.getMonthDivs(this.getDateLists());
		return <div className='date-picker-big'>{monthDivs}</div>;
	}
}

const DatePickerBig = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(DatePickerBigElements),
);

export default DatePickerBig;
