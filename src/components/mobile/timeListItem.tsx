import React from 'react';

import { getHumanReadableTime } from 'Utils/dateUtils';

/* Const */
import { strings } from 'Constants/strings';

import LSpan from '../common/localizedTags/localizedSpan';
import PriceInfo from '../common/priceInfo';

import TourDetails from './tourDetails';

type Props = {
	inventory?: any;
	isActive?: boolean;
	isFlexibleStart?: boolean;
	onTimeSlotClick?: (...args: any[]) => any;
	timeSlotKey?: string;
	priceTag?: any;
	isSeatmapFlow?: boolean;
	tour?: any;
	inventoryStructure?: string;
	showTimezone?: boolean;
};

class TimeListItem extends React.PureComponent<Props> {
	onClick = () => {
		const { onTimeSlotClick, timeSlotKey } = this.props;
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onTimeSlotClick(timeSlotKey);
	};

	getRadioButton = () => {
		const { isActive } = this.props;
		return (
			<div className={`time-radio ${isActive ? 'highlighted' : ''}`}>
				<div className='time-radio-inside' />
			</div>
		);
	};

	render() {
		const {
			inventory,
			isFlexibleStart,
			tour,
			inventoryStructure,
			isSeatmapFlow,
			priceTag,
			showTimezone,
		} = this.props;
		const { startTime } = inventory;
		return (
			<div className='time-list-item-container' onClick={this.onClick}>
				{this.getRadioButton()}
				<div className='time-availability'>
					<LSpan className='time'>
						{isFlexibleStart
							? strings.VPTLI_ENTER_INFO
							: getHumanReadableTime(startTime).toUpperCase()}
					</LSpan>
					<TourDetails
						tour={tour}
						inventory={inventory}
						inventoryStructure={inventoryStructure}
						isSeatmapFlow={isSeatmapFlow}
						showTimezone={showTimezone}
					/>
				</div>
				<PriceInfo priceTag={priceTag} showFrom={false} />
			</div>
		);
	}
}
export default TimeListItem;
