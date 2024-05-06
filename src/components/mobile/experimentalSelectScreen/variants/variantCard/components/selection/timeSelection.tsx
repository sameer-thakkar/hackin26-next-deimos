import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';

import { SelectClock } from 'Assets/svg/selectClock';

import { useVariantCard } from 'Contexts/variantContext';
import { trackEvent } from 'Utils/analytics';
import { getHumanReadableTime } from 'Utils/dateUtils';
import { getListingPriceFromPriceProfile } from 'Utils/pricingUtils';

import { setBookingTime } from 'Actions/booking';

import { BOOKING_STAGES } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { SelectionItem } from './selectionItem';

export const TimeSelection = ({
	selectedDate,
	changeBookingState,
	selectedTime,
	tour,
	pricing,
	tgid,
	selectedTourId,
	isSelected,
	cardIndex,
}: any) => {
	const [timeText, setTimeText] = useState(
		strings.NEW_SELECT_PAGE.SELECT_TIME,
	);
	const [subtext, setSubtext] = useState(null) as any;

	const { tourId } = tour;

	const { setDefaultTime } = useVariantCard();

	const dispatch = useDispatch();

	const availableTimeSlots = useMemo(() => {
		const { availabilities }: { availabilities: AvailabilityType[] } =
			pricing;
		let slots = availabilities.slice();
		slots.sort(
			(a, b) =>
				getListingPriceFromPriceProfile(a.priceProfile) -
				getListingPriceFromPriceProfile(b.priceProfile),
		);

		if (selectedDate)
			slots = slots.filter(
				(slot: any) => slot.startDate === selectedDate,
			);

		if (tour.tourId)
			slots = slots.filter((slot: any) => slot.tourId === Number(tourId));

		slots = slots.filter((slot: any, index: any, self: any) => {
			const firstIndex = self.findIndex(
				(indexSlot: any) => indexSlot.startTime === slot.startTime,
			);
			return firstIndex === index;
		});
		return slots;
	}, [selectedDate, tour, pricing]);

	useEffect(() => {
		let timeoutId: ReturnType<typeof setTimeout>;
		setSubtext(null);
		timeoutId = setTimeout(() => {
			if (!isSelected) return;
			const inventoryType = tour?.tour?.inventoryType;
			if (inventoryType.startsWith('FLEXIBLE_START')) {
				const timeSlot = strings.formatString(
					'{0} - {1}',
					getHumanReadableTime(tour.inventory.startTime),
					getHumanReadableTime(tour.inventory.endTime),
				);
				setTimeText(timeSlot);

				dispatch(
					setBookingTime({
						id: tgid,
						time: tour.inventory.startTime,
						defaultSelection: true,
					}),
				);
				setSubtext(strings.NEW_SELECT_PAGE.VISIT_ANYTIME);
				setDefaultTime(true);
			} else if (availableTimeSlots.length === 1) {
				dispatch(
					setBookingTime({
						id: tgid,
						time: availableTimeSlots[0]?.startTime,
						defaultSelection: true,
					}),
				);
				setTimeText(
					getHumanReadableTime(availableTimeSlots[0]?.startTime),
				);
				setSubtext(strings.NEW_SELECT_PAGE.SINGLE_TIME);
				setDefaultTime(true);
			} else {
				setTimeText(
					selectedTime
						? getHumanReadableTime(selectedTime)
						: strings.SELECT_TIME,
				);
				setDefaultTime(false);
			}
		}, 10);

		return () => {
			if (timeoutId) clearTimeout(timeoutId);
		};
	}, [selectedTourId, selectedTime]);

	return (
		<SelectionItem
			icon={SelectClock}
			disabled={!selectedDate}
			onClick={(e: any) => {
				e.stopPropagation();
				e.preventDefault();
				trackEvent({
					eventName: 'Variant Card Field Clicked',
					'Field Name': 'Time',
					Ranking: cardIndex + 1,
				});
				if (subtext) return;
				changeBookingState(BOOKING_STAGES.TIME_SELECTION);
			}}
			text={timeText}
			subtext={subtext}
			isNextTab={!selectedTime && selectedDate}
		/>
	);
};
