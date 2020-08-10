import React from 'react';
import PropTypes from 'prop-types';
import { getHumanReadableTime } from 'Utils/dateUtils';

class RadioTimeButton extends React.PureComponent {
	static propTypes = {
		timeSlot: PropTypes.string.isRequired,
		isSeatMap: PropTypes.bool,
		isActive: PropTypes.bool.isRequired,
		timeSlotKey: PropTypes.string.isRequired,
		onTimeSlotClick: PropTypes.func.isRequired,
	};

	onClick = () => {
		this.props.onTimeSlotClick(this.props.timeSlotKey);
	};

	render() {
		const { isActive, timeSlot, isSeatMap } = this.props;
		return (
			<div
				className={`${
					isSeatMap
						? 'radio-time-list-button-container-seatmap'
						: 'radio-time-list-button-container'
				} ${isActive ? 'active' : ''}`}
				onClick={this.onClick}
			>
				<div className='circle'>
					<div className='inner-circle' />
				</div>
				<span className={`time-value ${isActive ? 'active' : ''}`}>
					{getHumanReadableTime(timeSlot).toUpperCase()}
				</span>
			</div>
		);
	}
}

export default RadioTimeButton;
