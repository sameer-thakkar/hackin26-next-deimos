import { useState } from 'react';
import { useSelector } from 'react-redux';

import { strings } from '@headout/aqua';
import { Box } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import { useDvtPicker } from 'Components/common/DvtPicker';
import { DatePickerHeader } from 'Components/common/DvtPicker/DatePickerHeader';
import { VariantCards } from 'Components/common/hopOnHopOff/variantCards';
import TourSelectionBar from 'Components/desktop/tourSelectionBar';

import { hasSingleTimeSlot, isSingleDateProduct } from 'Utils/bookingFlowUtils';
import { isSingleVariantProduct } from 'Utils/productUtils';
import {
	getPricing,
	getProduct,
	getSelectPageExperimentFlow,
} from 'Utils/stateUtils';

interface SelectionSectionProps {
	id: string;
	showHoHoExperimentV2: boolean;
	showHopOnHopOffRevampExperiment: boolean;
	openCalendar: () => void;
	onDateChange: (date: string) => void;
	handleNextClick: (
		from: 'Booking Itinerary Card' | 'Tour Selection Bar',
	) => void;
	showErrorWhenNoVariantSelected: boolean;
	onVariantSelect: () => void;
	highlightTimeSelection: boolean;
	toggleHighlightTimeSelection: (shouldHighlight: boolean) => void;
}

export const SelectionSection = ({
	id,
	showHopOnHopOffRevampExperiment,
	showHoHoExperimentV2,
	openCalendar,
	handleNextClick,
	onDateChange,
	showErrorWhenNoVariantSelected,
	onVariantSelect,
	toggleHighlightTimeSelection,
	highlightTimeSelection,
}: SelectionSectionProps) => {
	const {
		sortedVariantList,
		selectedTourId,
		timeSlots,
		selectedDate,
		selectedTime,
	} = useDvtPicker();

	const getBookButtonText = () => {
		if (!isSelectPageExperimentalFlow?.desktop) return strings.NEXT;
		if (!selectedTourId) return strings.SELECT_OPTION;
		if (!selectedTime) return strings.SELECT_TIME;
		return strings.NEXT;
	};

	const pricing = useSelector((state: any) => getPricing(state, id));
	const product = useSelector(state => getProduct(state, id));
	const isSelectPageExperimentalFlow = useSelector(state =>
		getSelectPageExperimentFlow(state, id),
	);
	const isSingleTime = hasSingleTimeSlot(
		pricing?.inventoryMap,
		selectedDate,
		selectedTourId,
	);
	const [disableScrollToTourSelection, setDisableScrollToTourSelection] =
		useState(true);

	const hasSingleVariant = isSingleVariantProduct(product);

	const enableScrollToTourSelectionOnVariantSelect = () => {
		onVariantSelect();
		setDisableScrollToTourSelection(false);
	};
	const isSingleDateTour = isSingleDateProduct(pricing?.inventoryMap);

	return (
		<Box
			className={css({
				position: 'relative',
			})}
		>
			<Box
				className={css({
					width: 'calc(100vw + 55rem)',
					marginLeft: '-65rem',
					paddingLeft: '65rem',
					borderBottomWidth: '1px',
					borderBottomColor: 'semantic.dividers.dark',
				})}
			>
				<DatePickerHeader
					numberOfDaysToShow={7}
					onMoreDatesClick={openCalendar}
					numberOfTimeSlotsAvailable={timeSlots?.length}
					onDateChange={onDateChange}
					numberOfTours={sortedVariantList?.length}
					numberOfAvailableTours={
						sortedVariantList?.filter?.(
							(tour: any) => tour.inventory,
						).length
					}
					showHoHoExperimentV2={false}
					showHopOnHopOffRevampExperiment={
						showHopOnHopOffRevampExperiment
					}
					shouldShowMoreDates={!isSingleDateTour}
					isNewDwebSelectPage={isSelectPageExperimentalFlow?.desktop}
				/>
			</Box>

			<VariantCards
				highlightTimeSelection={highlightTimeSelection}
				toggleHighlightTimeSelection={toggleHighlightTimeSelection}
				id='desktop-variant-selector'
				showHoHoExperimentV2={showHoHoExperimentV2}
				showHopOnHopOffRevampExperiment={
					showHopOnHopOffRevampExperiment
				}
				onVariantSelect={enableScrollToTourSelectionOnVariantSelect}
				showErrorWhenNoVariantSelected={showErrorWhenNoVariantSelected}
				onTimeSelectorClose={() => {}}
				highlightText={strings.HOHO.SELECT_TIMESLOT_TO_CONTINUE}
				showSelectPageDwebExperiment={
					isSelectPageExperimentalFlow?.desktop
				}
			/>
			<Box
				className={css({
					marginTop:
						isSelectPageExperimentalFlow?.desktop && !selectedTourId
							? '0'
							: 'space.32',
				})}
			>
				<TourSelectionBar
					id={id}
					key={disableScrollToTourSelection}
					disableScroll={disableScrollToTourSelection}
					selectedTourId={selectedTourId}
					selectedDate={selectedDate}
					hasSingleVariant={hasSingleVariant}
					selectedTime={selectedTime}
					isSingleTime={isSingleTime}
					displaySelection
					selectedDateFormat='ddd, MMM DD'
					callToActionText={getBookButtonText()}
					isNewSelectPage={isSelectPageExperimentalFlow?.desktop}
					onClick={() => handleNextClick('Tour Selection Bar')}
				/>
			</Box>
		</Box>
	);
};
