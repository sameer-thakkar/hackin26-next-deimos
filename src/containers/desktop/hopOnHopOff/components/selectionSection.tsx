import { useState } from 'react';
import { useSelector } from 'react-redux';

import { strings } from '@headout/aqua';
import { Box } from '@headout/eevee';
import { Conditional } from '@headout/espeon/components/common/Conditional';
import { css, cx } from '@headout/pixie/css';

import { FilterSelectorWrapper } from 'Components/common/filterSelector/selectorWrapper';
import { VariantCards } from 'Components/common/hopOnHopOff/variantCards';
import { RnplBanner } from 'Components/common/reserveNowPayLater/rnplBanner';
import TourSelectionBar from 'Components/desktop/tourSelectionBar';
import { InfoSection } from 'Components/mobile/experimentalSelectScreen/infoSection';
import ExperimentalDateStrip from 'Components/mobile/hopOnHopOff/variantSelector/dateStrip';

import { useDvtPicker } from 'Hooks/useDvtPicker';
import usePriorityFilter from 'Hooks/usePriorityFilter';
import { hasSingleTimeSlot } from 'Utils/bookingFlowUtils';
import {
	getBookPageInstructions,
	isFilterPropertiesFlow,
	isGuidedTourFlow,
	isSingleVariantProduct,
} from 'Utils/productUtils';
import {
	getPriceFetchingStatus,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';

interface SelectionSectionProps {
	id: string;
	onDateChange: (date: string) => void;
	handleNextClick: (
		from: 'Booking Itinerary Card' | 'Tour Selection Bar',
	) => void;
	showErrorWhenNoVariantSelected: boolean;
	onVariantSelect: () => void;
	highlightTimeSelection: boolean;
	toggleHighlightTimeSelection: (shouldHighlight: boolean) => void;
	clickToActionLoadingState?: boolean;
}

export const SelectionSection = ({
	id,
	handleNextClick,
	onDateChange,
	showErrorWhenNoVariantSelected,
	onVariantSelect,
	toggleHighlightTimeSelection,
	highlightTimeSelection,
	clickToActionLoadingState = false,
}: SelectionSectionProps) => {
	const { selectedTourId, selectedDate, selectedTime, filterValue } =
		useDvtPicker();

	const getBookButtonText = () => {
		if (!selectedTourId) return strings.SELECT_OPTION;
		if (!selectedTime) return strings.SELECT_TIME;
		return strings.NEXT;
	};

	const { pricing, product, isPriceFetchForDateInProgress } = useSelector(
		(state: any) => {
			const pricing = getPricing(state, id);
			const { sortedInventoryDates } = pricing ?? {};
			const isPriceFetchForDateInProgress =
				getPriceFetchingStatus(state, id) &&
				!sortedInventoryDates?.includes(selectedDate);
			return {
				pricing,
				product: getProduct(state, id),
				isPriceFetchForDateInProgress,
			};
		},
	);

	const bookPageInstructions = getBookPageInstructions(product);
	const isSingleTime = hasSingleTimeSlot(
		pricing?.inventoryMap,
		selectedDate,
		selectedTourId,
	);
	const [disableScrollToTourSelection, setDisableScrollToTourSelection] =
		useState(true);

	const hasSingleVariant = isSingleVariantProduct(product);

	// Filter-related state and logic
	const { skipFilterSelection } = usePriorityFilter({
		id,
	});
	const showFilters =
		(isFilterPropertiesFlow(product) || isGuidedTourFlow(product)) &&
		!skipFilterSelection;

	const onClosestAvailableClick = (props?: {
		dateSelected?: string;
		prevDate?: string;
	}) => {
		if (props?.dateSelected) {
			// This will be handled by the parent component through onDateChange
			onDateChange(props.dateSelected);
		}
	};

	const enableScrollToTourSelectionOnVariantSelect = () => {
		onVariantSelect();
		setDisableScrollToTourSelection(false);
	};

	return (
		<Box
			className={css({
				position: 'relative',
				display: 'flex',
				flexDirection: 'column',
				gap: 'space.32',
				'& .select-page-info-box': {
					marginLeft: '0 !important',
					marginRight: '0 !important',
				},
			})}
		>
			<Box
				className={css({
					width: 'calc(100vw + 55rem)',
					marginLeft: '-65rem',
					paddingLeft: '65rem',
				})}
			>
				<ExperimentalDateStrip id={id} onDateChange={onDateChange} />
			</Box>
			<RnplBanner isNewSelectPage />

			<div
				data-tab-name={strings.HOHO.CONTENT_TABS.Selections}
				id='Options'
				className={cx(
					'tab-detail-section',
					css({
						display: 'flex',
						flexDirection: 'column',
						gap: 'space.32',
					}),
				)}
			>
				<Conditional if={showFilters}>
					<Box
						id='desktop-filter-selector'
						className={css({
							width: '100%',
						})}
					>
						<FilterSelectorWrapper
							id={id}
							onClosestAvailableClick={onClosestAvailableClick}
							showLoading={isPriceFetchForDateInProgress}
							toggleAutoScrollTimeEl={() => {}}
							isNewSelectPage
						/>
					</Box>
				</Conditional>

				<Conditional
					if={
						showFilters
							? Boolean(filterValue) ||
							  isPriceFetchForDateInProgress
							: true
					}
				>
					<VariantCards
						highlightTimeSelection={highlightTimeSelection}
						toggleHighlightTimeSelection={
							toggleHighlightTimeSelection
						}
						id='desktop-variant-selector'
						onVariantSelect={
							enableScrollToTourSelectionOnVariantSelect
						}
						showErrorWhenNoVariantSelected={
							showErrorWhenNoVariantSelected
						}
						highlightText={strings.HOHO.SELECT_TIMESLOT_TO_CONTINUE}
					/>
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
						clickToActionLoadingState={clickToActionLoadingState}
						onClick={() => handleNextClick('Tour Selection Bar')}
					/>
				</Conditional>
			</div>
			<InfoSection bookPageInstructions={bookPageInstructions} />
		</Box>
	);
};
