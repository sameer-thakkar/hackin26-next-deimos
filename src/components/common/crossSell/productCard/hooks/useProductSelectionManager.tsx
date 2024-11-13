import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';

import { CROSS_SELL_EVENT_PROPERTIES } from 'Containers/mobile/crossSell/providers/Analytics';
import { useCrossSellAnalytics } from 'Containers/mobile/crossSell/recommendationsPage/hooks/useCrossSellAnalytics';

import {
	getTimeInvMap,
	getTimeSlotsList,
} from 'Components/desktop/timeListDropdown';

import {
	getCheckoutMetadataRequestObject,
	getFilteredVariantList,
	getVariantOrdering,
} from 'Utils/bookingFlowUtils';
import { getPaxValidation, getPriceProfile } from 'Utils/bookingUtils';
import {
	calculateClosestAvailableDate,
	checkIsEmptyObject,
	getCumulativeNumberOfGuests,
	getCurrentCurrencyCode,
	getFirstAvailablePaxType,
} from 'Utils/crossSell/baseUtils';
import { IPriceProfile, TPaxValidation } from 'Utils/crossSell/types';
import { computeDaysTillExperience } from 'Utils/dateUtils';
import { debounce } from 'Utils/gen';
import {
	getDateWeekRange,
	getInventoriesForTuple,
	getPeopleSelectionsFromProduct,
} from 'Utils/pricingUtils';
import { getCurrentCityTimeZone, getCurrentCurrency } from 'Utils/stateUtils';
import { getQueryObjectFromUrl } from 'Utils/urlUtils';

import { fetchCheckoutMetadata } from 'Thunks/checkoutMetadata';
import {
	fetchAndSetCustomFieldsToPricingStore,
	fetchPricingForRange,
} from 'Thunks/pricing';
import { fetchProduct } from 'Thunks/product';
import {
	setCartItemTourId,
	setCartSelectionItemDate,
	setCartSelectionItemPax,
	setCartSelectionItemTime,
	setCartSelectionItemVariantId,
} from 'Actions/cart';

import { ANALYTICS_FLOW_TYPE } from 'Constants/constants';

interface IUseCartSelectionHandlers {
	analyticsProps: Record<string, number | string>;
	baseExperiencePriceProfile: IPriceProfile | null;
	baseExperienceSelectedDate: string;
	baseExperienceBooking: any;
	checkoutMetadata: any;
	closeTimeSelectionDrawer?: () => void;
	closeVariantSelectionDrawer?: () => void;
	isAddOnProduct?: boolean;
	isCardSelected: boolean;
	language: string;
	pricingDetails: any;
	productCalendarInventoryData: any;
	productDetails: any;
	selectedDate: string;
	selectedTime: string;
	selectedTourId: number;
	selectedVariantId: number;
	tourGroupId: number;
	bookingSelectionMap?: any;
}

const DEBOUNCE_DURATION = 250;
const DRAWER_CLOSE_TIMEOUT_DURATION = 150;

