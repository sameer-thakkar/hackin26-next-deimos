import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { strings } from '@headout/aqua';
import { Box, Text } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import TimeListWrapper, { Shimmer } from 'Containers/desktop/TimeList/timeList';

import Conditional from 'Components/common/conditional';
import { SingleTimeSlotAvailable } from 'Components/common/DvtPicker/SingleTimeSlotAvailable';
import { HorizontalVariantList } from 'Components/common/horizontalVariantList';
import LP from 'Components/common/localizedTags/localizedParagraph';

import useDidUpdateEffect from 'Hooks/useDidUpdateEffect';
import { useDvtPicker } from 'Hooks/useDvtPicker';
import { isFilterPropertiesFlow } from 'Utils/productUtils';
import {
	getPriceFetchingStatus,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';
import { getVariantList } from 'Utils/tourUtils';

import { VariantSelectorWrapper } from './style';

interface VariantCardsProps {
	id: string;
	showErrorWhenNoVariantSelected?: boolean;
	onVariantSelect?: () => void;
	highlightTimeSelection: boolean;
	toggleHighlightTimeSelection: (value: boolean) => void;
	highlightText?: boolean;
}

export const VariantCards = ({
	id,
	showErrorWhenNoVariantSelected,
	highlightTimeSelection,
	toggleHighlightTimeSelection,
	highlightText,
}: VariantCardsProps) => {
	const {
		query: { id: productID },
	} = useRouter();

	const { product, isPriceFetchInProgress, pricing } = useSelector(state => {
		const product = getProduct(state, productID);
		const pricing = getPricing(state, productID);
		const isPriceFetchInProgress = getPriceFetchingStatus(state, id);
		return {
			product,
			isPriceFetchInProgress,
			pricing,
		};
	});

	const [isTimeDropdownOpen, setIsTimeDropdownOpen] = useState(false);
	const [autoScrollTimeEl, toggleAutoScrollTimeEl] = useState(false);

	const {
		variantList: sortedVariantList,
		selectedDate,
		timeSlots,
		selectedInventoryType,
		selectedTourId,
		selectedTime,
	} = useDvtPicker();

	let isMultiVariantSingleAvailability = false;
	if (selectedDate && selectedTime && !isPriceFetchInProgress) {
		const variantList = getVariantList(pricing, selectedDate, selectedTime);
		isMultiVariantSingleAvailability =
			variantList?.length === 1 && variantList[0].isAvailable;
	}

	useEffect(() => {
		toggleHighlightTimeSelection(false);
	}, [selectedTime]);

	useDidUpdateEffect(() => {
		toggleAutoScrollTimeEl(false);
		setIsTimeDropdownOpen(true);
	}, [selectedDate]);

	useDidUpdateEffect(() => {
		if (selectedTime) {
			toggleHighlightTimeSelection(false);
			setIsTimeDropdownOpen(false);
		}
	}, [selectedTime]);

	const getTimeSlotsSection = () => {
		if (isPriceFetchInProgress) {
			return <Shimmer />;
		}
		if (timeSlots.length === 1) {
			return (
				<SingleTimeSlotAvailable
					startTime={timeSlots?.[0]?.inventory?.startTime}
					endTime={timeSlots?.[0]?.inventory?.endTime}
					selectedInventoryType={selectedInventoryType}
					duration={timeSlots?.[0]?.duration}
					singleVariant={sortedVariantList.length === 1}
					selectedTourId={selectedTourId}
					isSelectPageExperimentalFlow
				/>
			);
		} else if (
			timeSlots.length > 1 &&
			(selectedTourId || sortedVariantList.length === 1)
		) {
			return (
				<Box
					className={css({
						'& button:focus-visible': {
							outline: 'none !important',
						},
					})}
					id='select-time-list-wrapper'
				>
					<TimeListWrapper
						id={productID}
						tourId={selectedTourId}
						isMultiVariantSingleAvailability={
							isMultiVariantSingleAvailability
						}
						shouldAutoScroll={autoScrollTimeEl}
						toggleAutoScrollTimeEl={toggleAutoScrollTimeEl}
						highlight={highlightTimeSelection}
						isTimeDropdownOpen={isTimeDropdownOpen}
						setDefaultOpen={setIsTimeDropdownOpen}
						highlightText={highlightText}
					/>
				</Box>
			);
		}
	};

	return (
		<VariantSelectorWrapper id={id}>
			<Conditional
				if={
					sortedVariantList.length > 1 ||
					isFilterPropertiesFlow(product)
				}
			>
				<Box>
					<LP
						className={headingStyles}
						id='variant_selection_section'
					>
						{strings.VP_TITLE_SELECT_PREFERENCE}
					</LP>
					<Conditional
						if={showErrorWhenNoVariantSelected && !selectedTourId}
					>
						<Text className='error-text'>
							{strings.SELECT_PREFERENCE_TO_CONTINUE}
						</Text>
					</Conditional>
					<div className='variants'>
						<HorizontalVariantList />
					</div>
				</Box>
			</Conditional>
			<Conditional if={selectedTourId || isPriceFetchInProgress}>
				<div className='time-slot-section'>{getTimeSlotsSection()}</div>
			</Conditional>
		</VariantSelectorWrapper>
	);
};

const headingStyles = css({
	textStyle: 'heading.regular',
	marginBottom: '1rem',
});
