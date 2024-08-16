import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Router, { useRouter } from 'next/router';
import dayjs from 'dayjs';

import Button from '@headout/aer/src/atoms/Button';

import Conditional from 'Components/common/conditional';
import {
	Body,
	BodyBottomPricingSection,
	DvtPickerWrapper,
	Header,
	HeaderDateItem,
	HeaderMonthItem,
	SingleTimeSlotContainer,
	VariantDetailsCard,
	VariantsSection,
} from 'Components/common/DvtPicker/styles';
import LP from 'Components/common/localizedTags/localizedParagraph';
import { PriceTagSection } from 'Components/common/priceTagSection';
import {
	getTimeInvMap,
	getTimeSlotsList,
} from 'Components/desktop/timeListDropdown';

import { CalendarIcon } from 'Assets/svg/bookingPage';
import { HourGlassSvg } from 'Assets/svg/mobile/bookingPage';
import { ClockMin, HourGlass } from 'Assets/svg/selectScreen';

import { trackEvent } from 'Utils/analytics';
import {
	getBookingFlowRoute,
	getBookingFlowUrl,
	getFilteredVariantList,
	getVariantOrdering,
} from 'Utils/bookingFlowUtils';
import {
	computeDaysTillExperience,
	generateNextXDays,
	getHumanReadableTime,
} from 'Utils/dateUtils';
import PlatformUtils from 'Utils/platformUtils';
import {
	getBooking,
	getCalendarInventories,
	getCurrentCityTimeZone,
	getPricing,
	getProduct,
	getSelectedDate,
	getSelectedTime,
	getSelectedVariantId,
} from 'Utils/stateUtils';