export const useProductSelectionManager = ({
	analyticsProps,
	baseExperiencePriceProfile,
	baseExperienceBooking,
	baseExperienceSelectedDate,
	checkoutMetadata,
	closeTimeSelectionDrawer,
	closeVariantSelectionDrawer,
	isAddOnProduct = false,
	isCardSelected,
	language,
	pricingDetails,
	productCalendarInventoryData,
	productDetails,
	selectedDate,
	selectedTime,
	selectedTourId,
	selectedVariantId,
	tourGroupId,
	bookingSelectionMap,
}: IUseCartSelectionHandlers) => {
	const [priceProfile, setPriceProfile] = useState<IPriceProfile | null>(
		null,
	);
	const [paxValidation, setPaxValidation] = useState<TPaxValidation | null>(
		null,
	);

	const dispatch = useDispatch();
	const router = useRouter();
	const { currencyCode: routeFallbackCurrencyCode } = getQueryObjectFromUrl(
		router.asPath,
	) as Record<string, string>;
	const { state, stateCurrencyCode, timezone } = useSelector(state => ({
		stateCurrencyCode: getCurrentCurrency(state),
		timezone: getCurrentCityTimeZone(state),
		state,
	}));
	const currencyCode = getCurrentCurrencyCode(
		stateCurrencyCode,
		routeFallbackCurrencyCode,
	);

	const { trackExperienceVariantSelected, trackExperienceDateSelected } =
		useCrossSellAnalytics();

	const sortedVariantList = useMemo(() => {
		if (!pricingDetails) return [];

		const variantList =
			getFilteredVariantList({
				pricing: pricingDetails,
				selectedDate,
				inventoryData: productCalendarInventoryData,
			}) ?? [];

		const sortedTourList = getVariantOrdering({
			pricing: pricingDetails,
			variantList,
			selectedDate,
			sortByLanguage: false,
		});

		return sortedTourList;
	}, [pricingDetails, productCalendarInventoryData, selectedDate]);

	const sortedTimeSlots = useMemo(() => {
		if (!(selectedVariantId && selectedDate && pricingDetails)) return [];

		return (
			getTimeSlotsList({
				id: tourGroupId,
				product: productDetails,
				pricing: pricingDetails,
				booking: {
					selectedTime: null,
					selectedDate,
					selectedTourId,
				},
				timeInventoryMap: getTimeInvMap(
					productDetails,
					pricingDetails,
					selectedDate,
					selectedTourId,
				),
			}) ?? []
		);
	}, [
		pricingDetails,
		productDetails,
		selectedDate,
		selectedTourId,
		selectedVariantId,
		tourGroupId,
	]);

	useEffect(() => {
		const sortedCalendarInventoryDates =
			productCalendarInventoryData?.sortedInventoryDates;
		const calendarInventoryMap = productCalendarInventoryData?.inventoryMap;

		if (
			isCardSelected &&
			sortedCalendarInventoryDates &&
			sortedCalendarInventoryDates?.length > 0 &&
			calendarInventoryMap
		) {
			const closestAvailableInventoryDate = calculateClosestAvailableDate(
				baseExperienceSelectedDate,
				sortedCalendarInventoryDates,
			);

			if (
				calendarInventoryMap?.[closestAvailableInventoryDate] &&
				!selectedDate
			) {
				dispatch(
					setCartSelectionItemDate({
						id: String(tourGroupId),
						date: closestAvailableInventoryDate,
						defaultSelection: true,
					}),
				);

				trackExperienceDateSelected(
					{
						...analyticsProps,
						[CROSS_SELL_EVENT_PROPERTIES.EXPERIENCE_DATE]:
							closestAvailableInventoryDate,
						[CROSS_SELL_EVENT_PROPERTIES.LEAD_TIME_DAYS]:
							computeDaysTillExperience(
								closestAvailableInventoryDate,
								timezone,
							),
						[CROSS_SELL_EVENT_PROPERTIES.NUMBER_OF_TOURS]:
							sortedVariantList?.length,
						[CROSS_SELL_EVENT_PROPERTIES.FLOW_TYPE]:
							ANALYTICS_FLOW_TYPE.MULTI_TOUR,
					},
					'Automatic',
				);
			}
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [
		baseExperienceSelectedDate,
		dispatch,
		isCardSelected,
		productCalendarInventoryData?.inventoryMap,
		productCalendarInventoryData?.sortedInventoryDates,
		selectedDate,
		tourGroupId,
	]);

	useEffect(() => {
		if (
			isCardSelected &&
			(!productDetails || checkIsEmptyObject(productDetails))
		) {
			dispatch(
				fetchProduct({
					id: tourGroupId,
					lang: language ?? 'en',
					clientCurrencyCode: currencyCode,
					message: `cross-sell - client - 
						${tourGroupId} - ${window?.location?.href}`,
				}),
			);
		}
	}, [dispatch, isCardSelected, language, productDetails, tourGroupId]);

	useEffect(() => {
		if (
			isCardSelected &&
			selectedDate &&
			productDetails &&
			!checkIsEmptyObject(productDetails)
		) {
			const { inventoryMapByDate, sortedInventoryDates } =
				pricingDetails ?? {};
			const isInventoryDataAvailable = inventoryMapByDate?.[selectedDate];

			if (!isInventoryDataAvailable) {
				const dateRange = getDateWeekRange({
					selectedDate,
					sortedInventoryDates,
				});

				dispatch(
					fetchPricingForRange({
						productId: tourGroupId,
						lang: language,
						selectedDate,
						flushExistingInventories: true,
						...dateRange,
					}),
				);
			}
		}
	}, [
		dispatch,
		isCardSelected,
		language,
		pricingDetails,
		productDetails,
		selectedDate,
		tourGroupId,
	]);

	useEffect(() => {
		if (isCardSelected && sortedVariantList?.length > 0) {
			const firstAvailableTour = sortedVariantList[0];
			const firstAvailableVariantId = firstAvailableTour?.variantId;

			dispatch(
				setCartSelectionItemVariantId({
					id: String(tourGroupId),
					defaultSelection: true,
					variantId: firstAvailableVariantId,
				}),
			);
		}
	}, [dispatch, isCardSelected, sortedVariantList, tourGroupId]);

	useEffect(() => {
		if (isCardSelected && selectedVariantId) {
			const tourId = sortedVariantList?.find?.(
				({ variantId }: any) => variantId === selectedVariantId,
			)?.tourId;

			if (tourId) {
				dispatch(
					setCartItemTourId({
						id: String(tourGroupId),
						tourId: Number(tourId),
					}),
				);
			}
		}
	}, [dispatch, isCardSelected, selectedVariantId]);

	useEffect(() => {
		if (isCardSelected && sortedTimeSlots?.length > 0) {
			const firstAvailableTimeSlot =
				sortedTimeSlots[0]?.inventory?.startTime;

			if (firstAvailableTimeSlot) {
				dispatch(
					setCartSelectionItemTime({
						id: String(tourGroupId),
						time: firstAvailableTimeSlot,
						defaultSelection: true,
					}),
				);
			}
		}
	}, [dispatch, isCardSelected, sortedTimeSlots]);

	useEffect(() => {
		if (
			!isCardSelected ||
			!selectedTourId ||
			!pricingDetails ||
			isAddOnProduct
		)
			return;

		const inventories = getInventoriesForTuple(
			{
				date: selectedDate,
				time: selectedTime,
				tourId: Number(selectedTourId),
			},
			pricingDetails,
		);

		if (inventories) {
			const { selectionMap, groupSize } = getPeopleSelectionsFromProduct(
				inventories?.[0],
				pricingDetails,
			);

			if (!checkIsEmptyObject(selectionMap) || groupSize > 0) {
				dispatch(
					setCartSelectionItemPax({
						selectionMap,
						groupSize,
						id: String(tourGroupId),
						pricing: pricingDetails,
					}),
				);
			}
		}
	}, [
		dispatch,
		isCardSelected,
		pricingDetails,
		selectedDate,
		selectedTime,
		selectedTourId,
		isAddOnProduct,
	]);

	useEffect(() => {
		if (
			isCardSelected &&
			selectedDate &&
			selectedTime &&
			selectedTourId &&
			pricingDetails
		) {
			const extractedCartSelectionBookingObject = {
				selectedTourId,
				selectedDate,
				selectedTime,
			};

			const updatedPriceProfile = getPriceProfile(
				pricingDetails,
				extractedCartSelectionBookingObject,
			);
			const updatedPaxValidation = getPaxValidation(
				pricingDetails,
				extractedCartSelectionBookingObject,
			);

			if (updatedPriceProfile && updatedPaxValidation) {
				setPriceProfile(updatedPriceProfile);
				setPaxValidation(updatedPaxValidation);
			}
		}
	}, [
		isCardSelected,
		paxValidation,
		priceProfile,
		pricingDetails,
		selectedDate,
		selectedTime,
		selectedTourId,
	]);

	useEffect(() => {
		if (
			!(
				isAddOnProduct &&
				isCardSelected &&
				selectedTourId &&
				pricingDetails &&
				baseExperienceBooking &&
				baseExperiencePriceProfile &&
				priceProfile
			)
		)
			return;

		/* pax selection for the add-ons only */
		/* logic is that we fill in the first-available pax type by default */
		const cumulativeNumberOfGuests = getCumulativeNumberOfGuests({
			groupSize: baseExperienceBooking?.groupSize,
			selectionMap: baseExperienceBooking?.selectionMap,
			priceProfile: baseExperiencePriceProfile,
		});

		const firstAvailablePriceProfileType =
			getFirstAvailablePaxType(priceProfile);
		const selectionMap = {
			[firstAvailablePriceProfileType]: cumulativeNumberOfGuests,
		};

		if (
			!checkIsEmptyObject(selectionMap) &&
			(!bookingSelectionMap || checkIsEmptyObject(bookingSelectionMap))
		) {
			dispatch(
				setCartSelectionItemPax({
					selectionMap,
					groupSize: 0,
					id: String(tourGroupId),
					pricing: pricingDetails,
				}),
			);
		}
	}, [
		isAddOnProduct,
		isCardSelected,
		selectedTourId,
		pricingDetails,
		baseExperienceBooking,
		baseExperiencePriceProfile,
		priceProfile,
	]);

	useEffect(() => {
		if (pricingDetails && !pricingDetails?.userFields) {
			fetchAndSetCustomFieldsToPricingStore({
				state,
				id: String(tourGroupId),
				dispatch,
			});
		}
	}, [dispatch, pricingDetails]);

	useEffect(() => {
		if (
			isCardSelected &&
			pricingDetails &&
			selectedVariantId &&
			selectedTourId &&
			selectedTime &&
			selectedDate &&
			!checkoutMetadata
		) {
			const checkoutMetadataRequestObject =
				getCheckoutMetadataRequestObject({
					booking: {
						selectedDate,
						selectedTime,
						selectedVariantId,
						selectedTourId,
						id: tourGroupId,
					},
					pricing: pricingDetails,
				}) ?? {};

			const debouncedDispatch = debounce(() => {
				dispatch(
					fetchCheckoutMetadata({ ...checkoutMetadataRequestObject }),
				);
			}, DEBOUNCE_DURATION);

			debouncedDispatch();

			return () => {
				debouncedDispatch.cancel();
			};
		}
	}, [checkoutMetadata, isCardSelected, pricingDetails, selectedTime]);

	const onTimeChange = useCallback(
		(time: string) => {
			dispatch(
				setCartSelectionItemTime({
					id: String(tourGroupId),
					time,
				}),
			);

			closeTimeSelectionDrawer?.();
		},
		[dispatch, tourGroupId],
	);

	const onDateChange = useCallback(
		(date: string | null) => {
			if (date) {
				dispatch(
					setCartSelectionItemDate({
						id: String(tourGroupId),
						date,
					}),
				);
				trackExperienceDateSelected({
					...analyticsProps,
					[CROSS_SELL_EVENT_PROPERTIES.EXPERIENCE_DATE]: date,
					[CROSS_SELL_EVENT_PROPERTIES.LEAD_TIME_DAYS]:
						computeDaysTillExperience(date, timezone),
					[CROSS_SELL_EVENT_PROPERTIES.NUMBER_OF_TOURS]:
						sortedVariantList?.length,
					[CROSS_SELL_EVENT_PROPERTIES.FLOW_TYPE]:
						ANALYTICS_FLOW_TYPE.MULTI_TOUR,
				});
			}
		},
		[analyticsProps, dispatch, tourGroupId, trackExperienceDateSelected],
	);

	const onVariantSelected = useCallback(
		(variantId: number, _tourId: number) => {
			let timeout: NodeJS.Timeout | null = null;
			dispatch(
				setCartSelectionItemVariantId({
					id: String(tourGroupId),
					variantId: Number(variantId),
					defaultSelection: false,
				}),
			);

			if (timeout) {
				clearTimeout(timeout);
			}

			timeout = setTimeout(() => {
				closeVariantSelectionDrawer?.();
			}, DRAWER_CLOSE_TIMEOUT_DURATION);

			trackExperienceVariantSelected(analyticsProps);
		},
		[analyticsProps, dispatch, tourGroupId, trackExperienceVariantSelected],
	);

	return {
		priceProfile,
		paxValidation,
		onTimeChange,
		onVariantSelected,
		onDateChange,
		sortedVariantList,
		sortedTimeSlots,
	};
};
