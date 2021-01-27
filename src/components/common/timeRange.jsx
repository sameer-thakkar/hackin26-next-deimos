import React from 'react';
import PropTypes from 'prop-types';
import { formatTime } from 'Utils/dateUtils';
import { CheckMarkSvg } from 'Assets/svg/tourListPage';
import { strings } from 'Constants/strings';
import LSpan from 'Components/common/localizedTags/localizedSpan';

const TimeRange = ({ timeRange, onClick, isChecked }) => {
	const { from, to, name } = timeRange;
	const timeRangeText = to
		? strings.formatString(
				strings.FROM_TO_TIME,
				formatTime(from),
				formatTime(to),
		  )
		: strings.formatString(strings.TIME_ONWARDS, formatTime(from));

	return (
		<div className='time-range' onClick={onClick}>
			<div
				className={`time-range-checkbox ${isChecked ? 'checked' : ''}`}
			>
				<CheckMarkSvg />
			</div>
			<div className='time-range-info'>
				<div className='time-range-name'>
					<LSpan>{name}</LSpan>
				</div>
				<div className='time-range-desc'>
					<div className='time-range-text'>
						<LSpan>{timeRangeText}</LSpan>
					</div>
				</div>
			</div>
		</div>
	);
};

TimeRange.propTypes = {
	timeRange: PropTypes.object.isRequired,
	isChecked: PropTypes.bool.isRequired,
	onClick: PropTypes.func.isRequired,
};

export default TimeRange;
