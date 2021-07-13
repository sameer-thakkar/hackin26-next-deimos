import React from 'react';
import PropTypes from 'prop-types';
import { formatTimeLocalised } from 'Utils/dateUtils';

import { CheckMarkSvg } from 'Assets/svg/tourListPage';
import { strings } from 'Constants/strings';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { useRouter } from 'next/router';

const TimeRange = ({ timeRange, onClick, isChecked }) => {
	const {
		query: { lang = 'en' },
	} = useRouter();
	const { from, to, name } = timeRange;

	const timeRangeText = to
		? strings.formatString(
				strings.FROM_TO_TIME,
				formatTimeLocalised(from, lang),
				formatTimeLocalised(to, lang),
		  )
		: strings.formatString(
				strings.TIME_ONWARDS,
				formatTimeLocalised(from, lang),
		  );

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
