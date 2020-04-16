import React from 'react';
import PropTypes from 'prop-types';
import DateUtils from 'Utils/dateUtils';

class TimeList extends React.Component {
	static propTypes = {
		timeList: PropTypes.object.isRequired,
		selectedTime: PropTypes.string,
		onTimeChange: PropTypes.func.isRequired,
	};

	getSearchedTimeComponent = () =>
		this.props.timeList.map((time, index) => (
			<div
				key={index}
				className={`${
					time === this.props.selectedTime ? 'selected' : ''
				} time-list-item`}
				onClick={() => this.props.onTimeChange(time)}
			>
				<div className='time-list-item-inner-wrapper'>
					<span>{DateUtils.getHHMM(time)}</span>
				</div>
			</div>
		));

	render() {
		const searchedTimeComponent = this.getSearchedTimeComponent();
		return <div className='time-list'>{searchedTimeComponent}</div>;
	}
}

export default TimeList;
