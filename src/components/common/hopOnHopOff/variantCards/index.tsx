import {
	useCallback,
	useEffect,
	useLayoutEffect,
	useMemo,
	useState,
} from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { strings } from '@headout/aqua';
import { Box, Text } from '@headout/eevee';
import { COLORS } from '@headout/fresh-aer';
import { css } from '@headout/pixie/css';

import TimeListWrapper from 'Containers/desktop/TimeList/timeList';

import Conditional from 'Components/common/conditional';
import { useDvtPicker } from 'Components/common/DvtPicker';
import { SingleTimeSlotAvailable } from 'Components/common/DvtPicker/SingleTimeSlotAvailable';
import { HorizontalVariantList } from 'Components/common/horizontalVariantList';
import LP from 'Components/common/localizedTags/localizedParagraph';
import { PriceTagSection } from 'Components/common/priceTagSection';
import { ReactMarkdownRenderer } from 'Components/common/reactMarkdownRenderer';
import RenderOneOf from 'Components/common/renderOneOf';
import ScrollableCardList from 'Components/common/scrollableCardList';
import SkeletonLoader from 'Components/common/skeletonLoader';
import TimeListItem from 'Components/common/timeListItem';
import { useGetPriceAndDiscount } from 'Components/desktop/bookingItineraryCard/hooks/useGetPriceAndDiscount';
import SlideUpPopup from 'Components/mobile/slideUpPopup';

import { ChevronBordered } from 'Assets/commonSvgs';
import { CalendarIcon } from 'Assets/svg/bookingPage';
import { ChevronDown } from 'Assets/svg/tourListPage';

