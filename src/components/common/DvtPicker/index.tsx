import { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Router, { useRouter } from 'next/router';

import Button from '@headout/aer/src/atoms/Button';

import Conditional from 'Components/common/conditional';
import {
	Body,
	BodyBottomPricingSection,
	DvtPickerWrapper,
	VariantDetailsCard,
	VariantsSection,
} from 'Components/common/DvtPicker/styles';
import LP from 'Components/common/localizedTags/localizedParagraph';
import { PriceTagSection } from 'Components/common/priceTagSection';
import {
	getTimeInvMap,
	getTimeSlotsList,
} from 'Components/desktop/timeListDropdown';

import { useVariantOrdering } from 'Hooks/useVariantOrdering';
import { trackEvent } from 'Utils/analytics';
import { getBookingFlowRoute, getBookingFlowUrl } from 'Utils/bookingFlowUtils';
import { getHumanReadableTime } from 'Utils/dateUtils';
import PlatformUtils from 'Utils/platformUtils';
import {
	getBooking,
	getCalendarInventories,
	getPricing,
	getProduct,
	getSelectedDate,
	getSelectedTime,
	getSelectedVariantId,
	getSelectPageExperimentFlow,
} from 'Utils/stateUtils';

import {
	setBookingSlot,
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
	BOOKING_FLOW_TYPE,
	INVENTORY_DURATION_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import SkeletonLoader from '../skeletonLoader';

import { DatePickerHeader } from './DatePickerHeader';
import { Dropdown } from './dvtPickerDropdown';
import { SingleTimeSlotAvailable } from './SingleTimeSlotAvailable';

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
		product,
		booking,
		isSelectPageExperimentalFlow,
	} = useSelector(state => {
		const selectedDate = getSelectedDate(state, String(id));
		const pricing = getPricing(state, id);
		const inventoryData = getCalendarInventories(state, id);
		const product = getProduct(state, id);
		const booking = getBooking(state, id);
		const isSelectPageExperimentalFlow = getSelectPageExperimentFlow(
			state,
			id,
		);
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
			isSelectPageExperimentalFlow,
		};
	});

	const { sortedVariantList } = useVariantOrdering({ tgid: id as string });
	const isInitialMount = useRef(true);

	const isLoadingInventory = useMemo(() => {
		const { inventoryMap } = pricing ?? {};
		const inventoryByDate = inventoryMap?.[selectedDate];

		return !inventoryByDate;
	}, [pricing, selectedDate]);

	const selectedTourId = useMemo(() => {
		return sortedVariantList?.find?.(
			({ variantId }: any) => variantId === selectedVariantId,
		)?.tourId;
	}, [selectedVariantId, sortedVariantList]);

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

			const getEntryTimeType = () => {
				const isSingleTime = timeSlots.length === 1;
				if (selectedInventoryType?.startsWith?.('FLEXIBLE_START')) {
					return 'Flexible Time';
				}
				if (isSingleTime) {
					return 'Single Time';
				}
				return 'Fixed Time';
			};

			if (triggeredBy === 'User') {
				trackEvent({
					eventName: 'Variant Card Clicked',
					[ANALYTICS_PROPERTIES.TID]: tourId,
					[ANALYTICS_PROPERTIES.VID]: variantId,
					[ANALYTICS_PROPERTIES.DISCOUNT]: bestDiscount > 0,
					[ANALYTICS_PROPERTIES.RANKING]: index! + 1,
					'Tour Entry Time': getEntryTimeType(),
				});
			}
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
		if (!booking?.isSelectPageExperimentalFlow?.mweb) {
			dispatch(
				setBookingSlot({
					id: tgid,
					pricing,
					time: startTime,
					fallbackToBookingTime,
					tourId:
						tourId ?? selectedTourId
							? Number(selectedTourId)
							: null,
				}),
			);
		}

		if (!startTime || booking?.isSelectPageExperimentalFlow?.desktop)
			return;

		trackEvent({
			eventName: ANALYTICS_EVENTS.EXPERIENCE_TIME_SELECTED,
			[ANALYTICS_PROPERTIES.EXPERIENCE_TIME]: startTime,
			[ANALYTICS_PROPERTIES.RANKING]: ranking + 1,
			[ANALYTICS_PROPERTIES.TRIGGERED_BY]: triggeredBy,
		});
	};

	const resetVariant = (selectedDate: string) => {
		const isMobile = !PlatformUtils.isDesktop();
		const resetOnChange =
			(sortedVariantList?.length ?? 0) > 2 || // Expereiences shown in a dropdown
			(isMobile && (sortedVariantList?.length ?? 0) > 1); // all multi variant experiences on mobile

		// reset selected variant when date changes
		onVariantSelected({
			variantId: !resetOnChange
				? sortedVariantList?.[0]?.variantId
				: null,
			tourId: !resetOnChange ? sortedVariantList?.[0]?.tourId : null,
			isAvailable: true,
			index: 0,
			trackSelectEvent:
				!resetOnChange &&
				sortedVariantList?.[0]?.variantId !== selectedDate,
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
		if (isInitialMount.current) {
			isInitialMount.current = false;
			return;
		}

		onTimeSelected({
			tgid: Number(id),
			startTime:
				timeSlots.length === 1
					? timeSlots?.[0]?.inventory?.startTime
					: null,
		});
	}, [selectedTourId, selectedDate]);

	useEffect(() => {
		if (isInitialMount.current && isSelectPageExperimentalFlow?.desktop) {
			isInitialMount.current = false;
			return;
		}

		onTimeSelected({
			tgid: Number(id),
			startTime: selectedTime,
		});
	}, [selectedTime]);

	useEffect(() => {
		const isMobile = !PlatformUtils.isDesktop();

		const isHopOnHopOff =
			product?.flowType === BOOKING_FLOW_TYPE.HOP_ON_HOP_OFF;

		if (
			!isMobile &&
			(isHopOnHopOff || isSelectPageExperimentalFlow?.desktop)
		) {
			return;
		}

		if (!isMobile || sortedVariantList?.length === 1) {
			resetVariant(selectedDate);
		}
	}, [sortedVariantList]);

	useEffect(() => {
		const { variants = [] } = product ?? {};

		if (
			variantIdFromQuery &&
			tourIdFromQuery &&
			variants.find(
				(variant: any) => variant.id === Number(variantIdFromQuery),
			) &&
			!(
				isSelectPageExperimentalFlow?.desktop ||
				isSelectPageExperimentalFlow?.mweb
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

	useEffect(() => {
		if (
			isSelectPageExperimentalFlow?.desktop &&
			timeSlots?.length === 1 &&
			!selectedTime
		) {
			onTimeSelected({
				tgid: Number(id),
				startTime:
					timeSlots.length === 1
						? timeSlots?.[0]?.inventory?.startTime
						: null,
			});
		}
	}, [timeSlots]);

	return {
		selectedVariantId,
		selectedDate,
		selectedTime,
		sortedVariantList,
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
		sortedVariantList,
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
		if (!sortedVariantList) return null;

		if (isLoadingInventory)
			return Array.from({
				length:
					sortedVariantList.length > 2 ? 1 : sortedVariantList.length,
			}).map((_, index) => (
				<SkeletonLoader
					width='100%'
					height='62px'
					borderRadius='6px'
					className='skeleton-card'
					key={index}
				/>
			));

		return sortedVariantList.map(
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
	}, [selectedDate, selectedVariantId, sortedVariantList, variants]);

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
				const { id } = tour ?? {};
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
			(variant: any) => variant.id === sortedVariantList?.[0]?.variantId,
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
							sortedVariantList.length > 1 ? 'space-top' : ''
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
						isError={!selectedTime && timeNotSelectedError}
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
	});
	const nextUrl = getBookingFlowUrl({
		id,
		lang,
		stage: BOOKING_FLOW_STAGE.CHECKOUT,
		date: selectedDate,
		time: selectedTime,
		tourId: selectedTourId,
		variantId: selectedVariantId,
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
		if (sortedVariantList?.length > 1) {
			resetVariant(selectedDate);
		}
	};

	return (
		<DvtPickerWrapper>
			<DatePickerHeader
				onDateChange={onDateChange}
				onMoreDatesClick={onMoreDatesClick}
				numberOfTimeSlotsAvailable={timeSlots?.length}
				numberOfTours={sortedVariantList?.length}
				numberOfAvailableTours={
					sortedVariantList?.filter?.((tour: any) => tour.inventory)
						.length
				}
				showHoHoExperimentV2={false}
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

export default DvtPicker;
