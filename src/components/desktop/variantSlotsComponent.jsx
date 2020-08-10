import React from 'react';
import PropTypes from 'prop-types';
import { INVENTORY_TYPE } from 'Constants/constants';
import { formatTime } from 'Utils/dateUtils';
import DangerousHTML from '../common/dangerousHTML';
import {
	isSoldOut as isSoldOutfromTimeSlotUtils,
	getSeatsLeftText,
	hasDiscount,
	formatOriginalPrice,
	formatPrice,
	getDiscountText,
} from 'Utils/timeSlotUtils';
import { strings } from 'Constants/strings';
import LSpan from '../common/localizedTags/localizedSpan';

export default class VariantSlotsComponent extends React.Component {
	static propTypes = {
		tour: PropTypes.object.isRequired,
		filteredTime: PropTypes.string,
		timeSlots: PropTypes.object.isRequired,
		showVariant: PropTypes.bool.isRequired,
		isHighlighted: PropTypes.bool.isRequired,
		scheduleInfo: PropTypes.string.isRequired,
		onSlotChange: PropTypes.func.isRequired,
		shouldScrollIntoView: PropTypes.bool,
		onMouseEnter: PropTypes.func,
		onMouseLeave: PropTypes.func,
		showScheduleInfo: PropTypes.bool.isRequired,
	};

	getTimeSlotList = (timeSlots, filteredTime, showVariant) => {
		const filteredTimeSlots = timeSlots
			.map(timeSlot => timeSlot.get('time'))
			.filter(time => !filteredTime || filteredTime === time);
		if (filteredTimeSlots.size > 0 || !showVariant) {
			return timeSlots.map((timeSlot, index) =>
				this.getTimeSlot(timeSlot, index, filteredTime, showVariant),
			);
		}
		const isFixedStart = this.isFixedStart();
		return (
			<div className='time-slot-wrapper unavailable'>
				{showVariant ? <div className='dummy-variant-wrapper' /> : null}
				<div
					className={`unavailable-wrapper ${
						isFixedStart ? '' : 'thin'
					}`}
				>
					<LSpan>{strings.CMN_UNAVAILABLE}</LSpan>
				</div>
			</div>
		);
	};

	getTimeSlot = (timeSlot, index, filteredTime, showVariant) => {
		const { onSlotChange, tour } = this.props;
		const { time } = timeSlot;
		const isSoldOut = isSoldOutfromTimeSlotUtils(timeSlot);
		const isFixedStart = this.isFixedStart();
		if (filteredTime && filteredTime !== time) {
			return null;
		}
		const wrapperClassName = `time-slot-wrapper ${
			isSoldOut ? 'sold-out' : ''
		}`;
		return (
			<div
				className={wrapperClassName}
				key={index}
				onClick={() => onSlotChange({ time, tourId: tour.get('id') })}
			>
				{showVariant ? <div className='dummy-variant-wrapper' /> : null}
				{isFixedStart ? (
					<div className='time-slot-time-seats-wrapper'>
						<div className='time-slot-time'>
							<span>{formatTime(time)}</span>
						</div>
						<div className='time-slot-seats'>
							<span>{getSeatsLeftText(timeSlot)}</span>
						</div>
					</div>
				) : null}
				<div className='time-slot-price-tag-wrapper'>
					<div className='time-slot-price'>
						{hasDiscount(timeSlot) ? (
							<span className='time-slot-original-price'>
								{formatOriginalPrice(timeSlot)}
							</span>
						) : null}
						<span className='time-slot-price-text'>
							{formatPrice(timeSlot)}
						</span>
					</div>
					<div className='time-slot-discount'>
						<span className='time-slot-discount'>
							{getDiscountText(timeSlot)}
						</span>
					</div>
				</div>
			</div>
		);
	};

	isFixedStart() {
		const { inventoryType } = this.props.tour;
		return (
			inventoryType === INVENTORY_TYPE.FIXED_START_FIXED_DURATION ||
			inventoryType === INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION
		);
	}

	isAvailableAtFilteredTime = () => {
		const { filteredTime, timeSlots } = this.props;
		if (filteredTime) {
			return timeSlots.filter(
				timeSlot => timeSlot.get('time') === filteredTime,
			).size;
		}
		return timeSlots.size;
	};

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
		return (
			<div
				ref={node => (this.wrapper = node)}
				className={`variant-slots-wrapper ${
					isHighlighted ? 'highlighted' : ''
				} ${isAvailable ? '' : 'unavailable'}`}
			>
				<div
					className='variant-layer'
					ref={node => (this.variantLayer = node)}
				>
					<div className='variant-layer-inner'>
						{showVariant ? (
							<div className='variant-wrapper'>
								<div className='variant-name'>
									<span>{name}</span>
								</div>
								{variantInfo ? (
									<DangerousHTML
										html={`<span>${variantInfo.replace(
											/\r\n/g,
											'<br>',
										)}</span>`}
										className='variant-desc'
									/>
								) : null}
								{scheduleInfo && showScheduleInfo ? (
									<div className='variant-schedule-info'>
										<span>
											<LSpan className='emphasize'>
												{strings.CMN_NOTE}
											</LSpan>{' '}
											{scheduleInfo}
										</span>
									</div>
								) : null}
							</div>
						) : null}
						<div className='dummy-time-slot-wrapper' />
					</div>
				</div>
				<div className='time-slot-layer'>
					<div className='time-slot-layer-inner'>
						<div className='time-slot-list-wrapper'>
							{this.getTimeSlotList(
								timeSlots,
								filteredTime,
								showVariant,
							)}
						</div>
					</div>
				</div>
			</div>
		);
	}
}
