import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import Conditional from 'Components/common/conditional';
import { useDvtPicker } from 'Components/common/DvtPicker';
import { DatePickerHeader } from 'Components/common/DvtPicker/DatePickerHeader';
import { SingleTimeSlotAvailable } from 'Components/common/DvtPicker/SingleTimeSlotAvailable';
import LP from 'Components/common/localizedTags/localizedParagraph';
import { PriceTagSection } from 'Components/common/priceTagSection';
import { ReactMarkdownRenderer } from 'Components/common/reactMarkdownRenderer';
import SkeletonLoader from 'Components/common/skeletonLoader';
import TimeListItem from 'Components/common/timeListItem';
import {
	TimeListItemWrapper,
	TimeSelectorWrapper,
	VariantDetailsCard,
	VariantSelectorWrapper,
} from 'Components/mobile/hopOnHopOff/variantSelector/style';
import SlideUpPopup from 'Components/mobile/slideUpPopup';

import { ChevronDown } from 'Assets/svg/tourListPage';

import { getHumanReadableTime } from 'Utils/dateUtils';
import { getProduct } from 'Utils/stateUtils';

import { setBookingDate } from 'Actions/booking';

import { strings } from 'Constants/strings';

const HopOnHopMobileVariantSelector = ({
	onMoreDatesClick,
	onTimeSelectorClose,
	openTimeSelector,
	showHoHoExperimentV2,
}: {
	onMoreDatesClick: () => void;
	onTimeSelectorClose: (selectedTime?: string) => void;
	showHoHoExperimentV2: boolean;
	openTimeSelector?: boolean;
}) => {
	const { query } = useRouter();
	const { id } = query;
	const [timeDrawerOpen, setTimeDrawerOpen] = useState(false);

	const { product } = useSelector(state => ({
		product: getProduct(state, id),
	}));
	const { variants = [] } = product ?? {};
	const dispatch = useDispatch();

	const {
		selectedVariantId,
		selectedDate,
		selectedTime,
		sortedVariantList,
		selectedTourId,
		timeSlots,
		onVariantSelected,
		onTimeSelected,
		selectedInventoryType,
		isLoadingInventory,
		resetTime,
		resetVariant,
	} = useDvtPicker();

	const onNextAvailableClicked = (date: string) => {
		dispatch(
			setBookingDate(
				{
					id: String(id),
					date: date,
					defaultSelection: false,
				},
				true,
			),
		);
	};

	const variantCards = useMemo(() => {
		if (
			(isLoadingInventory && sortedVariantList.length > 1) ||
			!sortedVariantList?.length ||
			!selectedDate
		)
			return Array.from({ length: sortedVariantList.length || 3 }).map(
				(_, index) => (
					<SkeletonLoader
						width='223px'
						height='248px'
						borderRadius='12px'
						key={index}
						className='skeleton-card'
					/>
				),
			);

		return sortedVariantList.map(
			(
				{
					tourId,
					variantId,
					isAvailable,
					closestAvailable,
					inventory,
				}: any,
				index: number,
			) => {
				const variant = variants.find(
					(variant: any) => variant.id === variantId,
				);
				const { variantInfo, id, name, listingPrice } = variant;

				const description =
					variantInfo?.split?.('\n')?.[0]?.slice(2)?.trim?.() ?? '';

				const {
					originalPrice,
					finalPrice,
					bestDiscount,
					currencyCode,
				} = listingPrice ?? {};
				const { closestAvailableDate, isFutureDate } =
					closestAvailable ?? {};

				return (
					<VariantDetailsCard
						key={id}
						$selected={id === selectedVariantId}
						$isUnavailable={!isAvailable}
						$showHoHoExperimentV2={showHoHoExperimentV2}
						onClick={event =>
							onVariantSelected({
								event,
								variantId,
								tourId,
								isAvailable,
								index,
								trackSelectEvent: true,
								triggeredBy: 'User',
							})
						}
					>
						<Conditional if={showHoHoExperimentV2}>
							<div
								className={`radio ${
									id === selectedVariantId ? 'selected' : ''
								}`}
							>
								<Conditional if={isAvailable}>
									<div className='inner'></div>
								</Conditional>
							</div>
						</Conditional>
						<div className='details-section'>
							<span className='name'>{name}</span>
							<Conditional if={showHoHoExperimentV2}>
								<Conditional
									if={closestAvailableDate && !isAvailable}
								>
									<span
										className='next-on'
										onClick={() =>
											onNextAvailableClicked(
												closestAvailable?.closestAvailableStrDate,
											)
										}
									>
										{`${
											isFutureDate
												? `${strings.HOHO.NEXT_ON}:`
												: strings.PREV_AVAILABLE
										} ${closestAvailableDate}`}
									</span>
								</Conditional>
								<Conditional if={!inventory}>
									<span className='sold-out-label'>
										{strings.SOLD_OUT}
									</span>
								</Conditional>
								<Conditional if={listingPrice && inventory}>
									<PriceTagSection
										currencyCode={currencyCode}
										originalPrice={originalPrice}
										finalPrice={finalPrice}
										bestDiscount={bestDiscount}
										isUnavailable={!isAvailable}
										showFrom
										showVerticalVersion
									/>
								</Conditional>
							</Conditional>
							<Conditional if={!showHoHoExperimentV2}>
								<Conditional
									if={closestAvailableDate && !isAvailable}
								>
									<span className='next-on'>
										{`${
											isFutureDate
												? `${strings.HOHO.NEXT_ON}:`
												: strings.PREV_AVAILABLE
										} ${closestAvailableDate}`}
									</span>
								</Conditional>
								<Conditional if={description}>
									<span className='description'>
										{description}
									</span>
								</Conditional>
							</Conditional>
						</div>
						<Conditional if={showHoHoExperimentV2}>
							<Conditional if={variantInfo}>
								<div className='variant-card-description description'>
									<ReactMarkdownRenderer
										markdown={variantInfo}
									/>
								</div>
							</Conditional>
						</Conditional>
						<Conditional if={!showHoHoExperimentV2}>
							<PriceTagSection
								currencyCode={currencyCode}
								originalPrice={originalPrice}
								finalPrice={finalPrice}
								bestDiscount={bestDiscount}
								isUnavailable={!isAvailable}
								showFrom
								showVerticalVersion
							/>
						</Conditional>
					</VariantDetailsCard>
				);
			},
		);
	}, [selectedDate, selectedVariantId, sortedVariantList, variants]);

	const timeSlotCards = useMemo(() => {
		if (!timeSlots) return null;
		return timeSlots.map((slot: any, index: number) => {
			const {
				id,
				key,
				timeSlot,
				priceTag,
				hasSingleVariant,
				duration,
				inventoryType,
				inventory,
				tour,
				openCloseTime,
			} = slot;
			return (
				<TimeListItem
					tgid={id as string}
					key={key}
					timeSlot={timeSlot}
					isActive={selectedTime === timeSlot}
					priceTag={priceTag}
					singleTimeSlotMode={timeSlots?.length === 1}
					hasSingleVariant={hasSingleVariant}
					duration={duration}
					inventoryType={inventoryType}
					openCloseTime={openCloseTime}
					inventory={inventory}
					tour={tour}
					onDropDownItemSelect={() => {
						onTimeSelected({
							tgid: Number(id),
							startTime: timeSlot,
							ranking: index,
							triggeredBy: 'User',
						});
						closeTimeDrawer(timeSlot);
					}}
				/>
			);
		});
	}, [timeSlots, selectedTime]);

	const openTimeDrawer = () => {
		setTimeDrawerOpen(true);
	};

	const closeTimeDrawer = (selectedTime?: string) => {
		setTimeDrawerOpen(false);
		onTimeSelectorClose?.(selectedTime);
	};

	const getTimeSlotsSection = () => {
		if (timeSlots.length === 1) {
			if (sortedVariantList.length === 1) {
				return (
					<SingleTimeSlotAvailable
						startTime={timeSlots?.[0]?.inventory?.startTime}
						endTime={timeSlots?.[0]?.inventory?.endTime}
						selectedInventoryType={timeSlots?.[0]?.inventoryType}
						duration={timeSlots?.[0]?.duration}
						singleVariant
					/>
				);
			}
			if (sortedVariantList.length > 1 && selectedTourId) {
				return (
					<SingleTimeSlotAvailable
						startTime={timeSlots?.[0]?.inventory?.startTime}
						endTime={timeSlots?.[0]?.inventory?.endTime}
						selectedInventoryType={selectedInventoryType}
						duration={timeSlots?.[0]?.duration}
					/>
				);
			}
		} else if (
			timeSlots.length > 1 &&
			(selectedTourId || sortedVariantList.length === 1)
		) {
			return (
				<TimeSelectorWrapper
					onClick={openTimeDrawer}
					className={
						sortedVariantList.length === 1 ? 'single-variant' : ''
					}
					$showHoHoExperimentV2={showHoHoExperimentV2}
				>
					<LP className='time-header'>
						{strings.HOHO.SELECT_PREFFERED_TIME}
					</LP>
					<div className='selector'>
						{selectedTime
							? getHumanReadableTime(selectedTime)
							: strings.HOHO.SELECT_TIMESLOT}
						<ChevronDown />
					</div>
				</TimeSelectorWrapper>
			);
		}
	};

	useEffect(() => {
		setTimeDrawerOpen(Boolean(openTimeSelector));
	}, [openTimeSelector]);

	useEffect(() => {
		if (selectedVariantId || !showHoHoExperimentV2) return;
		onVariantSelected({
			variantId: sortedVariantList?.[0]?.variantId,
			tourId: sortedVariantList?.[0]?.tourId,
			isAvailable: true,
			index: 0,
			trackSelectEvent: true,
			triggeredBy: 'Automatic',
		});
	}, []);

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
	useLayoutEffect(() => {
		const variantDescriptions = document.querySelectorAll(
			'.variant-card-description',
		);

		const maxHeight = Math.max(
			...Array.from(variantDescriptions).map(
				description => description.getBoundingClientRect().height,
			),
		);

		Array.from(variantDescriptions).forEach(description => {
			(description as HTMLElement).style.height = `${maxHeight}px`;
		});
	}, []);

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
			<VariantSelectorWrapper
				id='mweb-variant-selector'
				$showHoHoExperimentV2={showHoHoExperimentV2}
			>
				<Conditional if={sortedVariantList.length > 1}>
					<LP className='header'>
						{strings.HOHO.SELECT_PREFFERED_TOUR}
					</LP>
				</Conditional>
				<Conditional
					if={
						sortedVariantList.length > 1 ||
						!sortedVariantList?.length
					}
				>
					<div className='variants'>{variantCards}</div>
				</Conditional>

				<div className='time-slot-section'>{getTimeSlotsSection()}</div>

				<Conditional if={timeDrawerOpen}>
					<SlideUpPopup
						heading={strings.SELECT_PREFERRED_TIME}
						popupHeight='85vh'
						onClose={closeTimeDrawer}
					>
						<TimeListItemWrapper>
							{timeSlotCards}
						</TimeListItemWrapper>
					</SlideUpPopup>
				</Conditional>

				<div className='shimmer'></div>
			</VariantSelectorWrapper>
		</>
	);
};

export default HopOnHopMobileVariantSelector;