import {
	setBookingDate,
	setBookingSlot,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	SELECT_PAGE,
} from 'Constants/analytics';
import {
	BOOKING_FLOW_STAGE,
	INVENTORY_DURATION_TYPE,
	INVENTORY_START_TYPE,
	INVENTORY_TYPE,
} from 'Constants/constants';
import { VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import SkeletonLoader from '../skeletonLoader';

import { Dropdown } from './dvtPickerDropdown';

export const useDvtPicker = () => {
	const { query } = useRouter();
	const {
		id,
		variantId: variantIdFromQuery,
		tourId: tourIdFromQuery,
	} = query;
	const dispatch = useDispatch();
	const {
		selectedDate,
		selectedTime,
		selectedVariantId,
		pricing,
		inventoryData,
		product,
		booking,
	} = useSelector(state => {
		const selectedDate = getSelectedDate(state, id);
		const pricing = getPricing(state, id);
		const inventoryData = getCalendarInventories(state, id);
		const product = getProduct(state, id);
		const booking = getBooking(state, id);
		const selectedVariantId = getSelectedVariantId(state, id);
		const selectedTime = getSelectedTime(state, id);
		return {
			selectedDate,
			selectedTime,
			pricing,
			inventoryData,
			product,
			booking,
			selectedVariantId,
		};
	});

	const sortedTours = useMemo(() => {
		const variantList =
			getFilteredVariantList({
				pricing,
				selectedDate,
				inventoryData,
			}) ?? [];
		const sortedTourList = getVariantOrdering({
			pricing,
			variantList,
			selectedDate,
			sortByLanguage: false,
		});
		return sortedTourList;
	}, [pricing, selectedDate, inventoryData]);

	const isLoadingInventory = useMemo(() => {
		const { inventoryMap } = pricing ?? {};
		const inventoryByDate = inventoryMap?.[selectedDate];

		return !inventoryByDate;
	}, [pricing, selectedDate]);

	const selectedTourId = useMemo(() => {
		return sortedTours?.find?.(
			({ variantId }: any) => variantId === selectedVariantId,
		)?.tourId;
	}, [selectedVariantId, sortedTours]);

	const timeSlots = useMemo(() => {
		if (!(selectedVariantId && selectedDate && pricing)) return [];
		return (
			getTimeSlotsList({
				id,
				product,
				pricing,
				booking,
				timeInventoryMap: getTimeInvMap(
					product,
					pricing,
					selectedDate,
					selectedTourId,
				),
			}) ?? []
		);
	}, [
		selectedVariantId,
		selectedDate,
		pricing,
		id,
		product,
		booking,
		selectedTourId,
	]);

	const selectedInventoryType = useMemo(() => {
		const { tourMap } = pricing ?? {};
		return tourMap?.[selectedTourId]?.[0]?.inventoryType;
	}, [selectedTourId, pricing]);

	const onVariantSelected = ({
		event,
		variantId,
		tourId,
		isAvailable,
		index,
		trackSelectEvent = true,
		triggeredBy = 'User',
	}: {
		event?: React.MouseEvent<HTMLDivElement, MouseEvent>;
		variantId: number | null;
		tourId: number | null;
		isAvailable: boolean;
		index?: number;
		trackSelectEvent?: boolean;
		triggeredBy?: 'User' | 'Automatic';
	}) => {
		// prevent dropdown from closing when an unavailable variant is clicked
		if (!isAvailable) {
			event?.stopPropagation?.();
			return;
		}

		dispatch(
			setBookingTourId({
				id,
				tourId: Number(tourId),
				defaultSelection: false,
			}),
		);
		dispatch(
			setBookingVariantId({
				id,
				variantId: Number(variantId),
			}),
		);

		if (trackSelectEvent && variantId && variantId !== selectedVariantId) {
			const { variants } = product;
			const selectedVariant = variants.find(
				(variant: any) => variant.id === variantId,
			);
			const { name, listingPrice } = selectedVariant ?? {};
			const { bestDiscount } = listingPrice ?? {};

			trackEvent({
				eventName: ANALYTICS_EVENTS.EXPERIENCE_TOUR_SELECTED,
				[ANALYTICS_PROPERTIES.VARIANT_ID]: variantId,
				[ANALYTICS_PROPERTIES.TOUR_ID]: tourId,
				[ANALYTICS_PROPERTIES.RANKING]: index! + 1,
				[ANALYTICS_PROPERTIES.VARIANT_NAME]: name,
				[ANALYTICS_PROPERTIES.DISCOUNT]: bestDiscount,
				[ANALYTICS_PROPERTIES.TRIGGERED_BY]: triggeredBy,
			});
		}
	};

	const onTimeSelected = ({
		startTime,
		tgid,
		ranking = 0,
		triggeredBy = 'Automatic',
		fallbackToBookingTime = true,
		tourId,
	}: {
		startTime: string | null;
		tgid: number;
		ranking?: number;
		triggeredBy?: 'User' | 'Automatic';
		fallbackToBookingTime?: boolean;
		tourId?: number;
	}) => {
		dispatch(
			setBookingSlot({
				id: tgid,
				pricing,
				time: startTime,
				fallbackToBookingTime,
				tourId: tourId ?? Number(selectedTourId),
			}),
		);

		if (!startTime) return;

		trackEvent({
			eventName: ANALYTICS_EVENTS.EXPERIENCE_TIME_SELECTED,
			[ANALYTICS_PROPERTIES.EXPERIENCE_TIME]: startTime,
			[ANALYTICS_PROPERTIES.RANKING]: ranking + 1,
			[ANALYTICS_PROPERTIES.TRIGGERED_BY]: triggeredBy,
		});
	};

	const resetVariant = (selectedDate: string) => {
		const sortedTours =
			getFilteredVariantList({
				pricing,
				selectedDate,
				inventoryData,
			}) ?? [];

		const isMobile = !PlatformUtils.isDesktop();
		const resetOnChange =
			(sortedTours?.length ?? 0) > 2 || // Expereiences shown in a dropdown
			(isMobile && (sortedTours?.length ?? 0) > 1); // all multi variant experiences on mobile

		// reset selected variant when date changes
		onVariantSelected({
			variantId: !resetOnChange ? sortedTours?.[0]?.variantId : null,
			tourId: !resetOnChange ? sortedTours?.[0]?.tourId : null,
			isAvailable: true,
			index: 0,
			trackSelectEvent:
				!resetOnChange && sortedTours?.[0]?.variantId !== selectedDate,
			triggeredBy: 'Automatic',
		});
	};

	const resetTime = (tourId?: number) => {
		onTimeSelected({
			tgid: Number(id),
			startTime:
				timeSlots.length === 1
					? timeSlots?.[0]?.inventory?.startTime
					: null,
			fallbackToBookingTime: false,
			tourId,
		});
	};

	useEffect(() => {
		onTimeSelected({
			tgid: Number(id),
			startTime:
				timeSlots.length === 1
					? timeSlots?.[0]?.inventory?.startTime
					: null,
		});
	}, [selectedTourId]);

	useEffect(() => {
		const isMobile = !PlatformUtils.isDesktop();

		if (!isMobile || sortedTours?.length === 1) {
			resetVariant(selectedDate);
		}
	}, [sortedTours]);

	useEffect(() => {
		const { variants = [] } = product ?? {};

		if (
			variantIdFromQuery &&
			tourIdFromQuery &&
			variants.find(
				(variant: any) => variant.id === Number(variantIdFromQuery),
			)
		) {
			onVariantSelected({
				variantId: Number(variantIdFromQuery),
				tourId: Number(tourIdFromQuery),
				isAvailable: true,
				index: 0,
				trackSelectEvent: true,
				triggeredBy: 'Automatic',
			});
		}
	}, []);

	return {
		selectedVariantId,
		selectedDate,
		selectedTime,
		sortedTours,
		selectedTourId,
		timeSlots,
		selectedInventoryType,
		isLoadingInventory,
		onVariantSelected,
		onTimeSelected,
		resetVariant,
		resetTime,
	};
};

const DvtPicker = ({ onMoreDatesClick }: { onMoreDatesClick: () => void }) => {
	const { query } = useRouter();
	const { id, lang } = query;

	const { product } = useSelector(state => ({
		product: getProduct(state, id),
	}));
	const { variants = [] } = product ?? {};

	const [tourNotSelectedError, setTourNotSelectedError] = useState(false);
	const [timeNotSelectedError, setTimeNotSelectedError] = useState(false);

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
		resetVariant,
		resetTime,
	} = useDvtPicker();

	const variantCards = useMemo(() => {
		if (!sortedTours) return null;

		if (isLoadingInventory)
			return Array.from({
				length: sortedTours.length > 2 ? 1 : sortedTours.length,
			}).map((_, index) => (
				<SkeletonLoader
					width='100%'
					height='62px'
					borderRadius='6px'
					className='skeleton-card'
					key={index}
				/>
			));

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
				const hasScratchPrice = originalPrice > finalPrice;

				const { closestAvailableDate, isFutureDate } =
					closestAvailable ?? {};

				return (
					<VariantDetailsCard
						key={id}
						$selected={id === selectedVariantId}
						$hasScratchPrice={hasScratchPrice}
						$isUnavailable={!isAvailable}
						onClick={event =>
							onVariantSelected({
								event,
								variantId,
								tourId,
								isAvailable,
								index,
								trackSelectEvent: true,
							})
						}
					>
						<div className='details-section'>
							<span className='name'>{name}</span>
							<Conditional
								if={closestAvailableDate && !isAvailable}
							>
								<span className='next-on'>
									{' '}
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
						/>
					</VariantDetailsCard>
				);
			},
		);
	}, [selectedDate, selectedVariantId, sortedTours, variants]);

	const timeSlotCards = useMemo(() => {
		if (!timeSlots) return null;

		return timeSlots.map(
			(
				{
					key,
					inventory,
					tour,
					priceTag,
					openCloseTime,
					duration,
					inventoryType,
				}: any,
				index: number,
			) => {
				const { startTime } = inventory;
				const { id: tourId } = tour ?? {};
				const { currency, originalPrice, price, discountInPercent } =
					priceTag ?? {};
				const { code } = currency ?? {};
				const hasScratchPrice = originalPrice > price;
				const durationText = duration
					? strings.formatString(strings.VPVD_FIXED, duration)
					: null;

				return (
					<VariantDetailsCard
						key={key}
						$selected={startTime === selectedTime}
						$hasScratchPrice={hasScratchPrice}
						onClick={() =>
							onTimeSelected({
								tgid: Number(id),
								startTime,
								triggeredBy: 'User',
								ranking: index,
							})
						}
					>
						<div className='details-section'>
							<span className='name'>
								{getHumanReadableTime(startTime)}
							</span>
							<Conditional if={openCloseTime}>
								<span className='description'>
									{openCloseTime}
								</span>
							</Conditional>
							<Conditional
								if={
									durationText &&
									inventoryType?.endsWith(
										INVENTORY_DURATION_TYPE.FIXED_DURATION,
									)
								}
							>
								<span className='description'>
									{durationText}
								</span>
							</Conditional>
						</div>
						<PriceTagSection
							currencyCode={code}
							originalPrice={originalPrice}
							finalPrice={price}
							bestDiscount={discountInPercent.toFixed(0)}
						/>
					</VariantDetailsCard>
				);
			},
		);
	}, [timeSlots, selectedTime, onTimeSelected, isLoadingInventory]);

	const { listingPrice } =
		variants?.find((variant: any) => variant.id === selectedVariantId) ??
		variants?.find(
			(variant: any) => variant.id === sortedTours?.[0]?.variantId,
		) ??
		{};

	const { currencyCode, originalPrice, finalPrice, bestDiscount } =
		listingPrice ?? {};

	const getVariantSection = () => {
		if (isLoadingInventory) return variantCards;

		if (variants.length <= 2 && variants.length > 1) return variantCards;

		if (variants.length > 2)
			return (
				<Dropdown
					placeholder={
						selectedVariantId
							? variants.find(
									(variant: any) =>
										variant.id === selectedVariantId,
							  )?.name
							: strings.HOHO.SELECT_A_TOUR
					}
					isError={tourNotSelectedError}
					removeError={() => setTourNotSelectedError(false)}
					errorText={strings.HOHO.SELECT_TOUR_TO_CONTINUE}
					closeDropdownKey={selectedDate}
					onOpen={() => {
						trackEvent({
							eventName: 'Variants Viewed',
						});
					}}
				>
					{variantCards}
				</Dropdown>
			);

		return null;
	};

	const getTimeSelectionSection = () => {
		if (timeSlots.length === 1) {
			return (
				<SingleTimeSlotAvailable
					startTime={timeSlots?.[0]?.inventory?.startTime}
					endTime={timeSlots?.[0]?.inventory?.endTime}
					selectedInventoryType={selectedInventoryType}
					duration={timeSlots?.[0]?.duration}
					singleVariant={variants.length === 1}
				/>
			);
		} else if (timeSlots.length > 1) {
			return (
				<>
					<p
						className={`select-tour-header ${
							sortedTours.length > 1 ? 'space-top' : ''
						}`}
					>
						{strings.HOHO.SELECT_PREFFERED_TIME}
					</p>
					<Dropdown
						placeholder={
							selectedTime
								? getHumanReadableTime(selectedTime)
								: strings.HOHO.SELECT_TIMESLOT
						}
						isError={timeNotSelectedError}
						removeError={() => setTimeNotSelectedError(false)}
						errorText={strings.HOHO.SELECT_TIMESLOT_TO_CONTINUE}
						closeDropdownKey={selectedDate}
						onOpen={() => {
							trackEvent({
								eventName:
									ANALYTICS_EVENTS.TIMESLOT_DROPDOWN_OPENED,
								[ANALYTICS_PROPERTIES.TOUR_ID]: selectedTourId,
								[ANALYTICS_PROPERTIES.TIMESLOTS_AVAILABLE]:
									timeSlots?.length,
							});
						}}
					>
						{timeSlotCards}
					</Dropdown>
				</>
			);
		}
	};

	const nextRoute = getBookingFlowRoute({
		lang,
		stage: BOOKING_FLOW_STAGE.CHECKOUT,
		date: selectedDate,
		time: selectedTime,
		tourId: selectedTourId,
		variantId: selectedVariantId,
		hohoExperimentVariant: VARIANTS.TREATMENT,
		showCustomCheckoutCTA: query.showCustomCheckoutCTA,
	});
	const nextUrl = getBookingFlowUrl({
		id,
		lang,
		stage: BOOKING_FLOW_STAGE.CHECKOUT,
		date: selectedDate,
		time: selectedTime,
		tourId: selectedTourId,
		variantId: selectedVariantId,
		hohoExperimentVariant: VARIANTS.TREATMENT,
		showCustomCheckoutCTA: query.showCustomCheckoutCTA,
	});

	const onProceedToCheckout = () => {
		trackEvent({
			eventName: SELECT_PAGE.SELECT_PAGE_CTA_CLICKED,
			Label: 'Next',
		});

		if (!selectedVariantId) setTourNotSelectedError(true);
		if (!selectedTime) setTimeNotSelectedError(true);

		if (!(selectedVariantId && selectedDate && selectedTime)) {
			return;
		}
		Router.push(nextRoute, nextUrl);
	};

	const onDateChange = (selectedDate: string) => {
		resetTime(Number(selectedTourId));
		if (sortedTours?.length > 1) {
			resetVariant(selectedDate);
		}
	};

	return (
		<DvtPickerWrapper>
			<DatePickerHeader
				onDateChange={onDateChange}
				onMoreDatesClick={onMoreDatesClick}
				numberOfTimeSlotsAvailable={timeSlots?.length}
				numberOfTours={sortedTours?.length}
				numberOfAvailableTours={
					sortedTours?.filter?.((tour: any) => tour.inventory).length
				}
			/>
			<Body>
				<Conditional if={variants.length > 1}>
					<LP className='select-tour-header'>
						{strings.HOHO.SELECT_PREFFERED_TOUR}
					</LP>
				</Conditional>
				<VariantsSection>{getVariantSection()}</VariantsSection>

				{getTimeSelectionSection()}

				<Conditional
					if={
						(variants.length === 1 || variants.length > 2) &&
						listingPrice
					}
				>
					<BodyBottomPricingSection>
						<PriceTagSection
							currencyCode={currencyCode}
							originalPrice={originalPrice}
							bestDiscount={bestDiscount}
							finalPrice={finalPrice}
							showFrom={!selectedVariantId}
							showVerticalVersion
						/>
					</BodyBottomPricingSection>
				</Conditional>
				<Button
					className='proceed-to-checkout'
					color='purps'
					variant='primary'
					size='small'
					text={strings.NEXT}
					onClick={onProceedToCheckout}
				/>
			</Body>
		</DvtPickerWrapper>
	);
};

