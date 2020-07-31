import React from 'react';
import PropTypes from 'prop-types';
// Utils
import {
	getInventoryType,
	getSchedule,
	isSingleVariantProduct,
} from 'Utils/bookingFlowUtils';
import EnvUtils from 'Utils/envUtils';
// Components
import AvailabilityText from './availabilityText';
import DurationText from './durationText';
import OpenCloseTime from './openCloseTime';
import EmbedSVG from '../common/embedSVG';
// Constants
import { INVENTORY_STRUCTURE, INVENTORY_TYPE } from 'Constants/constants';
import DateUtils from 'Utils/dateUtils';

class VariantDetails extends React.PureComponent {
	static propTypes = {
		tour: PropTypes.object.isRequired,
		inventory: PropTypes.object.isRequired,
		className: PropTypes.string,
		inventoryStructure: PropTypes.string,
		showStartTimeInfo: PropTypes.bool,
		isSeatmapFlow: PropTypes.bool,
		showTimezone: PropTypes.bool,
	};

	constructor(props) {
		super(props);
		this.bookingPageSvg = require('Static/svg/mobile/booking-page.svg');
	}

	getDurationText = (inventoryType, inventoryStructure, duration) => {
		if (
			inventoryType === INVENTORY_TYPE.FIXED_START_FIXED_DURATION &&
			inventoryStructure === INVENTORY_STRUCTURE.MD_MV_MT
		) {
			/* For MD_MV_MT, In Fixed Start Fixed Duration case Duration will be shown in previous screen i.e in Variant Card */
			return null;
		} else if (
			inventoryType === INVENTORY_TYPE.FIXED_START_FIXED_DURATION &&
			isSingleVariantProduct(inventoryStructure)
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
		startTime,
		endTime,
		inventoryType,
		inventoryStructure,
	) => {
		if (
			inventoryType === INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION &&
			isSingleVariantProduct(inventoryStructure)
		) {
			/*
				For this case Closes at will be shown at top of Time List
				in select screen, 6402
			*/
			return null;
		}
		const { showTimezone } = this.props;
		const timeZone = showTimezone ? DateUtils.getLocalTimezoneSuffix() : '';

		return (
			<OpenCloseTime
				startTime={startTime}
				endTime={endTime}
				inventoryType={inventoryType}
				timezoneSuffix={timeZone}
			/>
		);
	};

	getShowStartTimeInfo = startTime => {
		const { showStartTimeInfo, showTimezone } = this.props;
		const timeZone = showTimezone ? DateUtils.getLocalTimezoneSuffix() : '';
		if (showStartTimeInfo) {
			return (
				<div className='tour-info-text'>
					<EmbedSVG path={this.bookingPageSvg} symbolID='time-icon' />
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
		if (tour.size > 0 && inventory.size > 0) {
			const { startTime, endTime, duration } = getSchedule(
				tour,
				inventory,
			);
			const { availability, remaining } = inventory;
			const inventoryType = getInventoryType(tour);
			return (
				<div className={`${className || null} variant-details-wrapper`}>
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

export default VariantDetails;
