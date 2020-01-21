/**
 * @author: Himanshu
 */

import React from 'react';
import PropTypes from 'prop-types';
// Utils
import { getInventoryType, getSchedule } from 'Utils/bookingFlowUtils';

import { getDuration, getOpenCloseTime } from 'Utils/variantUtils';
// Components
import EmbedSVG from '../core/common/embedSVG';
// Constants
import { INVENTORY_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';
import LSpan from '../core/common/localizedTags/localizedSpan';

class VariantSchedule extends React.PureComponent {
	static propTypes = {
		tour: PropTypes.object.isRequired,
		inventory: PropTypes.object,
		className: PropTypes.string,
	};

	constructor(props) {
		super(props);
		this.bookingPageSvg = require('../../../static/svg/mobile/booking-page.svg');
	}

	getModifiedOpenCloseTime = (startTime, endTime) => {
		if (startTime && endTime) {
			// Doing only for desktop since card with is not sufficient enough
			return strings.formatString(
				strings.VPVS_OPERATING_HOURS,
				startTime,
				endTime,
			);
		} else if (startTime) {
			return strings.formatString(strings.VPVS_STARTS, startTime);
		} else if (endTime) {
			return strings.formatString(strings.VPVS_CLOSES, endTime);
		}
		return null;
	};

	render() {
		const { tour, inventory, className } = this.props;
		if (tour.size > 0 && inventory && inventory.size > 0) {
			const { startTime, endTime, duration } = getSchedule(
				tour,
				inventory,
			);
			const inventoryType = getInventoryType(tour);
			return (
				<div
					className={`${className || null} variant-schedule-wrapper`}
				>
					{inventoryType ===
					INVENTORY_TYPE.FIXED_START_FIXED_DURATION ? null : (
						<div className='open-close-time-wrapper'>
							<EmbedSVG
								path={this.bookingPageSvg}
								symbolID='time-icon'
							/>
							<LSpan className='open-close-time-text'>
								{inventoryType ===
									INVENTORY_TYPE.FLEXIBLE_START_FLEXIBLE_DURATION ||
								inventoryType ===
									INVENTORY_TYPE.FLEXIBLE_START_FIXED_DURATION
									? this.getModifiedOpenCloseTime(
											startTime,
											endTime,
									  )
									: getOpenCloseTime(
											startTime,
											endTime,
											inventoryType,
									  )}
							</LSpan>
						</div>
					)}
					{inventoryType ===
						INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION ||
					inventoryType ===
						INVENTORY_TYPE.FLEXIBLE_START_FLEXIBLE_DURATION ? null : (
						<div className='duration-wrapper'>
							<EmbedSVG
								path={this.bookingPageSvg}
								symbolID='duration-icon'
							/>
							<span className='duration-text'>
								{getDuration(duration, inventoryType)}
							</span>
						</div>
					)}
				</div>
			);
		}
		return null;
	}
}

export default VariantSchedule;
