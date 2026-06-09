import { useEffect, useMemo, useRef } from 'react';
import { useRouter } from 'next/router';

import {
	getTimeInvMap,
	getTimeSlotsList,
} from 'Components/desktop/timeListDropdown';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import usePriorityFilter from 'Hooks/usePriorityFilter';
import { useVariantOrdering } from 'Hooks/useVariantOrdering';
import { trackEvent } from 'Utils/analytics';
import { getPropertyToursFiltered } from 'Utils/bookingFlowUtils';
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

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { BOOKING_FLOW_SUBSTAGE } from 'Constants/constants';

export const useDvtPicker = () => {
	const { query, asPath } = useRouter();
	const {
		id,
		variantId: variantIdFromQuery,
		tourId: tourIdFromQuery,
	} = query;
	const dispatch = useAppDispatch();
	const {
		selectedDate,
		selectedTime,
		selectedVariantId,
		pricing,
		product,
		booking,
		isSelectPageExperimentalFlow,
	} = useAppSelector(state => {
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
	const filterValue = booking?.filterValue;

	const { priorityFilterType, skipFilterSelection } = usePriorityFilter({
		id: id as string,
	});

	const { sortedVariantList } = useVariantOrdering({
		tgid: id as string,
		sortByLanguage: false,
	});

	const filteredVariantList =
		priorityFilterType && !skipFilterSelection
			? getPropertyToursFiltered({
					variantsList: sortedVariantList,
					filterSelected: filterValue,
					filterType: priorityFilterType,
			  }) ?? []
			: sortedVariantList;

	const isInitialMount = useRef(true);

	const isLoadingInventory = useMemo(() => {
		const { inventoryMap } = pricing ?? {};
		const inventoryByDate = inventoryMap?.[selectedDate];

		return !inventoryByDate;
	}, [pricing, selectedDate]);

	const selectedTourId = useMemo(() => {
		return filteredVariantList?.find?.(
			({ variantId }: any) => variantId === selectedVariantId,
		)?.tourId;
	}, [selectedVariantId, filteredVariantList]);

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
		if (!isSelectPageExperimentalFlow?.mweb || startTime === null) {
			dispatch(
				setBookingSlot({
					id: tgid,
					pricing,
					time: startTime,
					fallbackToBookingTime,
					retainSelectionMap: asPath.includes(
						`/${BOOKING_FLOW_SUBSTAGE.PAX}`,
					),
					tourId:
						tourId ?? selectedTourId
							? Number(selectedTourId)
							: null,
				}),
			);
		}

		if (!startTime || isSelectPageExperimentalFlow?.desktop) return;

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
			(filteredVariantList?.length ?? 0) > 2 || // Expereiences shown in a dropdown
			(isMobile && (filteredVariantList?.length ?? 0) > 1); // all multi variant experiences on mobile

		// reset selected variant when date changes
		onVariantSelected({
			variantId: !resetOnChange
				? filteredVariantList?.[0]?.variantId
				: null,
			tourId: !resetOnChange ? filteredVariantList?.[0]?.tourId : null,
			isAvailable: true,
			index: 0,
			trackSelectEvent:
				!resetOnChange &&
				filteredVariantList?.[0]?.variantId !== selectedDate,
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
		const isTimeSelectedValid =
			timeSlots.length === 1
				? !selectedTime
				: timeSlots?.some(
						timeSlot =>
							timeSlot?.inventory?.startTime === selectedTime,
				  );

		if (isInitialMount.current && !isTimeSelectedValid) {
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

		if (isSelectPageExperimentalFlow?.desktop) {
			return;
		}

		if (!isMobile || sortedVariantList?.length === 1) {
			resetVariant(selectedDate);
		}
	}, [filteredVariantList]);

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
		variantList: filteredVariantList,
		selectedTourId,
		timeSlots,
		selectedInventoryType,
		isLoadingInventory,
		onVariantSelected,
		onTimeSelected,
		resetVariant,
		resetTime,
		filterValue,
	};
};
