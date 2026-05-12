import React from 'react';

import LSpan from 'Components/common/localizedTags/localizedSpan';

import { getHumanReadableTime } from 'Utils/dateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { FLEXIBLE_START_TIME } from 'Constants/constants';

type Props = {
	timeSlot?: string;
	isActive?: boolean;
	timeSlotKey?: string;
	onTimeSlotClick?: (...args: any[]) => any;
};

const TimeButton = ({
	isActive,
	timeSlot,
	onTimeSlotClick,
	timeSlotKey,
}: Props) => {
	const intl = useIntlAdapter();
	return (
		<div
			className={`time-list-button-container ${isActive ? 'active' : ''}`}
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			onClick={() => onTimeSlotClick(timeSlotKey)}
		>
			<LSpan className={`time ${isActive ? 'active' : ''}`}>
				{timeSlot === FLEXIBLE_START_TIME
					? intl.t('VPVI_FLEX_ENTRY')
					: getHumanReadableTime(timeSlot)?.toUpperCase() || null}
			</LSpan>
		</div>
	);
};

export default TimeButton;
