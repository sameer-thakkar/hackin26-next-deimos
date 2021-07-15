import React from 'react';
import PropTypes from 'prop-types';
/* Components */
import PriceInfo from '../common/priceInfo';
import TourDetails from './tourDetails';
import LSpan from '../common/localizedTags/localizedSpan';
/* Const */
import { strings } from 'Constants/strings';
/* Utils */
import { getHumanReadableTime } from 'Utils/dateUtils';

class TimeListItem extends React.PureComponent {
	static propTypes = {
		inventory: PropTypes.object,
		isActive: PropTypes.bool,
		isFlexibleStart: PropTypes.bool,
		onTimeSlotClick: PropTypes.func,
		timeSlotKey: PropTypes.string,
		priceTag: PropTypes.object,
		isSeatmapFlow: PropTypes.bool,
		tour: PropTypes.object,
		inventoryStructure: PropTypes.string,
		showTimezone: PropTypes.bool,
	};

	onClick = () => {
		const { onTimeSlotClick, timeSlotKey } = this.props;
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
