import React from 'react';

import { formatTime } from 'Utils/dateUtils';
import {
	formatOriginalPrice,
	formatTimeSlotPrice,
	getDiscountText,
	getSeatsLeftText,
	hasDiscount,
	isSoldOut as isSoldOutfromTimeSlotUtils,
} from 'Utils/timeSlotUtils';

import { INVENTORY_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import DangerousHTML from '../common/dangerousHTML';
import LSpan from '../common/localizedTags/localizedSpan';

type Props = {
	tour?: any;
	filteredTime?: string;
	timeSlots: any;
	showTour: boolean;
	isHighlighted: boolean;
	scheduleInfo: string;
	onSlotChange: (...args: any[]) => any;
	shouldScrollIntoView?: boolean;
	onMouseEnter?: (...args: any[]) => any;
	onMouseLeave?: (...args: any[]) => any;
	showScheduleInfo?: boolean;
};

export default class TourSlotsComponent extends React.Component<Props> {
	getTimeSlotList = (timeSlots: any, filteredTime: any, showTour: any) => {
		const filteredTimeSlots = timeSlots
			.map((timeSlot: any) => timeSlot?.time)
			.filter((time: any) => !filteredTime || filteredTime === time);
		if (filteredTimeSlots.length > 0 || !showTour) {
			return timeSlots.map((timeSlot: any, index: any) =>
				this.getTimeSlot(timeSlot, index, filteredTime, showTour),
			);
		}
		const isFixedStart = this.isFixedStart();

		return (
			<div className='time-slot-wrapper unavailable'>
				{showTour ? <div className='dummy-tour-wrapper' /> : null}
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

	// @ts-expect-error TS(7006): Parameter 'timeSlot' implicitly has an 'any' type.
	getTimeSlot = (timeSlot, index, filteredTime, showTour) => {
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
				onClick={() => onSlotChange({ time, tourId: tour?.id })}
			>
				{showTour ? <div className='dummy-tour-wrapper' /> : null}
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
							{formatTimeSlotPrice(timeSlot)}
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
				(timeSlot: any) => timeSlot?.time === filteredTime,
			).length;
		}

		return timeSlots.length;
	};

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
		const { name, tourInfo } = tour;
		const isAvailable = this.isAvailableAtFilteredTime();

		return (
			<div
				ref={node => ((this as any).wrapper = node) as any}
				className={`tour-slots-wrapper ${
					isHighlighted ? 'highlighted' : ''
				} ${isAvailable ? '' : 'unavailable'}`}
				data-qa-marker={`preference-${name}-${
					isAvailable ? 'available' : 'unavailable'
				}`}
			>
				<div
					className='tour-layer'
					ref={node => ((this as any).tourLayer = node) as any}
				>
					<div className='tour-layer-inner'>
						{showTour ? (
							<div className='tour-wrapper'>
								<div className='tour-name'>
									<span>{name}</span>
								</div>
								{tourInfo ? (
									<DangerousHTML
										html={`<span>${tourInfo.replace(
											/\r\n/g,
											'<br>',
										)}</span>`}
										className='tour-desc'
									/>
								) : null}
								{scheduleInfo && showScheduleInfo ? (
									<div className='tour-schedule-info'>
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
								showTour,
							)}
						</div>
					</div>
				</div>
			</div>
		);
	}
}