import useDidUpdateEffect from 'Hooks/useDidUpdateEffect';
import { trackEvent } from 'Utils/analytics';
import { cleanupVariantInfo } from 'Utils/bookingFlowUtils';
import { getHumanReadableTime } from 'Utils/dateUtils';
import PlatformUtils from 'Utils/platformUtils';
import {
	getPriceFetchingStatus,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';
import { getVariantList } from 'Utils/tourUtils';

import { setBookingDate } from 'Actions/booking';

import {
	TimeListItemWrapper,
	TimeSelectorWrapper,
	VariantDetailsCard,
	VariantSelectorWrapper,
} from './style';

interface VariantCardsProps {
	id: string;
	showHoHoExperimentV2: boolean;
	onTimeSelectorClose: (selectedTime?: string) => void;
	openTimeSelector?: boolean;
	showHopOnHopOffRevampExperiment: boolean;
	showErrorWhenNoVariantSelected?: boolean;
	onVariantSelect?: () => void;
	highlightTimeSelection: boolean;
	toggleHighlightTimeSelection: (value: boolean) => void;
	highlightText?: boolean;
	showSelectPageDwebExperiment?: boolean;
}

export const VariantCards = ({
	id,
	showHoHoExperimentV2,
	onTimeSelectorClose,
	openTimeSelector,
	showHopOnHopOffRevampExperiment,
	showErrorWhenNoVariantSelected,
	onVariantSelect,
	highlightTimeSelection,
	toggleHighlightTimeSelection,
	highlightText,
	showSelectPageDwebExperiment,
}: VariantCardsProps) => {
	const {
		query: { id: productID },
	} = useRouter();

	const { product } = useSelector(state => ({
		product: getProduct(state, productID),
	}));
	const { variants = [] } = product ?? {};

	const dispatch = useDispatch();

	const [timeDrawerOpen, setTimeDrawerOpen] = useState(false);
	const [isTimeDropdownOpen, setIsTimeDropdownOpen] = useState(false);
	const [iconColor, setIconColor] = useState<string>(COLORS.TEXT.BEACH);
	const [autoScrollTimeEl, toggleAutoScrollTimeEl] = useState(false);

	const {
		sortedVariantList,
		selectedDate,
		isLoadingInventory,
		onVariantSelected,
		selectedVariantId,
		timeSlots,
		onTimeSelected,
		selectedInventoryType,
		selectedTourId,
		selectedTime,
	} = useDvtPicker();
	const isPriceFetchInProgress = useSelector(state =>
		getPriceFetchingStatus(state, productID),
	);
	const pricing = useSelector(state => getPricing(state, productID));
	const getPriceAndDiscount = useGetPriceAndDiscount();

	let isMultiVariantSingleAvailability = false;
	if (selectedDate && selectedTime && !isPriceFetchInProgress) {
		const variantList = getVariantList(pricing, selectedDate, selectedTime);
		isMultiVariantSingleAvailability =
			variantList?.length === 1 && variantList[0].isAvailable;
	}

	const [scrollToPos, setScrollPos] = useState(null);

	const onNextAvailableClicked = useCallback(
		(date: string) => {
			dispatch(
				setBookingDate(
					{
						id: String(productID),
						date: date,
						defaultSelection: false,
					},
					true,
				),
			);
		},
		[dispatch, productID],
	);

	const openTimeDrawer = () => {
		setTimeDrawerOpen(true);
	};

	const closeTimeDrawer = (selectedTime?: string) => {
		setTimeDrawerOpen(false);
		onTimeSelectorClose?.(selectedTime);
	};

	useEffect(() => {
		toggleHighlightTimeSelection(false);
	}, [selectedTime]);

	useEffect(() => {
		setTimeDrawerOpen(Boolean(openTimeSelector));
	}, [openTimeSelector]);

	useEffect(() => {
		toggleAutoScrollTimeEl(false);
		setIsTimeDropdownOpen(true);
	}, [selectedDate]);

	useDidUpdateEffect(() => {
		if (selectedTime) {
			toggleHighlightTimeSelection(false);
			setIsTimeDropdownOpen(false);
			if (!PlatformUtils.isDesktop() && timeDrawerOpen) {
				closeTimeDrawer(selectedTime);
			}
		}
	}, [selectedTime, timeDrawerOpen]);

	useEffect(() => {
		if (
			(showHopOnHopOffRevampExperiment && selectedVariantId) ||
			showSelectPageDwebExperiment
		) {
			return;
		}

		if (showHopOnHopOffRevampExperiment && !selectedVariantId) {
			return onVariantSelected({
				variantId: sortedVariantList?.[0]?.variantId,
				tourId: sortedVariantList?.[0]?.tourId,
				isAvailable: true,
				index: 0,
				trackSelectEvent: true,
				triggeredBy: 'Automatic',
			});
		}

		if (selectedVariantId || !showHoHoExperimentV2) return;

		onVariantSelected({
			variantId: sortedVariantList?.[0]?.variantId,
			tourId: sortedVariantList?.[0]?.tourId,
			isAvailable: true,
			index: 0,
			trackSelectEvent: true,
			triggeredBy: 'Automatic',
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);
	const isLoading =
		(isLoadingInventory && sortedVariantList.length > 1) ||
		!sortedVariantList?.length ||
		!selectedDate;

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
	}, [isLoading]);

	const variantCards = useMemo(() => {
		if (isLoading)
			return Array.from({
				length: sortedVariantList.length || 3,
			}).map((_, index) => (
				<SkeletonLoader
					width='223px'
					height='248px'
					borderRadius='12px'
					key={index}
					className='skeleton-card'
				/>
			));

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

				const {
					variantInfo,
					id,
					name,
					listingPrice: productListingPrice,
				} = variant;
				const finalVariantInfo = cleanupVariantInfo(variantInfo);

				const description =
					variantInfo?.split?.('\n')?.[0]?.slice(2)?.trim?.() ?? '';

				const { closestAvailableDate, isFutureDate } =
					closestAvailable ?? {};

				const {
					currencyCode,
					originalPrice,
					finalPrice,
					bestDiscount,
					listingPrice,
				} = getPriceAndDiscount({
					selectedVariantInventory: inventory,
					productListingPrice,
				});

				return (
					<VariantDetailsCard
						$showHoHoExperimentV2={showHoHoExperimentV2}
						$showHopOnHopOffRevampExperiment={
							showHopOnHopOffRevampExperiment
						}
						key={id}
						$selected={id === selectedVariantId}
						$isUnavailable={!isAvailable}
						onClick={event => {
							onVariantSelect?.();
							onVariantSelected({
								event,
								variantId,
								tourId,
								isAvailable,
								index,
								trackSelectEvent: true,
								triggeredBy: 'User',
							});
						}}
					>
						<div className='details-section'>
							<div
								className={css({
									display: 'flex',
									gap: 'space.4',
									alignItems: 'flex-start',
									justifyContent: 'space-between',
								})}
							>
								<span className='name'>{name}</span>
								<Conditional
									if={
										showHoHoExperimentV2 ||
										showHopOnHopOffRevampExperiment
									}
								>
									<div
										className={`radio ${
											id === selectedVariantId
												? 'selected'
												: ''
										}`}
									>
										<Conditional if={isAvailable}>
											<div className='inner'></div>
										</Conditional>
									</div>
								</Conditional>
							</div>
							<Conditional
								if={
									showHoHoExperimentV2 ||
									showHopOnHopOffRevampExperiment
								}
							>
								<Conditional
									if={
										closestAvailableDate &&
										!isAvailable &&
										!showHopOnHopOffRevampExperiment
									}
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
										bestDiscount={bestDiscount}
										finalPrice={finalPrice}
										isUnavailable={!isAvailable}
										showFrom
										showVerticalVersion
									/>
								</Conditional>
								<Conditional
									if={
										closestAvailableDate &&
										!isAvailable &&
										showHopOnHopOffRevampExperiment
									}
								>
									<span
										className={` next-on ${css({
											display: 'flex',
											alignItems: 'center',
											gap: 'space.4',
											paddingTop: 'space.8',
											marginTop: '0 !important',
											transition: 'color 0.15s',
											color: 'semantic.text.oceanblue !important',
											'&:hover': {
												cursor: 'pointer',
												color: 'semantic.surface.dark.oceanblue.1 !important',
											},
										})}`}
										onFocus={() => {
											setIconColor('#004452');
										}}
										onMouseOver={() =>
											setIconColor('#004452')
										}
										onMouseOut={() => {
											setIconColor(COLORS.TEXT.BEACH);
										}}
										onBlur={() => {
											setIconColor(COLORS.TEXT.BEACH);
										}}
										onClick={() =>
											onNextAvailableClicked(
												closestAvailable?.closestAvailableStrDate,
											)
										}
									>
										<CalendarIcon
											width='12'
											height='14'
											color={iconColor}
										/>

										{`${
											isFutureDate
												? `${strings.HOHO.NEXT_ON}:`
												: strings.PREV_AVAILABLE
										} ${closestAvailableDate}`}
									</span>
								</Conditional>
							</Conditional>
							<Conditional
								if={
									!showHoHoExperimentV2 &&
									!showHopOnHopOffRevampExperiment
								}
							>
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
						<Conditional
							if={
								showHoHoExperimentV2 ||
								showHopOnHopOffRevampExperiment
							}
						>
							<Conditional if={finalVariantInfo}>
								<div className='variant-card-description description'>
									<ReactMarkdownRenderer
										markdown={finalVariantInfo}
										enableExternalLinksPopup
									/>
								</div>
							</Conditional>
						</Conditional>
						<Conditional
							if={
								!showHoHoExperimentV2 &&
								!showHopOnHopOffRevampExperiment
							}
						>
							<PriceTagSection
								currencyCode={currencyCode}
								originalPrice={originalPrice}
								finalPrice={finalPrice}
								isUnavailable={!isAvailable}
								bestDiscount={bestDiscount}
								showFrom
								showVerticalVersion
							/>
						</Conditional>
					</VariantDetailsCard>
				);
			},
		);
	}, [
		isLoadingInventory,
		isLoading,
		onNextAvailableClicked,
		onVariantSelected,
		selectedDate,
		selectedVariantId,
		showHoHoExperimentV2,
		showHopOnHopOffRevampExperiment,
		sortedVariantList,
		variants,
	]);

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
					}}
				/>
			);
		});
	}, [timeSlots, selectedTime, onTimeSelected]);

	const renderTimeSelector = () => {
		if (PlatformUtils.isDesktop()) {
			return (
				<Box
					className={css({
						'& button:focus-visible': {
							outline: 'none !important',
						},
						marginTop: '7px',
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
		} else {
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
						isSelectPageExperimentalFlow={
							showSelectPageDwebExperiment
						}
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
						isSelectPageExperimentalFlow={
							showSelectPageDwebExperiment
						}
					/>
				);
			}
		} else if (
			timeSlots.length > 1 &&
			(selectedTourId || sortedVariantList.length === 1)
		) {
			return renderTimeSelector();
		}
	};

	const getVariantCards = () => {
		if (showHopOnHopOffRevampExperiment) {
			return (
				<ScrollableCardList
					columnGap='1.125rem'
					elementsToShow={3}
					flatArrows
					icon={<ChevronBordered />}
					containerWidth='50rem'
					onScroll={({ direction }: { direction: -1 | 1 }) => {
						trackEvent({
							eventName: 'Tour Scroll Button Clicked',
							direction: direction === -1 ? 'Previous' : 'Next',
						});
					}}
					scrollToPos={scrollToPos}
					setScrollPos={setScrollPos}
					isSelectPageExperimentalFlow={showSelectPageDwebExperiment}
				>
					{variantCards}
				</ScrollableCardList>
			);
		}
		return variantCards;
	};

	return (
		<VariantSelectorWrapper
			id={id}
			$showHoHoExperimentV2={showHoHoExperimentV2}
			$showHopOnHopOffRevampExperiment={showHopOnHopOffRevampExperiment}
			$showSelectPageDwebExp={showSelectPageDwebExperiment}
		>
			<Conditional if={sortedVariantList.length > 1}>
				<LP className={headingStyles(showHoHoExperimentV2)}>
					{strings.VP_TITLE_SELECT_PREFERENCE}
				</LP>
			</Conditional>
			<Conditional if={showErrorWhenNoVariantSelected && !selectedTourId}>
				<Text className='error-text'>
					{strings.SELECT_PREFERENCE_TO_CONTINUE}
				</Text>
			</Conditional>
			<Conditional
				if={sortedVariantList.length > 1 || !sortedVariantList?.length}
			>
				<div className='variants'>
					<RenderOneOf
						positionalConditions={[
							!showSelectPageDwebExperiment,
							!!showSelectPageDwebExperiment,
						]}
					>
						{getVariantCards()}
						<HorizontalVariantList />
					</RenderOneOf>
				</div>
			</Conditional>
			<div className='time-slot-section'>{getTimeSlotsSection()}</div>
			<Conditional if={timeDrawerOpen}>
				<SlideUpPopup
					heading={strings.SELECT_PREFERRED_TIME}
					popupHeight='85vh'
					onClose={closeTimeDrawer}
				>
					<TimeListItemWrapper>{timeSlotCards}</TimeListItemWrapper>
				</SlideUpPopup>
			</Conditional>
			<div className='shimmer'></div>
		</VariantSelectorWrapper>
	);
};

const headingStyles = (showHohoExperimentV2: boolean) =>
	css({
		textStyle: showHohoExperimentV2
			? 'Semantics/Heading/Small'
			: 'Semantics/Heading/Medium',
		margin: '0 0 1rem 1rem',
	});
