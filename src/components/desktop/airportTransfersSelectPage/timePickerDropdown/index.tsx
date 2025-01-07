import React from 'react';
import type { RootStateOrAny } from 'react-redux';
import { useSelector } from 'react-redux';
import dayjs from 'dayjs';

import { Dropdown } from '@headout/eevee';

import type { TAirportTransfersSearchFormState } from 'Reducers/airportTransfersBookingDataStore';

import { TIME_FORMAT, TIME_FORMAT_DISPLAY } from 'Constants/airportTransfers';

import { TimeListItem, TimePickerDropdownContainer } from './style';

export const TimePickerDropdown = React.forwardRef<
	HTMLDivElement,
	{
		onTimeSelect: (time: string) => void;
	}
>(function TimePickerDropdownWithoutRef({ onTimeSelect }, ref) {
	const pickupDate = useSelector<
		RootStateOrAny,
		TAirportTransfersSearchFormState['pickupDate']
	>(state => state.airportTransfersBookingDataStore.pickupDate);

	const isToday = dayjs().isSame(dayjs(pickupDate), 'day');

	return (
		<TimePickerDropdownContainer
			ref={ref}
			data-qa-marker='time-picker-dropdown'
		>
			{getDayTimes(isToday).map((time, index) => (
				<Dropdown.Item asChild key={time}>
					<TimeListItem
						onClick={() => onTimeSelect(time)}
						data-qa-marker={`time-list-item-${index}`}
					>
						{dayjs(time, TIME_FORMAT).format(TIME_FORMAT_DISPLAY)}
					</TimeListItem>
				</Dropdown.Item>
			))}
		</TimePickerDropdownContainer>
	);
});

/*
 * This function returns a list of times for the given day.
 * If the day is not today, it returns a list of all the times in 15 minute increments.
 *  If the day is today, it returns a list of all the times from now until the end of the day, also in 15 minute increments.
 */
const getDayTimes = (isToday: boolean) => {
	const times = [];

	if (isToday) {
		let nextTime = dayjs().add(15, 'minute');

		while (dayjs().isSame(nextTime, 'day')) {
			if (nextTime.minute() % 15 === 0) {
				times.push(nextTime.format(TIME_FORMAT));
			}
			nextTime = nextTime.add(1, 'minute');
		}
	} else {
		for (let h = 0; h < 24; h++) {
			for (let m = 0; m < 60; m += 15) {
				const dt = dayjs().hour(h).minute(m).second(0);
				times.push(dt.format(TIME_FORMAT));
			}
		}
	}

	return times;
};