export const DatePickerHeader = ({
	onMoreDatesClick,
	onDateChange,
	numberOfTimeSlotsAvailable,
	numberOfAvailableTours,
	numberOfTours,
}: {
	onMoreDatesClick: () => void;
	onDateChange: (selectedDate: string) => void;
	numberOfTimeSlotsAvailable?: number;
	numberOfAvailableTours?: number;
	numberOfTours?: number;
}) => {
	const { query } = useRouter();
	const { id } = query;
	const dispatch = useDispatch();

	const inventoryData = useSelector(state =>
		getCalendarInventories(state, id),
	);
	const selectedDate = useSelector(state => getSelectedDate(state, id));
	const timezone = useSelector(state => getCurrentCityTimeZone(state));

	const firstAvailableDate = selectedDate
		? selectedDate
		: inventoryData?.sortedInventoryDates?.[0];

	const [dates, setDates] = useState(
		generateNextXDays({
			startDate: firstAvailableDate,
			numberOfDays: 5,
		}),
	);

	const onDateClicked = (date: string, index: number) => {
		if (date === selectedDate) return;

		dispatch(setBookingDate({ id, date }));
		onDateChange?.(date);
		trackEvent({
			eventName: ANALYTICS_EVENTS.EXPERIENCE_DATE_SELECTED,
			[ANALYTICS_PROPERTIES.LEAD_TIME_DAYS]: computeDaysTillExperience(
				date,
				timezone,
			),
			[ANALYTICS_PROPERTIES.TRIGGERED_BY]: 'User',
			[ANALYTICS_PROPERTIES.RANKING]: index + 1,
			[ANALYTICS_PROPERTIES.PLACEMENT]: 'Dates Widget',
			[ANALYTICS_PROPERTIES.TIMESLOTS_AVAILABLE]:
				numberOfTimeSlotsAvailable,
			[ANALYTICS_PROPERTIES.AVAILABLE_TOURS]: numberOfAvailableTours,
			[ANALYTICS_PROPERTIES.NUMBER_OF_TOURS]: numberOfTours,
		});
	};

	useEffect(() => {
		const underlineElement = document.getElementById('selected-underline');
		let selectedDateElement = document.getElementById('selected-date');
		const isNewDateOutOfRange = !dates.some(
			({ date: existingDate }) => existingDate === selectedDate,
		);
		if (isNewDateOutOfRange) {
			setDates(
				generateNextXDays({
					startDate: selectedDate,
					numberOfDays: 5,
				}),
			);
		}

		setTimeout(() => {
			if (underlineElement) {
				if (isNewDateOutOfRange) {
					selectedDateElement = document.getElementsByClassName(
						'date-header-item',
					)?.[0] as HTMLElement;
				}
				if (selectedDateElement)
					underlineElement.style.left = `${selectedDateElement.offsetLeft}px`;
			}
		}, 0);
	}, [selectedDate]);

	useEffect(() => {
		dispatch(setBookingDate({ id, date: firstAvailableDate }));
	}, []);

	const headerElements: JSX.Element[] = useMemo(() => {
		const items: JSX.Element[] = [];

		items.push(
			<HeaderMonthItem>
				<span className='month-name'>
					{dayjs(dates?.[0]?.date).format('MMM').toLocaleUpperCase()}
				</span>
			</HeaderMonthItem>,
		);

		if (dates.length) {
			dates.forEach(({ weekday, date }, index) => {
				const dateOfMonth = dayjs(date).format('D');
				const isAvailable = !!inventoryData?.inventoryMap[date];
				const isSelected = date === selectedDate;

				if (dateOfMonth === '1' && index !== 0) {
					items.push(
						<HeaderMonthItem key='month-name' $isBetween>
							<span className='month-name'>
								{dayjs(date).format('MMM').toLocaleUpperCase()}
							</span>
						</HeaderMonthItem>,
					);
				}
				items.push(
					<HeaderDateItem
						$unavailable={!isAvailable}
						$selected={isSelected}
						onClick={
							isAvailable
								? () => onDateClicked(date, index)
								: undefined
						}
						id={isSelected ? 'selected-date' : undefined}
						className='date-header-item'
						key={date}
					>
						<div className='item'>
							<span className='day'>{weekday}</span>
							<span className='date'>{dateOfMonth}</span>
						</div>
					</HeaderDateItem>,
				);
			});
		}

		if (!dates.length) {
			Array.from({ length: 5 }).forEach((_, index) =>
				items.push(
					<SkeletonLoader
						width='48px'
						height='64px'
						borderRadius='0'
						key={index}
						className='item'
					/>,
				),
			);
		}
		return items;
	}, [firstAvailableDate, selectedDate, dates]);

	return (
		<Header>
			{headerElements}
			<div className='more-dates' onClick={onMoreDatesClick}>
				<CalendarIcon />
				More dates
			</div>
			<span id='selected-underline'></span>
		</Header>
	);
};

