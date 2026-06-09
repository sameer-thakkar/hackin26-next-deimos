import React, { useState } from 'react';

import Conditional from 'Components/common/conditional';
import { hpPartTwoTime } from 'Components/common/customHarryPotter';
import type { dateTimeDetailsProps } from 'Components/common/seatmapSelectPage/dateTimeDetails/interface';
import { DateTimeWrapper } from 'Components/common/seatmapSelectPage/dateTimeDetails/styles';
import SeatmapDateTimeSelectionDrawer from 'Components/mobile/seatmapDateTimeSelectionDrawer';

import { CalendarIcon } from 'Assets/svg/bookingPage';
import { RightArrowIconSvg } from 'Assets/svg/product';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { getHumanReadableDate, getHumanReadableTime } from 'Utils/dateUtils';
import {
	getBooking,
	getCalendarInventories,
	getCurrentLanguageCode,
} from 'Utils/stateUtils';

import { setBookingDate } from 'Actions/booking';

import {
	CHECKOUT_DATE_TIME_DELIMITER,
	HARRY_POTTER_CURSED_CHILD_TGID,
} from 'Constants/constants';

import colors from 'Static/typography/colors';

const DateTimeDetails = ({
	id,
	openDateTimeDrawerOnClick,
	isSeatmapSelectPage,
}: dateTimeDetailsProps) => {
	const dispatch = useAppDispatch();
	const [isDrawerOpen, openDrawer] = useState(isSeatmapSelectPage);
	const [isCalendarOpenFirst, setCalendarOpenFirst] =
		useState(isSeatmapSelectPage);
	const booking = useAppSelector(state => getBooking(state, id));
	const inventoryData = useAppSelector(state =>
		getCalendarInventories(state, id),
	);
	const lang = useAppSelector(getCurrentLanguageCode);

	const { selectedDate, selectedTime } = booking ?? {};

	const outputFormat = lang === 'de' ? 'DD.MM.YYYY' : 'll';
	const dateDetails = selectedDate
		? getHumanReadableDate(selectedDate, lang, outputFormat)
		: '';

	const isTwoPartShow = String(id) === HARRY_POTTER_CURSED_CHILD_TGID;
	const partTwoTime = selectedTime ? hpPartTwoTime(selectedTime) : '';
	const partTwoTimeDetails = partTwoTime
		? getHumanReadableTime(partTwoTime, lang, ' & LT', 'HH:mm:ss')
		: '';
	const timeDetails =
		selectedDate && selectedTime
			? getHumanReadableTime(selectedTime, lang, 'LT', 'HH:mm:ss')
			: '';

	if (!selectedDate) {
		const { sortedInventoryDates } = inventoryData;
		const firstAvailDate = sortedInventoryDates[0];
		dispatch(setBookingDate({ id, date: firstAvailDate }));
	}

	const handleClick = () => {
		if (openDateTimeDrawerOnClick)
			openDrawer((prevState?: boolean) => !prevState);
	};
	return (
		<>
			<DateTimeWrapper
				className='date-time-subheading'
				openDateTimeDrawerOnClick={openDateTimeDrawerOnClick}
				onClick={handleClick}
			>
				<div>
					<CalendarIcon
						color={
							openDateTimeDrawerOnClick
								? colors.GREY_DS.G3
								: colors.GREY_DS.G4
						}
						width={'16'}
						height={'16'}
					/>
				</div>
				{dateDetails}
				<span className='date-time-separator'>
					{CHECKOUT_DATE_TIME_DELIMITER}
				</span>
				<span className='time-heading'>
					{timeDetails}
					<Conditional if={isTwoPartShow}>
						{partTwoTimeDetails}
					</Conditional>
					<Conditional if={openDateTimeDrawerOnClick}>
						<RightArrowIconSvg width={12} height={12} />
					</Conditional>
				</span>
			</DateTimeWrapper>
			<SeatmapDateTimeSelectionDrawer
				id={id}
				isOpen={isDrawerOpen ?? false}
				autoSelectTimeSlots={false}
				openCalendarFirst={isCalendarOpenFirst}
				handleToggle={() => {
					openDrawer(false);
					if (isCalendarOpenFirst) setCalendarOpenFirst(false);
				}}
			/>
		</>
	);
};

export default DateTimeDetails;
