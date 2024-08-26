import React, { useCallback } from 'react';

import { DatePickerHeader } from 'Components/common/DvtPicker/DatePickerHeader';

interface IDatePickerWrapper {
	timeSlots: Array<any>;
	sortedTours: Array<any>;
	tourGroupId: number;
	openCalendar: () => void;
	onDateChange: (date: string | null) => void;
}

export const DatePickerWrapper: React.FC<IDatePickerWrapper> = (
	props: IDatePickerWrapper,
) => {
	const { timeSlots, sortedTours, tourGroupId, onDateChange, openCalendar } =
		props;

	const availableToursCount = sortedTours?.filter?.(
		(tour: any) => tour?.inventory,
	)?.length;

	const onMoreDetailsClick = useCallback(() => {
		if (openCalendar) {
			openCalendar();
		}
	}, [openCalendar]);

	if (!sortedTours || !timeSlots) {
		return null;
	}

	return (
		<DatePickerHeader
			onDateChange={onDateChange}
			onMoreDatesClick={onMoreDetailsClick}
			numberOfTimeSlotsAvailable={timeSlots?.length}
			numberOfTours={sortedTours?.length}
			numberOfAvailableTours={availableToursCount}
			tourGroupId={tourGroupId}
			isCrossSell
		/>
	);
};
