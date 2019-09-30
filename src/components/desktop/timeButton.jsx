import React from 'react';
import PropTypes from 'prop-types';
import DateUtils from 'Utils/dateUtils';
import { FLEXIBLE_START_TIME } from 'Constants/constants';

class TimeButton extends React.PureComponent {
	static propTypes = {
		timeSlot: PropTypes.string.isRequired,
		isActive: PropTypes.bool.isRequired,
		timeSlotKey: PropTypes.string.isRequired,
		onTimeSlotClick: PropTypes.func.isRequired,
	};

	onClick = () => {
		this.props.onTimeSlotClick(this.props.timeSlotKey);
	};

	render() {
		const { isActive, timeSlot } = this.props;
		return (
			<div
				className={`time-list-button-container ${
					isActive ? 'active' : ''
				}`}
				onClick={this.onClick}
			>
				<span className={`time ${isActive ? 'active' : ''}`}>
					{timeSlot === FLEXIBLE_START_TIME
						? 'Flexible entry'
						: DateUtils.getHumanReadableTime(
								timeSlot,
						  ).toUpperCase()}
				</span>
			</div>
		);
	}
}

export default TimeButton;
