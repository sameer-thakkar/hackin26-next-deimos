import React from 'react';
import { connect } from 'react-redux';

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
import { strings } from 'Constants/strings';

import DangerousHTML from '../common/dangerousHTML';

import ReadMore from './readMore';

type TourSlotsComponentProps = {
	id?: string;
	tour?: any;
	filteredTime?: string;
	timeSlots: any;
	onTourHighlight: (...args: any[]) => any;
	showTour: boolean;
	isHighlighted: boolean;
	isAvailable: boolean;
	scheduleInfo: string;
	onSlotChange: (...args: any[]) => any;
	onStageChange: (...args: any[]) => any;
	shouldScrollIntoView?: boolean;
	onMouseEnter?: (...args: any[]) => any;
	onMouseLeave?: (...args: any[]) => any;
	showScheduleInfo?: boolean;
	seatSelection?: boolean;
};

// TODO: refactor this and its parents until TourTimeSelection
class TourSlotsComponent extends React.Component<TourSlotsComponentProps> {
	onSlotClick = (time: any, tourId: any, variantId: any) => {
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
			// @ts-expect-error TS(2339): Property 'pricing' does not exist on type 'Readonl... Remove this comment to see the full error message
			pricing,
			// @ts-expect-error TS(2339): Property 'mbName' does not exist on type 'Readonly... Remove this comment to see the full error message
			mbName,
		} = this.props;

		// FIXME: This logic needs to change.
		if (seatSelection && !isHighlighted) {
			trackEvent({
				eventName: ANALYTICS_EVENTS.SEATMAP.SEAT_SELECTED,
				[ANALYTICS_PROPERTIES.TGID]: Number(id),
				// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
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

	getPriceAnalytics = (timeSlots: any, filteredTime: any, showTour: any) => {
		const filteredTimeSlots = timeSlots.filter(
			(slot: any) => slot?.time === filteredTime,
		);
		if (!this.isFixedStart()) {
			return timeSlots?.[0]?.priceTag?.price;
		} else if (filteredTimeSlots.length > 0 || !showTour) {
			return filteredTimeSlots?.[0]?.priceTag?.price;
		}
	};

	getTimeSlotList = (timeSlots: any, filteredTime: any, showTour: any) => {
		const filteredTimeSlots = timeSlots.filter(
			(slot: any) => slot?.time === filteredTime,
		);
		if (!this.isFixedStart()) {
			return this.getTimeSlotPriceTag(timeSlots?.[0]);
		} else if (filteredTimeSlots.length > 0 || !showTour) {
			return this.getTimeSlotPriceTag(filteredTimeSlots?.[0]);
		}
		return null;
	};

	getTimeSlotPriceTag = (timeSlot: any) => (
		<div className='time-slot-price-tag-wrapper'>
			<div className='time-slot-prices'>
				{hasDiscount(timeSlot) ? (
					<span className='time-slot-original-price'>
						{formatOriginalPrice(timeSlot)}
					</span>
				) : null}
				<span className='time-slot-price'>
					{timeSlot
						? formatTimeSlotPrice(timeSlot)
						: strings.SOLD_OUT}
				</span>
			</div>
			{hasDiscount(timeSlot) && (
				<div className='time-slot-discount'>
					<span>{getDiscountText(timeSlot)}</span>
				</div>
			)}
		</div>
	);

	getRemainingSeats = (timeSlots: any, filteredTime: any) => {
		let remaining = 0;
		if (filteredTime) {
			timeSlots.forEach((timeSlot: any) => {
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
			// @ts-expect-error TS(2339): Property 'showChevron' does not exist on type 'Rea... Remove this comment to see the full error message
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
				ref={node => ((this as any).wrapper = node)}
				onClick={isAvailable ? this.onTourClick : undefined}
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

const mapStateToProps = (state: any) => {
	const { name } = getDomainConfig(state);
	return { mbName: name };
};

export default connect(mapStateToProps, null)(TourSlotsComponent);
