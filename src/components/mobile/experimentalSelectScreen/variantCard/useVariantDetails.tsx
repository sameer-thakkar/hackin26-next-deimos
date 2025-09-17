import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import dayjs from 'dayjs';

import Conditional from 'Components/common/conditional';
import { notify } from 'Components/common/notify';

import { AvailabilityArrow } from 'Assets/svg/AvailabilityArrow';
import { PaxIcon } from 'Assets/svg/paxIcon';
import { SelectionCalendar } from 'Assets/svg/selectionCalendar';

import { useVariantCard } from 'Contexts/variantContext';
import { trackEvent } from 'Utils/analytics';
import { getPriceProfile, getTotalGuestCount } from 'Utils/bookingUtils';
import { getBooking } from 'Utils/crossSell/stateSelectors';
import { getHumanReadableTime } from 'Utils/dateUtils';
import { isElementInViewport } from 'Utils/gen';
import {
	getListingPrice,
	getListingPriceFromPriceProfile,
} from 'Utils/pricingUtils';
import { autoScrollToView } from 'Utils/scrollUtils';
import {
	getCurrenciesMap,
	getCurrentLanguageCode,
	getPricing,
} from 'Utils/stateUtils';
import { capitalizeFirstLetter } from 'Utils/stringUtils';

import { fetchPricingForRange } from 'Thunks/pricing';
import {
	setBookingDate,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';

import { BOOKING_STAGES, PROFILE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { SelectionItem } from '../variants/variantCard/components/selection/selectionItem';
import { TimeSelection } from '../variants/variantCard/components/selection/timeSelection';
import {
	AvailabilityContainer,
	SelectionDetails,
} from '../variants/variantCard/styles';

type TourType = {
	tour: {
		inventoryType: string;
		startTime: string;
		endTime: string;
	};
	inventory: any;
	closestAvailable: {
		closestAvailableDate: string;
		closestAvailableStrDate: string;
		isFutureDate: boolean;
	};
	hasOtherPrices: boolean;
	tourId: number;
	variantId: number;
};

interface VariantDetailsProps {
	tour: TourType;
	index: number;
	isCrossSell: boolean;
	disableAutoScroll: boolean;
}

const useVariantDetails = ({
	tour,
	index,
	isCrossSell,
	disableAutoScroll = false,
}: VariantDetailsProps) => {
	const dispatch = useDispatch();

	const [cardClicked, setCardClicked] = useState<boolean>(false);
	const [isMoreDetailsExpanded, setMoreDetailsExpanded] =
		useState<boolean>(false);
	const [subtext, setSubtext] = useState<string | null>(null);
	const [timeText, setTimeText] = useState<string>(
		// @ts-ignore-next-line. To be fixed by the code owner
		strings.NEW_SELECT_PAGE.SELECT_TIME,
	);

	const cardRef = useRef<HTMLDivElement>(null);
	const clickRef = useRef(0);

	const { tgid, changeBookingState, clearBookingSelection, setDefaultTime } =
		useVariantCard();

	const { currenciesMap, language, pricing, booking } = useSelector(
		(state: any) => ({
			currenciesMap: getCurrenciesMap(state),
			language: getCurrentLanguageCode(state),
			pricing: getPricing(state, tgid),
			booking: getBooking(state, tgid, isCrossSell),
		}),
	);

	const { selectedTime, selectedDate, selectedTourId, selectionMap } =
		booking;
	const { tourId, variantId, closestAvailable } = tour;

	const inventoryType = tour?.tour?.inventoryType;
	const priceProfile = getPriceProfile(pricing, booking);
	const profileType = priceProfile?.priceProfileType;

	const isSelected = useMemo(
		() => Number(tour.tourId) === booking?.selectedTourId,
		[tour.tourId, booking?.selectedTourId],
	);
	const listingPrice = useMemo(
		() =>
			getListingPrice(
				tour.inventory,
				pricing?.currency,
				tour.hasOtherPrices,
			),
		[tour.inventory, pricing?.currency, tour.hasOtherPrices],
	);

	const availableTimeSlots = useMemo(() => {
		const { availabilities } = pricing;
		let slots = availabilities
			.slice()
			.sort(
				(a: any, b: any) =>
					getListingPriceFromPriceProfile(a.priceProfile) -
					getListingPriceFromPriceProfile(b.priceProfile),
			);
		if (selectedDate)
			slots = slots.filter(
				(slot: any) => slot.startDate === selectedDate,
			);
		if (tour.tourId)
			slots = slots.filter((slot: any) => slot.tourId === Number(tourId));
		return slots.filter(
			(slot: any, index: number, self: any) =>
				self.findIndex((s: any) => s.startTime === slot.startTime) ===
				index,
		);
	}, [selectedDate, tour, pricing, tour.inventory]);

	const skipTimeSelection =
		inventoryType.startsWith('FLEXIBLE_START') ||
		availableTimeSlots?.length === 1;

	useEffect(() => {
		let timeoutClearer: (() => void) | undefined;

		if (
			isSelected &&
			cardRef.current &&
			!isElementInViewport(cardRef.current, 56, 92) &&
			!disableAutoScroll
		) {
			timeoutClearer = autoScrollToView(
				cardRef?.current as HTMLDivElement,
				isSelected,
				500,
			);
		}

		return () => {
			timeoutClearer?.();
		};
	}, [isSelected, cardRef, selectedDate, selectedTourId]);

	const handleMoreDetailsClick = (expand: boolean) => {
		setMoreDetailsExpanded(expand);

		setTimeout(() => {
			if (
				cardRef.current &&
				!isElementInViewport(cardRef.current, 56, 72)
			) {
				autoScrollToView(cardRef.current, expand === true, 0);
			}
		}, 300);
	};

	const handleNextAvailableClick = () => {
		setTimeout(() => {
			notify.show({
				text: `${strings.VP_DATE_CHANGED} ${tour?.closestAvailable?.closestAvailableDate}`,
				type: 'warning',
				timeout: 3000,
			});
		}, 1000);

		dispatch(
			setBookingDate({
				id: tgid,
				date: tour?.closestAvailable?.closestAvailableStrDate,
			}),
		);

		clearBookingSelection();

		dispatch(
			setBookingTourId({
				id: tgid,
				tourId: tourId ? Number(tourId) : null,
				defaultSelection: false,
			}),
		);
		dispatch(
			setBookingVariantId({
				id: tgid,
				variantId: variantId ? Number(variantId) : null,
				defaultSelection: false,
			}),
		);
	};

	const onCardSelection = (e?: any) => {
		clickRef.current = clickRef.current + 1;

		const skipTimeSelection =
			availableTimeSlots.length <= 1 &&
			inventoryType.startsWith('FLEXIBLE_START');

		if (
			tour?.closestAvailable ||
			!listingPrice ||
			(isSelected && !skipTimeSelection)
		)
			return;

		if (
			skipTimeSelection &&
			isSelected &&
			clickRef.current >= 1 &&
			!isCrossSell
		) {
			setTimeout(() => {
				changeBookingState(BOOKING_STAGES.PAX_SELECTION);
			}, 350);
			return;
		}

		setCardClicked(true);
		setTimeout(() => setCardClicked(false), 150);

		if (isCrossSell) return;

		clearBookingSelection();

		dispatch(
			setBookingTourId({
				id: tgid,
				tourId: tourId ? Number(tourId) : null,
				defaultSelection: false,
			}),
		);

		dispatch(
			setBookingVariantId({
				id: tgid,
				variantId: variantId ? Number(variantId) : null,
				defaultSelection: false,
			}),
		);

		if (cardRef.current && !isElementInViewport(cardRef.current, 56, 72)) {
			autoScrollToView(cardRef.current, true, 500);
		}

		setTimeout(
			() => {
				if (
					availableTimeSlots.length > 1 &&
					!inventoryType.startsWith('FLEXIBLE_START')
				) {
					changeBookingState(BOOKING_STAGES.TIME_SELECTION);
				}
			},

			cardRef.current && !isElementInViewport(cardRef.current, 56, 72)
				? 1000
				: 200,
		);

		trackEvent({
			eventName: 'Variant Card Clicked',
			'Component Clicked': getHeaderClickTarget(e),
			'Are Inclusions Expanded': isMoreDetailsExpanded,
			'Lead Time Days': dayjs(selectedDate).diff(dayjs(), 'day'),
			'Variant ID': variantId,
			'Tour ID': tourId,
			Ranking: index + 1,
			'Tour Entry Time': getEntryTimeType(),
		});
	};

	const getEntryTimeType = () => {
		if (inventoryType.startsWith('FLEXIBLE_START')) {
			return 'Flexible Time';
		}
		if (availableTimeSlots.length === 1) {
			return 'Single Time';
		}
		return 'Fixed Time';
	};

	const getPaxText = () => {
		const guestCount = getTotalGuestCount(booking);
		return guestCount
			? `${guestCount} ${
					guestCount > 1
						? strings.NEW_SELECT_PAGE.GUESTS
						: strings.NEW_SELECT_PAGE.GUEST
			  }`
			: strings.NEW_SELECT_PAGE.SELECT_PAX;
	};

	useEffect(() => {
		if (!isSelected || !selectedDate || !tour.inventory || isCrossSell)
			return;
		setSubtext(null);

		const updateTextAndSubtext = () => {
			if (inventoryType.startsWith('FLEXIBLE_START')) {
				const timeSlot = `${getHumanReadableTime(
					tour.inventory.startTime,
				)} - ${getHumanReadableTime(tour.inventory.endTime)}`;
				setTimeText(timeSlot);
				dispatch(
					setBookingTime({
						id: tgid,
						time: tour.inventory.startTime,
						defaultSelection: true,
					}),
				);
				setSubtext(strings.NEW_SELECT_PAGE.VISIT_ANYTIME);
				setDefaultTime(true);
			} else if (availableTimeSlots.length === 1) {
				dispatch(
					setBookingTime({
						id: tgid,
						time: availableTimeSlots[0]?.startTime,
						defaultSelection: true,
					}),
				);
				setTimeText(
					getHumanReadableTime(availableTimeSlots[0]?.startTime) ||
						'',
				);
				setSubtext(strings.NEW_SELECT_PAGE.SINGLE_TIME);
				setDefaultTime(true);
			} else {
				setTimeText(
					// @ts-ignore-next-line. To be fixed by the code owner
					selectedTime
						? getHumanReadableTime(selectedTime)
						: strings.SELECT_TIME,
				);
				setDefaultTime(false);
			}
		};

		updateTextAndSubtext();
	}, [selectedTourId, selectedTime, selectedDate, tour.inventory]);

	useEffect(() => {
		if (tour?.closestAvailable && isSelected) {
			dispatch(
				setBookingTourId({
					id: tgid,
					tourId: null,
					defaultSelection: false,
				}),
			);
			dispatch(
				setBookingVariantId({
					id: tgid,
					variantId: null,
					defaultSelection: false,
				}),
			);
		}
	}, [selectedTourId, tour, isSelected]);

	useEffect(() => {
		if (
			closestAvailable &&
			!listingPrice &&
			!booking?.isPriceFetchInProgress
		) {
			dispatch(
				fetchPricingForRange({
					productId: tgid,
					variantId: variantId,
					lang: language,
					shouldSkipEarlyReturn: true,
					fromDate: closestAvailable?.closestAvailableStrDate,
					toDate: dayjs(closestAvailable?.closestAvailableStrDate)
						.add(1, 'day')
						.format('YYYY-MM-DD'),
				}),
			);
		}
	}, [closestAvailable, listingPrice]);

	const [showItem, setShowItem] = useState(false);

	useEffect(() => {
		let timer: ReturnType<typeof setTimeout>;
		const guestCount = getTotalGuestCount(booking);
		if (!guestCount) {
			if (isSelected) {
				timer = setTimeout(() => {
					setShowItem(true);
				}, 150);
			} else {
				setShowItem(false);
			}
		} else {
			setShowItem(true);
		}
		return () => timer && clearTimeout(timer);
	}, [isSelected]);

	const getSelectionDetails = () => (
		<Conditional if={isSelected && (skipTimeSelection || selectedTime)}>
			<SelectionDetails
				$showItem={showItem}
				$isMultiTime={!skipTimeSelection}
			>
				<Conditional if={selectedTime || skipTimeSelection}>
					<TimeSelection
						selectedDate={selectedDate}
						changeBookingState={changeBookingState}
						selectedTime={selectedTime}
						tour={tour}
						pricing={pricing}
						tgid={tgid}
						selectedTourId={selectedTourId}
						isSelected={isSelected}
						cardIndex={index}
						availableTimeSlots={availableTimeSlots}
						timeText={timeText}
						subtext={subtext}
						tourId={tourId}
						showItem={showItem}
					/>
				</Conditional>
				<Conditional if={getTotalGuestCount(booking) > 0}>
					<SelectionItem
						icon={() => <PaxIcon disabled={!selectedTime} />}
						title={capitalizeFirstLetter(
							strings.NEW_SELECT_PAGE.GUESTS,
						)}
						disabled={!selectedTime}
						showItem={showItem}
						onClick={(e: React.MouseEvent) => {
							e.stopPropagation();
							changeBookingState(BOOKING_STAGES.PAX_SELECTION);
							trackEvent({
								eventName: 'Variant Card Field Clicked',
								'Field Name': 'Pax',
								Ranking: index + 1,
							});
						}}
						text={getPaxText()}
						isNextTab={
							selectedTime &&
							profileType === PROFILE_TYPE.PER_PERSON
								? selectionMap &&
								  !Object.keys(selectionMap).length
								: !booking?.groupSize
						}
					/>
				</Conditional>
			</SelectionDetails>
		</Conditional>
	);

	const nextAvailableContainer = () =>
		isCrossSell ? (
			<AvailabilityContainer $disableUnderline>
				<span>{`${'Closest available date:'} ${
					tour?.closestAvailable?.closestAvailableDate
				}`}</span>
			</AvailabilityContainer>
		) : (
			<AvailabilityContainer onClick={handleNextAvailableClick}>
				<div className='calendar-icon'>
					<SelectionCalendar />
				</div>
				<span>{`${
					tour?.closestAvailable?.isFutureDate
						? strings.NEXT_AVAILABLE
						: strings.PREV_AVAILABLE
				} ${tour?.closestAvailable?.closestAvailableDate}`}</span>
				<div className='chevron-icon'>
					<AvailabilityArrow />
				</div>
			</AvailabilityContainer>
		);

	return {
		onCardSelection,
		nextAvailableContainer,
		isSelected,
		currenciesMap,
		language,
		cardClicked,
		listingPrice,
		getSelectionDetails,
		selectedTime,
		setMoreDetailsExpanded: handleMoreDetailsClick,
		cardRef,
		variantId,
		tourId,
		isSingleTime: skipTimeSelection,
	};
};

export default useVariantDetails;

const getHeaderClickTarget = (e: React.MouseEvent) => {
	const target = e?.target as HTMLElement;
	if (target?.tagName === 'BUTTON') {
		return 'CTA';
	}
	if (target?.classList?.contains('price-value')) {
		return 'Price';
	}
	if (target?.classList?.contains('title')) {
		return 'Title';
	}

	return 'Whitespace';
};
