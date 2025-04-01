import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import Conditional from 'Components/common/conditional';
import { useDvtPicker } from 'Components/common/DvtPicker';
import { DatePickerHeader } from 'Components/common/DvtPicker/DatePickerHeader';
import { VariantCards } from 'Components/common/hopOnHopOff/variantCards';
import RenderOneOf from 'Components/common/renderOneOf';
import { InfoSection } from 'Components/mobile/experimentalSelectScreen/infoSection';

import { getBookPageInstructions } from 'Utils/productUtils';
import { getProduct } from 'Utils/stateUtils';

import { setBookingTourId, setBookingVariantId } from 'Actions/booking';

import ExperimentalDateStrip from './dateStrip';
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
	const { id } = router.query as { id: string };
	const [highlightTimeSelection, toggleHighlightTimeSelection] =
		useState(false);
	const {
		sortedVariantList,
		selectedTourId,
		timeSlots,
		resetTime,
		resetVariant,
	} = useDvtPicker();

	const product = useSelector((state: any) => getProduct(state, id));

	const bookPageInstructions = getBookPageInstructions(product);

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
			<RenderOneOf
				positionalConditions={[!isNewSelectPage, !!isNewSelectPage]}
			>
				<DatePickerHeader
					onMoreDatesClick={() => {
						onMoreDatesClick?.();
					}}
					numberOfTimeSlotsAvailable={timeSlots?.length}
					onDateChange={onDateChange}
					numberOfTours={sortedVariantList?.length}
					numberOfAvailableTours={
						sortedVariantList?.filter?.(
							(tour: any) => tour.inventory,
						).length
					}
					showHoHoExperimentV2={showHoHoExperimentV2}
					isNewSelectPage={isNewSelectPage}
				/>
				<ExperimentalDateStrip id={id} />
			</RenderOneOf>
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
			<Conditional if={isNewSelectPage}>
				<InfoSection bookPageInstructions={bookPageInstructions} />
			</Conditional>
		</>
	);
};

export default HopOnHopMobileVariantSelector;
