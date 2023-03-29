import React from 'react';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';

import Conditional from 'Components/common/conditional';

import { trackEvent } from 'Utils/analytics';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import { getDomainConfig } from 'Utils/stateUtils';
import {
	formatOriginalPrice,
	formatTimeSlotPrice,
	getDiscountText,
	hasDiscount,
} from 'Utils/timeSlotUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { INVENTORY_TYPE } from 'Constants/constants';

import DangerousHTML from '../common/dangerousHTML';

import ReadMore from './readMore';

// TODO: refactor this and its parents until TourTimeSelection
class TourSlotsComponent extends React.Component {
	static propTypes = {
		id: PropTypes.string,
		tour: PropTypes.object,
		filteredTime: PropTypes.string,
		timeSlots: PropTypes.object.isRequired,
		onTourHighlight: PropTypes.func.isRequired,
		showTour: PropTypes.bool.isRequired,
		isHighlighted: PropTypes.bool.isRequired,
		isAvailable: PropTypes.bool.isRequired,
		scheduleInfo: PropTypes.string.isRequired,
		onSlotChange: PropTypes.func.isRequired,
		onStageChange: PropTypes.func.isRequired,
		shouldScrollIntoView: PropTypes.bool,
		onMouseEnter: PropTypes.func,
		onMouseLeave: PropTypes.func,
		showScheduleInfo: PropTypes.bool,
		seatSelection: PropTypes.bool,
	};

	onSlotClick = (time, tourId, variantId) => {
		const {
			onSlotChange,
			isHighlighted,
			filteredTime,
			seatSelection,
			onStageChange,
		} = this.props;

		if (!seatSelection || isHighlighted) {
			onSlotChange({ time, tourId, variantId });
			onStageChange(tourId, variantId, false);
		} else {
			this.props.onTourHighlight(filteredTime);
		}
	};

	onTourClick = () => {
		// check if tour unavailable
		if (!this.isAvailableAtFilteredTime()) {
			return;
		}
		const {
			id,
			isHighlighted,
			filteredTime,
			seatSelection,
			tour,
			timeSlots,
			showTour,
			pricing,
			mbName,
		} = this.props;

		// FIXME: This logic needs to change.
		if (seatSelection && !isHighlighted) {
			trackEvent({
				eventName: ANALYTICS_EVENTS.SEATMAP.SEAT_SELECTED,
				[ANALYTICS_PROPERTIES.TGID]: Number(id),
				[ANALYTICS_PROPERTIES.FLOW_TYPE]: getAnalyticsFlowType(pricing),
				[ANALYTICS_PROPERTIES.MB_NAME]:
					mbName === 'Headout' ? null : mbName,
				[ANALYTICS_PROPERTIES.SEAT.SECTION]: tour.variantName,
				[ANALYTICS_PROPERTIES.SEAT.PRICE]: this.getPriceAnalytics(
					timeSlots,
					filteredTime,
					showTour,
				),
			});
			this.props.onTourHighlight(filteredTime);
		} else if (!seatSelection || (seatSelection && isHighlighted)) {
			const { id: tourId, variantId } = tour;
			this.onSlotClick(filteredTime, tourId, variantId);
		}
	};

	getPriceAnalytics = (timeSlots, filteredTime, showTour) => {
		const filteredTimeSlots = timeSlots.filter(
			slot => slot?.time === filteredTime,
		);
		if (!this.isFixedStart()) {
			return timeSlots?.[0]?.priceTag?.price;
		} else if (filteredTimeSlots.length > 0 || !showTour) {
			return filteredTimeSlots?.[0]?.priceTag?.price;
		}
	};

	getTimeSlotList = (timeSlots, filteredTime, showTour) => {
		const filteredTimeSlots = timeSlots.filter(
			slot => slot?.time === filteredTime,
		);
		if (!this.isFixedStart()) {
			return this.getTimeSlotPriceTag(timeSlots?.[0]);
		} else if (filteredTimeSlots.length > 0 || !showTour) {
			return this.getTimeSlotPriceTag(filteredTimeSlots?.[0]);
		}
		return null;
	};

	getTimeSlotPriceTag = timeSlot => (
		<div className='time-slot-price-tag-wrapper'>
			<div className='time-slot-prices'>
				{hasDiscount(timeSlot) ? (
					<span className='time-slot-original-price'>
						{formatOriginalPrice(timeSlot)}
					</span>
				) : null}
				<span className='time-slot-price'>
					{formatTimeSlotPrice(timeSlot)}
				</span>
			</div>
			{hasDiscount(timeSlot) && (
				<div className='time-slot-discount'>
					<span>{getDiscountText(timeSlot)}</span>
				</div>
			)}
		</div>
	);

	getRemainingSeats = (timeSlots, filteredTime) => {
		let remaining = 0;
		if (filteredTime) {
			timeSlots.forEach(timeSlot => {
				if (timeSlot?.time === filteredTime) {
					remaining = timeSlot.availability.seatsLeft;
				}
			});
		}
		return remaining;
	};

	isFixedStart() {
		const { inventoryType } = this.props.tour;
		return (
			inventoryType === INVENTORY_TYPE.FIXED_START_FIXED_DURATION ||
			inventoryType === INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION
		);
	}

	isAvailableAtFilteredTime() {
		return this.props.isAvailable;
	}

	render() {
		const {
			tour,
			isHighlighted,
			timeSlots,
			filteredTime,
			showTour,
			scheduleInfo,
			showScheduleInfo,
			showChevron = true,
		} = this.props;
		const { name, tourInfo } = tour;
		const isAvailable = this.isAvailableAtFilteredTime();
		const shouldLineClamp = tourInfo ? tourInfo.length > 100 : false;
		return (
			<div
				className={`tour-slots-wrapper ${
					isAvailable && isHighlighted ? 'highlighted' : ''
				} ${isAvailable ? '' : 'unavailable'}`}
				ref={node => (this.wrapper = node)}
				onClick={isAvailable ? this.onTourClick : null}
			>
				<div className='tour-description-wrapper'>
					<div className='tour-name'>
						<span>{name}</span>
					</div>
					{tourInfo ? (
						<div className='tour-description'>
							<span className='b-600  m-t-20 fs-14 c-gray'>
								<ReadMore
									lineClamp={3}
									shouldLineClamp={shouldLineClamp}
								>
									<DangerousHTML
										html={`${tourInfo.replace(
											/\r\n/g,
											'<br>',
										)}`}
									/>
								</ReadMore>
							</span>
						</div>
					) : null}
					{scheduleInfo && showScheduleInfo ? (
						<div className='tour-schedule-info'>
							<span>{scheduleInfo}</span>
						</div>
					) : null}
				</div>
				<div className='tour-timeslots-wrapper'>
					{this.getTimeSlotList(timeSlots, filteredTime, showTour)}
				</div>
				<Conditional if={showChevron}>
					<div className='button-wrapper'>
						{isHighlighted && isAvailable ? (
							<i className='arrow right' />
						) : null}
					</div>
				</Conditional>
			</div>
		);
	}
}

const mapStateToProps = state => {
	const { name } = getDomainConfig(state);
	return { mbName: name };
};

export default connect(mapStateToProps, null)(TourSlotsComponent);
