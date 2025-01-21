import { useState } from 'react';

import { useDvtPicker } from 'Components/common/DvtPicker';
import { DatePickerHeader } from 'Components/common/DvtPicker/DatePickerHeader';
import { VariantCards } from 'Components/common/hopOnHopOff/variantCards';

const HopOnHopMobileVariantSelector = ({
	onMoreDatesClick,
	onTimeSelectorClose,
	openTimeSelector,
	showHoHoExperimentV2,
	showHopOnHopOffRevampExperiment,
}: {
	onMoreDatesClick: () => void;
	onTimeSelectorClose: (selectedTime?: string) => void;
	showHoHoExperimentV2: boolean;
	openTimeSelector?: boolean;
	showHopOnHopOffRevampExperiment: boolean;
}) => {
	const [highlightTimeSelection, toggleHighlightTimeSelection] =
		useState(false);
	const {
		sortedVariantList,
		selectedTourId,
		timeSlots,
		resetTime,
		resetVariant,
	} = useDvtPicker();

	const onDateChange = (selectedDate: string) => {
		resetTime(Number(selectedTourId));
		if (sortedVariantList?.length > 1) {
			resetVariant(selectedDate);
			const variantsElement = document.querySelector(
				'#mweb-variant-selector .variants',
			);
			if (variantsElement) {
				variantsElement.scrollTo({ left: 0, behavior: 'smooth' });
			}
		}
	};

	return (
		<>
			<DatePickerHeader
				onMoreDatesClick={() => {
					onMoreDatesClick?.();
				}}
				numberOfTimeSlotsAvailable={timeSlots?.length}
				onDateChange={onDateChange}
				numberOfTours={sortedVariantList?.length}
				numberOfAvailableTours={
					sortedVariantList?.filter?.((tour: any) => tour.inventory)
						.length
				}
				showHoHoExperimentV2={showHoHoExperimentV2}
			/>
			<VariantCards
				highlightTimeSelection={highlightTimeSelection}
				toggleHighlightTimeSelection={toggleHighlightTimeSelection}
				id='mweb-variant-selector'
				showHoHoExperimentV2={showHoHoExperimentV2}
				onTimeSelectorClose={onTimeSelectorClose}
				openTimeSelector={openTimeSelector}
				showHopOnHopOffRevampExperiment={
					showHopOnHopOffRevampExperiment
				}
			/>
		</>
	);
};

export default HopOnHopMobileVariantSelector;
