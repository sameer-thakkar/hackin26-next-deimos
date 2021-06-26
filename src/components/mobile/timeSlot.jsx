import React from 'react';
import PropTypes from 'prop-types';
import { formatTime } from 'Utils/dateUtils';
import {
	formatOriginalPrice,
	formatTimeSlotPrice,
	getDiscountText,
	getSeatsLeftText,
	hasDiscount,
} from 'Utils/timeSlotUtils';

class TimeSlot extends React.Component {
	static propTypes = {
		timeSlot: PropTypes.object.isRequired,
		onClick: PropTypes.func,
	};

	onClick = () => {
		const { onClick } = this.props;
		if (onClick) onClick();
	};

	render() {
		const { timeSlot } = this.props;
		const { time } = timeSlot;
		return (
			<div className='time-slot-wrapper' onClick={this.onClick}>
				<div className='time-slot-time-seats-wrapper'>
					<div className='time-slot-time'>
						<span>{formatTime(time)}</span>
					</div>
					<div className='time-slot-seats'>
						<span>{getSeatsLeftText(timeSlot)}</span>
					</div>
				</div>
				<div className='time-slot-price-tag-wrapper'>
					<div className='time-slot-prices'>
						{hasDiscount(timeSlot) ? (
							<span className='time-slot-original-price'>
								{formatOriginalPrice(timeSlot)}
							</span>
						) : null}
						<span className='time-slot-price'>
							{formatTimeSlotPrice(timeSlot)}
						</span>
					</div>
					<div className='time-slot-discount'>
						<span>{getDiscountText(timeSlot)}</span>
					</div>
				</div>
			</div>
		);
	}
}

export default TimeSlot;
