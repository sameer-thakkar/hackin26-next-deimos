import React from 'react';
import { connect } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import { checkIsMicroband, trackEvent } from 'Utils/analytics';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import { getDomainConfig, getProduct } from 'Utils/stateUtils';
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

const TourDescriptionWrapper = styled.div`
	align-content: normal;
	align-items: flex-start;
	flex: 1;
	justify-content: center;
	padding-right: 0.625rem;
`;

type TourSlotsComponentProps = {
	id?: string;
	tour?: any;
	product?: any;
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
			product,
			// @ts-expect-error TS(2339): Property 'mbName' does not exist on type 'Readonly... Remove this comment to see the full error message
			mbName,
		} = this.props;

		// FIXME: This logic needs to change.
		if (seatSelection && !isHighlighted) {
			trackEvent({
				eventName: ANALYTICS_EVENTS.SEATMAP.SEAT_SELECTED,
				[ANALYTICS_PROPERTIES.TGID]: Number(id),
				[ANALYTICS_PROPERTIES.FLOW_TYPE]: getAnalyticsFlowType(product),
				[ANALYTICS_PROPERTIES.MB_NAME]: checkIsMicroband(mbName),
				[ANALYTICS_PROPERTIES.SEAT.SECTION]: tour.variantName,
				[ANALYTICS_PROPERTIES.SEAT.PRICE]: this.getPriceAnalytics(
					timeSlots,
					filteredTime,
					showTour,
				),
			});
			this.props.onTourHighlight(filteredTime);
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
		} = this.props;
		const { variantName, tourInfo } = tour;
		const isAvailable = this.isAvailableAtFilteredTime();
		const shouldLineClamp = tourInfo ? tourInfo.length > 100 : false;
		return (
			<div
				className={`tour-slots-wrapper ${
					isAvailable && isHighlighted ? 'highlighted' : ''
				} ${isAvailable ? '' : 'unavailable'}`}
				ref={node => ((this as any).wrapper = node) as any}
				onClick={isAvailable ? this.onTourClick : undefined}
			>
				<TourDescriptionWrapper className='tour-description-wrapper'>
					<div className='tour-name'>
						<span>{variantName}</span>
					</div>
					{tourInfo ? (
						<div className='tour-description'>
							<span className='b-600  m-t-20 fs-14 c-gray'>
								{/* @ts-expect-error */}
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
				</TourDescriptionWrapper>
				<div className='tour-timeslots-wrapper'>
					{this.getTimeSlotList(timeSlots, filteredTime, showTour)}
				</div>
			</div>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => {
	const { name } = getDomainConfig(state);

	return {
		mbName: name,
		product: getProduct(state, ownProps.id),
	};
};

export default connect(mapStateToProps, null)(TourSlotsComponent);
