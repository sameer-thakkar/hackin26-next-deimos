import React from 'react';

import { TimeIconSvg } from 'Assets/svg/mobile/bookingPage';

// Utils
import {
	getInventoryType,
	getSchedule,
	isSingleTourProduct,
} from 'Utils/bookingFlowUtils';
import { getLocalTimezoneSuffix } from 'Utils/dateUtils';

// Constants
import { INVENTORY_STRUCTURE, INVENTORY_TYPE } from 'Constants/constants';

import 'Utils/envUtils';

// Components
import AvailabilityText from './availabilityText';
import DurationText from './durationText';
import OpenCloseTime from './openCloseTime';

type Props = {
	tour?: any;
	inventory?: any;
	className?: string;
	inventoryStructure?: string;
	showStartTimeInfo?: boolean;
	isSeatmapFlow?: boolean;
	showTimezone?: boolean;
};

class TourDetails extends React.Component<Props> {
	getDurationText = (
		inventoryType: any,
		inventoryStructure: any,
		duration: any,
	) => {
		if (
			inventoryType === INVENTORY_TYPE.FIXED_START_FIXED_DURATION &&
			inventoryStructure === INVENTORY_STRUCTURE.MD_Mt_MT
		) {
			/* For MD_Mt_MT, In Fixed Start Fixed Duration case Duration will be shown in previous screen i.e in Tour Card */
			return null;
		} else if (
			inventoryType === INVENTORY_TYPE.FIXED_START_FIXED_DURATION &&
			isSingleTourProduct(inventoryStructure)
		) {
			/* For this case duration will be shown at top of Time List in select screen */
			return null;
		} else if (
			inventoryType === INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION ||
			inventoryType === INVENTORY_TYPE.FLEXIBLE_START_FLEXIBLE_DURATION
		) {
			return null;
		}
		return (
			<DurationText duration={duration} inventoryType={inventoryType} />
		);
	};

	getOpenCloseTimeText = (
		startTime: any,
		endTime: any,
		inventoryType: any,
		inventoryStructure: any,
	) => {
		if (
			inventoryType === INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION &&
			isSingleTourProduct(inventoryStructure)
		) {
			/*
				For this case Closes at will be shown at top of Time List
				in select screen, 6402
			*/
			return null;
		}
		const { showTimezone } = this.props;
		const timeZone = showTimezone ? getLocalTimezoneSuffix() : '';

		return (
			<OpenCloseTime
				startTime={startTime}
				endTime={endTime}
				inventoryType={inventoryType}
				timezoneSuffix={timeZone}
			/>
		);
	};

	getShowStartTimeInfo = (startTime: any) => {
		const { showStartTimeInfo, showTimezone } = this.props;
		const timeZone = showTimezone ? getLocalTimezoneSuffix() : '';
		if (showStartTimeInfo) {
			return (
				<div className='tour-info-text'>
					<TimeIconSvg />
					<span className='info-text'>
						{`Your starting time: ${startTime}${timeZone}`}
					</span>
				</div>
			);
		}
		return null;
	};

	render() {
		const {
			tour,
			inventory,
			className,
			inventoryStructure,
			isSeatmapFlow,
		} = this.props;
		if (tour.length > 0 && inventory.length > 0) {
			const { startTime, endTime, duration } = getSchedule(
				tour,
				inventory,
			);
			const { availability, remaining } = inventory;
			const inventoryType = getInventoryType(tour);
			return (
				<div className={`${className || null} tour-details-wrapper`}>
					{this.getShowStartTimeInfo(startTime)}
					{this.getOpenCloseTimeText(
						startTime,
						endTime,
						inventoryType,
						inventoryStructure,
					)}
					{this.getDurationText(
						inventoryType,
						inventoryStructure,
						duration,
					)}
					<AvailabilityText
						availability={availability}
						remaining={remaining}
						isSeatmapFlow={isSeatmapFlow}
					/>
				</div>
			);
		}
		return null;
	}
}

export default TourDetails;
