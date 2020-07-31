import React from 'react';
import PropTypes from 'prop-types';
import DateUtils from 'Utils/dateUtils';
import PriceInfo from '../common/priceInfo';
import PriceInfoSeatMap from '../common/priceInfoSeatMap';
import EmbedSVG from '../common/embedSVG';
import { FLEXIBLE_START_TIME } from 'Constants/constants';
import VariantSchedule from './variantSchedule';
/* Comp */
import LSpan from '../common/localizedTags/localizedSpan';
/* Const */
import { strings } from 'Constants/strings';
import Conditional from '../common/conditional';

class TimeListItem extends React.PureComponent {
	static propTypes = {
		inventory: PropTypes.object,
		timeSlot: PropTypes.string.isRequired,
		isActive: PropTypes.bool.isRequired,
		singleTimeSlotMode: PropTypes.bool.isRequired,
		priceTag: PropTypes.object.isRequired,
		onDropDownItemSelect: PropTypes.func.isRequired,
		isSingleVariant: PropTypes.bool.isRequired,
		isFlexi: PropTypes.bool.isRequired,
		isSeatMap: PropTypes.bool,
		tourObject: PropTypes.object,
		showTimezone: PropTypes.bool.isRequired,
	};

	constructor(props) {
		super(props);
		this.bookingPageSvg = require('Static/svg/desktop/booking-page.svg');
	}

	onClick = () => {
		this.props.onDropDownItemSelect(this.props.timeSlot);
	};

	/*  Todo: Himanshu
	 *   this can be extracted into it's own component which takes in inventory and contains all the logic of when to show and when to not.
	 *	The single variant if condition can be in this itself.
	 * */
	getRemainingSeatsText = () => {
		const { isSingleVariant, inventory } = this.props;
		if (isSingleVariant && !!inventory) {
			const { availability, remaining } = inventory;
			if (availability === 'LIMITED' && remaining < 10 && remaining > 0) {
				return (
					<div className='seats-left'>
						<span>
							<EmbedSVG
								path={this.bookingPageSvg}
								symbolID='bolt-icon'
							/>
							{remaining === 1
								? strings.VPVI_TICKET_LEFT
								: strings.formatString(
										strings.VPVI_TICKETS_LEFT,
										remaining,
								  )}
						</span>
					</div>
				);
			}
		}
		return null;
	};

	getBottomText = (singleTimeSlotMode, isSingleVariant, isFlexi) => {
		if (singleTimeSlotMode && isSingleVariant && isFlexi) {
			return null;
		} else if (singleTimeSlotMode) {
			return (
				<LSpan className='single-time-slot'>
					{strings.VPTLI_ONLY_AVAIL_GIVEN_TIME}
				</LSpan>
			);
		}
		return null;
	};

	getPriceInfo = () => {
		const { priceTag, isSingleVariant, isSeatMap } = this.props;
		return !isSeatMap ? (
			<PriceInfo
				priceTag={priceTag}
				isSingleVariant={isSingleVariant}
				showFrom={true}
			/>
		) : (
			<PriceInfoSeatMap priceTag={priceTag} showFrom={true} />
		);
	};

	render() {
		const {
			isActive,
			timeSlot,
			singleTimeSlotMode,
			priceTag,
			isSingleVariant,
			isFlexi,
			inventory,
			tourObject,
			isSeatMap,
			showTimezone,
		} = this.props;
		const localTimezoneSuffix = showTimezone
			? DateUtils.getLocalTimezoneSuffix()
			: '';

		return (
			<div
				className={`time-list-item-container ${
					isActive ? 'active' : ''
				} ${singleTimeSlotMode ? 'single-time-slot-container' : ''}`}
				onClick={this.onClick}
			>
				<div className='time-availability'>
					<LSpan className={`time ${isActive ? 'active' : ''}`}>
						{timeSlot === FLEXIBLE_START_TIME
							? strings.VPTLI_ENTER_INFO
							: DateUtils.getHumanReadableTime(
									timeSlot,
							  ).toUpperCase()}

						<Conditional
							if={
								timeSlot !== FLEXIBLE_START_TIME && showTimezone
							}
						>
							<LSpan className={`time-zone`}>
								{localTimezoneSuffix}
							</LSpan>
						</Conditional>
					</LSpan>
					{/* Required for this case, 1675, for flexi case Variant Schedule comes from timeList render -> getSingleTimeSingleVariantTime */}
					{inventory && isSingleVariant && !isFlexi && !isSeatMap ? (
						<VariantSchedule
							tour={tourObject}
							inventory={inventory}
							timezoneSuffix={localTimezoneSuffix}
						/>
					) : null}
					{!isSeatMap ? this.getRemainingSeatsText() : null}
					{!isSeatMap
						? this.getBottomText(
								singleTimeSlotMode,
								isSingleVariant,
								isFlexi,
						  )
						: null}
				</div>
				{priceTag ? this.getPriceInfo() : null}
			</div>
		);
	}
}

export default TimeListItem;
