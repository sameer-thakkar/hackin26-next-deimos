import React from 'react';
import PropTypes from 'prop-types';
import DangerousHTML from 'Components/core/common/dangerousHTML';
import TimeSlotUtils from 'Utils/timeSlotUtils';
import { INVENTORY_TYPE } from 'Constants/constants';
import ReadMore from './readMore';

// TODO: refactor this and its parents until VariantTimeSelection
export default class VariantSlotsComponent extends React.Component {
	static propTypes = {
		id: PropTypes.string.isRequired,
		tour: PropTypes.object.isRequired,
		filteredTime: PropTypes.string,
		timeSlots: PropTypes.object.isRequired,
		onVariantHighlight: PropTypes.func.isRequired,
		showVariant: PropTypes.bool.isRequired,
		isHighlighted: PropTypes.bool.isRequired,
		isAvailable: PropTypes.bool.isRequired,
		scheduleInfo: PropTypes.string.isRequired,
		onSlotChange: PropTypes.func.isRequired,
		onStageChange: PropTypes.func.isRequired,
		shouldScrollIntoView: PropTypes.bool,
		onMouseEnter: PropTypes.func,
		onMouseLeave: PropTypes.func,
		showScheduleInfo: PropTypes.bool.isRequired,
		seatSelection: PropTypes.bool.isRequired,
	};

	onSlotClick = (time, tourId) => {
		const {
			onSlotChange,
			isHighlighted,
			filteredTime,
			seatSelection,
			onStageChange,
		} = this.props;

		if (!seatSelection || isHighlighted) {
			onSlotChange({ time, tourId });
			onStageChange(tourId, false);
		} else {
			this.props.onVariantHighlight(filteredTime);
		}
	};

	onVariantClick = () => {
		// check if tour unavailable
		if (!this.isAvailableAtFilteredTime()) {
			return;
		}
		const { isHighlighted, filteredTime, seatSelection, tour } = this.props;

		// FIXME: This logic needs to change.
		if (seatSelection && !isHighlighted) {
			this.props.onVariantHighlight(filteredTime);
		} else if (!seatSelection || (seatSelection && isHighlighted)) {
			this.onSlotClick(filteredTime, tour.get('id'));
		}
	};

	getTimeSlotList = (timeSlots, filteredTime, showVariant) => {
		const filteredTimeSlots = timeSlots.filter(
			({ time }) => time === filteredTime,
		);
		if (!this.isFixedStart()) {
			return this.getTimeSlotPriceTag(timeSlots.first());
		} else if (filteredTimeSlots.size > 0 || !showVariant) {
			return this.getTimeSlotPriceTag(filteredTimeSlots.first());
		}
		return null;
	};

	getTimeSlotPriceTag = timeSlot => (
		<div className='time-slot-price-tag-wrapper'>
			<div className='time-slot-prices'>
				{TimeSlotUtils.hasDiscount(timeSlot) ? (
					<span className='time-slot-original-price'>
						{TimeSlotUtils.formatOriginalPrice(timeSlot)}
					</span>
				) : null}
				<span className='time-slot-price'>
					{TimeSlotUtils.formatPrice(timeSlot)}
				</span>
			</div>
			<div className='time-slot-discount'>
				<span>{TimeSlotUtils.getDiscountText(timeSlot)}</span>
			</div>
		</div>
	);

	getRemainingSeats = (timeSlots, filteredTime) => {
		let remaining = 0;
		if (filteredTime) {
			timeSlots.forEach(timeSlot => {
				if (timeSlot.get('time') === filteredTime) {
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
			showVariant,
			scheduleInfo,
			showScheduleInfo,
		} = this.props;
		const { name, variantInfo } = tour;
		const isAvailable = this.isAvailableAtFilteredTime();
		const shouldLineClamp = variantInfo ? variantInfo.length > 100 : false;
		return (
			<div
				className={`variant-slots-wrapper ${
					isAvailable && isHighlighted ? 'highlighted' : ''
				} ${isAvailable ? '' : 'unavailable'}`}
				ref={node => (this.wrapper = node)}
				onClick={this.onVariantClick}
			>
				<div className='variant-description-wrapper'>
					<div className='variant-name'>
						<span>{name}</span>
					</div>
					{variantInfo ? (
						<div className='variant-description'>
							<span className='b-600  m-t-20 fs-14 c-gray'>
								<ReadMore
									lineClamp={3}
									shouldLineClamp={shouldLineClamp}
								>
									<DangerousHTML
										html={`${variantInfo.replace(
											/\r\n/g,
											'<br>',
										)}`}
									/>
								</ReadMore>
							</span>
						</div>
					) : null}
					{scheduleInfo && showScheduleInfo ? (
						<div className='variant-schedule-info'>
							<span>{scheduleInfo}</span>
						</div>
					) : null}
				</div>
				<div className='variant-timeslots-wrapper'>
					{isAvailable ? (
						this.getTimeSlotList(
							timeSlots,
							filteredTime,
							showVariant,
						)
					) : (
						<span>Unavailable</span>
					)}
				</div>
				<div className='button-wrapper'>
					{isHighlighted && isAvailable ? (
						<i className='arrow right' />
					) : null}
				</div>
			</div>
		);
	}
}
