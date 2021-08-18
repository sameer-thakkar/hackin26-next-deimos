import React from 'react';
import PropTypes from 'prop-types';
import { getInventoryType, getSchedule } from 'Utils/bookingFlowUtils';
import { getDuration, getOpenCloseTime } from 'Utils/tourUtils';
import { INVENTORY_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';
import LSpan from '../common/localizedTags/localizedSpan';
import { DurationIconSvg, TimeIconSvg } from 'Assets/svg/mobile/bookingPage';

const TourSchedule = ({ tour, inventory, timezoneSuffix, className }) => {
	if (tour.size <= 0 || !inventory || inventory.size <= 0) return null;
	const { startTime, endTime, duration } = getSchedule(tour, inventory);

	const inventoryType = getInventoryType(tour);
	let openCloseTimeText;
	if (
		inventoryType === INVENTORY_TYPE.FLEXIBLE_START_FLEXIBLE_DURATION ||
		inventoryType === INVENTORY_TYPE.FLEXIBLE_START_FIXED_DURATION
	) {
		if (startTime && endTime) {
			openCloseTimeText = strings.formatString(
				strings.VPVS_OPERATING_HOURS,
				startTime,
				endTime,
			);
		} else if (startTime) {
			openCloseTimeText = strings.formatString(
				strings.VPVS_STARTS,
				startTime,
			);
		} else if (endTime) {
			openCloseTimeText = strings.formatString(
				strings.VPVS_CLOSES,
				endTime,
			);
		}
	} else {
		openCloseTimeText = getOpenCloseTime(startTime, endTime, inventoryType);
	}
	return (
		<div className={`tour-schedule-wrapper ${className || ''}`}>
			{inventoryType ===
			INVENTORY_TYPE.FIXED_START_FIXED_DURATION ? null : (
				<div className='open-close-time-wrapper'>
					<TimeIconSvg />
					<LSpan className='open-close-time-text'>
						{openCloseTimeText}
						<LSpan className='timezone-suffix'>
							{timezoneSuffix}
						</LSpan>
					</LSpan>
				</div>
			)}
			{inventoryType === INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION ||
			inventoryType ===
				INVENTORY_TYPE.FLEXIBLE_START_FLEXIBLE_DURATION ? null : (
				<div className='duration-wrapper'>
					<DurationIconSvg />
					<span className='duration-text'>
						{getDuration(duration, inventoryType)}
					</span>
				</div>
			)}
		</div>
	);
};

TourSchedule.propTypes = {
	tour: PropTypes.object.isRequired,
	inventory: PropTypes.object,
	className: PropTypes.string,
	timezoneSuffix: PropTypes.string,
};

export default TourSchedule;
