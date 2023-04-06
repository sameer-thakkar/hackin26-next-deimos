import React from 'react';

import { getHumanReadableTime } from 'Utils/dateUtils';

type Props = {
    timeSlot?: string;
    isSeatMap?: boolean;
    isActive?: boolean;
    timeSlotKey?: string;
    onTimeSlotClick?: (...args: any[]) => any;
};

class RadioTimeButton extends React.PureComponent<Props> {

	onClick = () => {
// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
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
