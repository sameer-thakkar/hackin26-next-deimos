import React, { memo, useCallback } from 'react';
import { useSelector } from 'react-redux';

import { SingleTimeSlotAvailable } from 'Components/common/DvtPicker/SingleTimeSlotAvailable';

import { ClockMin } from 'Assets/svg/selectScreen';

import type { IVariant } from 'Utils/crossSell/types';
import { getHumanReadableTime } from 'Utils/dateUtils';
import { getPricing } from 'Utils/stateUtils';
import { getOpenCloseTime } from 'Utils/tourUtils';

import { strings } from 'Constants/strings';

import { DropdownSelector } from '../dropDownSelector/DropDownSelector';

import {
	SingleTimeListStrip,
	SingleTimeSelectionWrapper,
	TimeListStrip,
	TimeSelectionDropdownWrapper,
} from './styles';

interface IOperatingHours {
	tourGroupId: string;
	selectedTourId: string;
	selectedDate: string;
	selectedInventoryType: string;
}

const CLOCK_DIMENSIONS = 12;

const OperatingHoursSection: React.FC<IOperatingHours> = memo(
	(props: IOperatingHours) => {
		const {
			tourGroupId,
			selectedDate = '',
			selectedTourId = '',
			selectedInventoryType = '',
		} = props;
		const { pricing } = useSelector(state => {
			return {
				pricing: getPricing(state, tourGroupId) ?? {},
			};
		});

		const { inventoryMapByTourDate } = pricing;
		const inventoryTimeSlots =
			inventoryMapByTourDate?.[selectedTourId]?.[selectedDate];
		const isSingleTime = inventoryTimeSlots?.length === 1;

		const { startTime, endTime } =
			inventoryTimeSlots?.length > 0 && inventoryTimeSlots[0];
		const formattedStartTime = getHumanReadableTime(startTime);
		const formattedEndTime = getHumanReadableTime(endTime);

		const openCloseTime = getOpenCloseTime(
			formattedStartTime,
			formattedEndTime,
			selectedInventoryType,
		);

		if (isSingleTime && openCloseTime) {
			return (
				<SingleTimeListStrip>
					<TimeListStrip className='timelist-strip'>
						<ClockMin
							className='min-clock'
							height={CLOCK_DIMENSIONS}
							width={CLOCK_DIMENSIONS}
						/>
						<p className='single-time-slot-text'>{openCloseTime}</p>
					</TimeListStrip>
				</SingleTimeListStrip>
			);
		}

		return null;
	},
);

interface ITimeSelectionSection {
	selectedTime: string;
	timeSlots: Array<any>;
	variants: Array<IVariant>;
	onTimeSelectionSectionClick: () => void;
}

const TimeSelectionSection: React.FC<ITimeSelectionSection> = memo(
	(props: ITimeSelectionSection) => {
		const {
			selectedTime,
			timeSlots,
			variants,
			onTimeSelectionSectionClick,
		} = props;

		const onTimeDropdownClick = useCallback(() => {
			if (timeSlots?.length <= 1) return;

			if (onTimeSelectionSectionClick) {
				onTimeSelectionSectionClick();
			}
		}, [onTimeSelectionSectionClick, timeSlots?.length]);

		if (timeSlots?.length === 1) {
			return (
				<SingleTimeSelectionWrapper>
					<SingleTimeSlotAvailable
						startTime={timeSlots?.[0]?.inventory?.startTime}
						endTime={timeSlots?.[0]?.inventory?.endTime}
						singleVariant={variants?.length === 1}
					/>
				</SingleTimeSelectionWrapper>
			);
		}

		if (timeSlots?.length > 1) {
			return (
				<TimeSelectionDropdownWrapper onClick={onTimeDropdownClick}>
					<DropdownSelector
						selectorHeading={strings.SELECT_TIME}
						fieldValue={
							getHumanReadableTime(selectedTime)?.toUpperCase() ||
							null
						}
						onDropdownClick={onTimeDropdownClick}
					/>
				</TimeSelectionDropdownWrapper>
			);
		}

		return null;
	},
);

OperatingHoursSection.displayName = 'OperatingHoursSection';
TimeSelectionSection.displayName = 'TimeSelectionSection';

export { OperatingHoursSection, TimeSelectionSection };
