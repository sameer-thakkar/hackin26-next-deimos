import React from 'react';

import { TimeIconSvg } from 'Assets/svg/mobile/bookingPage';

import { getOpenCloseTime } from 'Utils/tourUtils';

import { INVENTORY_TYPE } from 'Constants/constants';

import LSpan from '../common/localizedTags/localizedSpan';

type Props = {
    inventoryType: string;
    startTime?: string;
    endTime?: string;
    timezoneSuffix?: string;
};

const OpenCloseTime = ({ startTime, endTime, inventoryType, timezoneSuffix, }: Props) => {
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

export default OpenCloseTime;
