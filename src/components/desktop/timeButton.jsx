import React from 'react';
import PropTypes from 'prop-types';

import LSpan from 'Components/common/localizedTags/localizedSpan';

import { getHumanReadableTime } from 'Utils/dateUtils';

import { FLEXIBLE_START_TIME } from 'Constants/constants';
import { strings } from 'Constants/strings';

const TimeButton = ({ isActive, timeSlot, onTimeSlotClick, timeSlotKey }) => (
	<div
		className={`time-list-button-container ${isActive ? 'active' : ''}`}
		onClick={() => onTimeSlotClick(timeSlotKey)}
	>
		<LSpan className={`time ${isActive ? 'active' : ''}`}>
			{timeSlot === FLEXIBLE_START_TIME
				? strings.VPVI_FLEX_ENTRY
				: getHumanReadableTime(timeSlot).toUpperCase()}
		</LSpan>
	</div>
);

TimeButton.propTypes = {
	timeSlot: PropTypes.string,
	isActive: PropTypes.bool,
	timeSlotKey: PropTypes.string,
	onTimeSlotClick: PropTypes.func,
};

export default TimeButton;