export const SingleTimeSlotAvailable = ({
	startTime,
	endTime,
	selectedInventoryType,
	duration,
	singleVariant,
}: {
	startTime: string;
	endTime: string;
	selectedInventoryType: string;
	duration?: string;
	singleVariant?: boolean;
}) => {
	const getOperatingHoursString = ({
		startTime,
		endTime,
	}: {
		startTime: string;
		endTime: string;
	}) => {
		return strings.formatString(
			'{0} - {1}',
			getHumanReadableTime(startTime),
			getHumanReadableTime(endTime),
		);
	};
	const durationText = duration
		? strings.formatString(strings.VPVD_FIXED, duration)
		: null;
	return selectedInventoryType &&
		selectedInventoryType.startsWith(
			INVENTORY_START_TYPE.FLEXIBLE_START,
		) ? (
		<SingleTimeSlotContainer
			className={singleVariant ? 'single-variant' : ''}
		>
			<LP className='only-available'>
				{strings.HOHO.HOP_ON_OFF_ANYTIME}
			</LP>
			<p className='time-slot'>
				{getOperatingHoursString({ startTime, endTime })}
			</p>
		</SingleTimeSlotContainer>
	) : (
		<SingleTimeSlotContainer
			className={singleVariant ? 'single-variant' : ''}
		>
			<LP className='only-available'>{strings.AVAILABLE_ONLY_ON_TIME}</LP>
			<p className='time-slot'>{getHumanReadableTime(startTime)}</p>

			<Conditional
				if={
					durationText &&
					selectedInventoryType?.endsWith(
						INVENTORY_DURATION_TYPE.FIXED_DURATION,
					)
				}
			>
				<div className='hours'>
					<HourGlass className='min-clock' />

					<LP>{durationText}</LP>
				</div>
			</Conditional>
		</SingleTimeSlotContainer>
	);
};

export default DvtPicker;
