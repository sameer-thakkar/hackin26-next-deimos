import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import Conditional from 'Components/common/conditional';
import { useDvtPicker } from 'Components/common/DvtPicker';
import { DatePickerHeader } from 'Components/common/DvtPicker/DatePickerHeader';
import { SingleTimeSlotAvailable } from 'Components/common/DvtPicker/SingleTimeSlotAvailable';
import LP from 'Components/common/localizedTags/localizedParagraph';
import { PriceTagSection } from 'Components/common/priceTagSection';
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

import { strings } from 'Constants/strings';

const HopOnHopMobileVariantSelector = ({
	onMoreDatesClick,
	onTimeSelectorClose,
	openTimeSelector,
}: {
	onMoreDatesClick: () => void;
	onTimeSelectorClose: (selectedTime?: string) => void;
	openTimeSelector?: boolean;
}) => {
	const { query } = useRouter();
	const { id } = query;

	const [timeDrawerOpen, setTimeDrawerOpen] = useState(false);

	const { product } = useSelector(state => ({
		product: getProduct(state, id),
	}));
	const { variants = [] } = product ?? {};

	const {
		selectedVariantId,
		selectedDate,
		selectedTime,
		sortedTours,
		selectedTourId,
		timeSlots,
		onVariantSelected,
		onTimeSelected,
		selectedInventoryType,
		isLoadingInventory,
		resetTime,
		resetVariant,
	} = useDvtPicker();

	const variantCards = useMemo(() => {
		if (
			(isLoadingInventory && sortedTours.length > 1) ||
			!sortedTours?.length ||
			!selectedDate
		)
			return Array.from({ length: sortedTours.length || 3 }).map(
				(_, index) => (
					<SkeletonLoader
						width='152px'
						height='159px'
						borderRadius='12px'
						key={index}
						className='skeleton-card'
					/>
				),
			);

		return sortedTours.map(
			(
				{ tourId, variantId, isAvailable, closestAvailable }: any,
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
				} = listingPrice;
				const { closestAvailableDate, isFutureDate } =
					closestAvailable ?? {};

				return (
					<VariantDetailsCard
						key={id}
						$selected={id === selectedVariantId}
						$isUnavailable={!isAvailable}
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
						<div className='details-section'>
							<span className='name'>{name}</span>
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
						</div>
						<PriceTagSection
							currencyCode={currencyCode}
							originalPrice={originalPrice}
							finalPrice={finalPrice}
							bestDiscount={bestDiscount}
							isUnavailable={!isAvailable}
							showFrom={false}
							showVerticalVersion
						/>
					</VariantDetailsCard>
				);
			},
		);
	}, [selectedDate, selectedVariantId, sortedTours, variants]);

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
			if (sortedTours.length === 1) {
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
			if (sortedTours.length > 1 && selectedTourId) {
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
			(selectedTourId || sortedTours.length === 1)
		) {
			return (
				<TimeSelectorWrapper onClick={openTimeDrawer}>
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

	const onDateChange = (selectedDate: string) => {
		resetTime(Number(selectedTourId));
		if (sortedTours?.length > 1) {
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
				numberOfTours={sortedTours?.length}
				numberOfAvailableTours={
					sortedTours?.filter?.((tour: any) => tour.inventory).length
				}
			/>
			<VariantSelectorWrapper id='mweb-variant-selector'>
				<Conditional if={sortedTours.length > 1}>
					<LP className='header'>
						{strings.HOHO.SELECT_PREFFERED_TOUR}
					</LP>
				</Conditional>
				<Conditional
					if={sortedTours.length > 1 || !sortedTours?.length}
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
