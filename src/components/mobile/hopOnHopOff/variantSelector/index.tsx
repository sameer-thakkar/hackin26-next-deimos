import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useRouter } from 'next/router';

import { useDvtPicker } from 'Components/common/DvtPicker';
import { DatePickerHeader } from 'Components/common/DvtPicker/DatePickerHeader';
import { VariantCards } from 'Components/common/hopOnHopOff/variantCards';
import RenderOneOf from 'Components/common/renderOneOf';

import { setBookingTourId, setBookingVariantId } from 'Actions/booking';

import { HorizontalVariantListMobile } from './horizontalVariantListMobile';

const HopOnHopMobileVariantSelector = ({
	onMoreDatesClick,
	onTimeSelectorClose,
	openTimeSelector,
	showHoHoExperimentV2,
	showHopOnHopOffRevampExperiment,
	isNewSelectPage,
}: {
	onMoreDatesClick: () => void;
	onTimeSelectorClose: (selectedTime?: string) => void;
	showHoHoExperimentV2: boolean;
	openTimeSelector?: boolean;
	showHopOnHopOffRevampExperiment: boolean;
	isNewSelectPage?: boolean;
}) => {
	const dispatch = useDispatch();
	const router = useRouter();
	const { id } = router.query;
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

		dispatch(
			setBookingTourId({
				id,
				tourId: null,
			}),
		);
		dispatch(
			setBookingVariantId({
				id,
				variantId: null,
			}),
		);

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

	const isSingleTime = timeSlots?.length === 1;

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
				isNewSelectPage={isNewSelectPage}
			/>
			<RenderOneOf
				positionalConditions={[!isNewSelectPage, !!isNewSelectPage]}
			>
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
				<HorizontalVariantListMobile isSingleTime={isSingleTime} />
			</RenderOneOf>
		</>
	);
};

export default HopOnHopMobileVariantSelector;
