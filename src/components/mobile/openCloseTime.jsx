import React from 'react';
import PropTypes from 'prop-types';

import { TimeIconSvg } from 'Assets/svg/mobile/bookingPage';

import { getOpenCloseTime } from 'Utils/tourUtils';

import { INVENTORY_TYPE } from 'Constants/constants';

import LSpan from '../common/localizedTags/localizedSpan';

const OpenCloseTime = ({
	startTime,
	endTime,
	inventoryType,
	timezoneSuffix,
}) => {
	if (inventoryType === INVENTORY_TYPE.FIXED_START_FIXED_DURATION)
		return null;
	return (
		<div className='tour-info-text'>
			<TimeIconSvg />
			<span className='info-text'>
				{getOpenCloseTime(startTime, endTime, inventoryType)}
				<LSpan className='time-zone'>{timezoneSuffix}</LSpan>
			</span>
		</div>
	);
};

OpenCloseTime.propTypes = {
	inventoryType: PropTypes.string.isRequired,
	startTime: PropTypes.string,
	endTime: PropTypes.string,
	timezoneSuffix: PropTypes.string,
};

export default OpenCloseTime;
