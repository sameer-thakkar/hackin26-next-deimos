import React from 'react';
import PropTypes from 'prop-types';
import { getHumanReadableTime, getLocalTimezoneSuffix } from 'Utils/dateUtils';
import PriceInfo from '../common/priceInfo';
import PriceInfoSeatMap from '../common/priceInfoSeatMap';
import { DE_TIME_SUFFIX, FLEXIBLE_START_TIME } from 'Constants/constants';
import TourSchedule from './tourSchedule';
/* Comp */
import LSpan from '../common/localizedTags/localizedSpan';
/* Const */
import { strings } from 'Constants/strings';
import Conditional from '../common/conditional';
import { BoltIconSvg } from 'Assets/svg/desktop/bookingPage';

class TimeListItem extends React.PureComponent {
	static propTypes = {
		inventory: PropTypes.object,
		timeSlot: PropTypes.string.isRequired,
		isActive: PropTypes.bool.isRequired,
		singleTimeSlotMode: PropTypes.bool.isRequired,
		priceTag: PropTypes.object.isRequired,
		onDropDownItemSelect: PropTypes.func.isRequired,
		hasSingleTour: PropTypes.bool.isRequired,
		isFlexi: PropTypes.bool.isRequired,
		isSeatMap: PropTypes.bool,
		tourObject: PropTypes.object,
		showTimezone: PropTypes.bool,
	};

	constructor(props) {
		super(props);
	}

	onClick = () => {
		this.props.onDropDownItemSelect(this.props.timeSlot);
	};

	/*  Todo: Himanshu
	 *   this can be extracted into it's own component which takes in inventory and contains all the logic of when to show and when to not.
	 *	The single tour if condition can be in this itself.
	 * */
	getRemainingSeatsText = () => {
		const { hasSingleTour, inventory } = this.props;
		if (hasSingleTour && !!inventory) {
			const { availability, remaining } = inventory;
			if (availability === 'LIMITED' && remaining < 10 && remaining > 0) {
				return (
					<div className='seats-left'>
						<span>
							<BoltIconSvg />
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

	getBottomText = (singleTimeSlotMode, hasSingleTour, isFlexi) => {
		if (singleTimeSlotMode && hasSingleTour && isFlexi) {
			return null;
		} else if (singleTimeSlotMode) {
			return (
				<LSpan className='single-time-slot'>
					{strings.AVAILABLE_ONLY_ON_TIME}
				</LSpan>
			);
		}
		return null;
	};

	getPriceInfo = () => {
		const { priceTag, hasSingleTour, isSeatMap } = this.props;
		return !isSeatMap ? (
			<PriceInfo
				priceTag={priceTag}
				hasSingleTour={hasSingleTour}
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
			hasSingleTour,
			isFlexi,
			inventory,
			tourObject,
			isSeatMap,
			showTimezone,
			lang,
		} = this.props;
		const localTimezoneSuffix = showTimezone
			? getLocalTimezoneSuffix()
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
							: `${getHumanReadableTime(
									timeSlot,
							  ).toUpperCase()} ${
									lang === 'de' ? DE_TIME_SUFFIX : ''
							  }`}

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
					{/* Required for this case, 1675, for flexi case Tour Schedule comes from timeList render -> getSingleTimeSingleTourTime */}
					{inventory && hasSingleTour && !isFlexi && !isSeatMap ? (
						<TourSchedule
							tour={tourObject}
							inventory={inventory}
							timezoneSuffix={localTimezoneSuffix}
						/>
					) : null}
					{!isSeatMap ? this.getRemainingSeatsText() : null}
					{!isSeatMap
						? this.getBottomText(
								singleTimeSlotMode,
								hasSingleTour,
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
