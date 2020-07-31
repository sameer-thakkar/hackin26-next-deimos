import React from 'react';
import PropTypes from 'prop-types';
/* Components */
import PriceInfo from '../common/priceInfo';
import VariantDetails from './variantDetails';
import LSpan from '../common/localizedTags/localizedSpan';
/* Const */
import { strings } from 'Constants/strings';
/* Utils */
import DateUtils from 'Utils/dateUtils';

class TimeListItem extends React.PureComponent {
	static propTypes = {
		inventory: PropTypes.object.isRequired,
		isActive: PropTypes.bool.isRequired,
		isFlexibleStart: PropTypes.bool.isRequired,
		onTimeSlotClick: PropTypes.func.isRequired,
		timeSlotKey: PropTypes.string.isRequired,
		priceTag: PropTypes.object.isRequired,
		isSeatmapFlow: PropTypes.bool,
		tour: PropTypes.object.isRequired,
		inventoryStructure: PropTypes.string.isRequired,
		showTimezone: PropTypes.bool.isRequired,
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
							: DateUtils.getHumanReadableTime(
									startTime,
							  ).toUpperCase()}
					</LSpan>
					<VariantDetails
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
