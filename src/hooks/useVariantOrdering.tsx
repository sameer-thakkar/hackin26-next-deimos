import { useMemo } from 'react';

import { useAppSelector } from 'Hooks/useAppSelector';
import {
	getAdditionalProperty,
	getFilterVsTourIdMapping,
	getPropertyToursFiltered,
} from 'Utils/bookingFlowUtils';
import { localDateToJsDate } from 'Utils/dateUtils';
import dayjs from 'Utils/dayjsUtil';
import { takeOutKeys } from 'Utils/gen';
import {
	getListingPriceFromPriceProfile,
	getPriceTag,
} from 'Utils/pricingUtils';
import { isGuidedTourFlow } from 'Utils/productUtils';
import {
	getCalendarInventories,
	getPricing,
	getProduct,
	getSelectedDate,
} from 'Utils/stateUtils';

import { TOUR_PROPERTIES } from 'Constants/constants';

import usePriorityFilter from './usePriorityFilter';

export const useVariantOrdering = ({
	tgid,
	filterAdditionalProperty,
	filterSelectedAdditionalProperty,
	sortByLanguage = true,
	selectedFilter,
}: {
	tgid: string;
	filterAdditionalProperty?: string;
	filterSelectedAdditionalProperty?: boolean;
	sortByLanguage?: boolean;
	selectedFilter?: string;
}) => {
	const dayjsLocale = dayjs?.locale();
	/*
		In all the cases time, tour id will be taken from the tour item when we will click on it.
		In case we have single tour then we have only checkout button which will have the tour id,
		but it will then take time from selectedTime in booking which can be either TIME in normal format(18:45:00)
		in tour is of FIXED START type otherwise it will be FLEXIBLE_START_TIME, for the later case we have to now
		find out the time and select it.
		Check for case where it is Single Tour + Flexi Start
	*/

	const { selectedDate, pricing, inventoryData, isGuidedTour } =
		useAppSelector(state => ({
			selectedDate: getSelectedDate(state, tgid),
			pricing: getPricing(state, tgid),
			inventoryData: getCalendarInventories(state, tgid),
			isGuidedTour: isGuidedTourFlow(getProduct(state, tgid)),
		}));

	const { priorityFilterType } = usePriorityFilter({ id: tgid });
	const getClosestDatesAvailable = (id: any) => {
		const { sortedInventoryDates, inventoryMap } = inventoryData;
		let nextAvailableDates: any[] = [],
			prevAvailableDates: any[] = [];

		sortedInventoryDates.forEach((date: any) => {
			const isAvailable =
				inventoryMap?.[date]?.availableTourIds?.includes(id);

			if (!isAvailable) return;

			if (date >= selectedDate && inventoryMap?.[date]) {
				nextAvailableDates.push(date);
			} else {
				prevAvailableDates.unshift(date); //Check for previous available inventory in case no next available inventory is present
			}
		});

		let isFutureDate = !!nextAvailableDates.length;
		const [nextAvailableDate] = nextAvailableDates;
		const [prevAvailableDate] = prevAvailableDates;
		let closestAvailableDate = isFutureDate
			? nextAvailableDate
			: prevAvailableDate;

		if (nextAvailableDates.length && prevAvailableDates.length) {
			const selectedDateInMs = new Date(selectedDate).getTime();
			const nextAvailableDateInMs = new Date(nextAvailableDate).getTime();
			const prevAvailableDateInMs = new Date(prevAvailableDate).getTime();
			const selectedToPrevDelta = Math.abs(
				selectedDateInMs - prevAvailableDateInMs,
			);
			const selectedToNextDelta = Math.abs(
				selectedDateInMs - nextAvailableDateInMs,
			);

			if (selectedToPrevDelta > selectedToNextDelta) {
				isFutureDate = true;
				closestAvailableDate = nextAvailableDate;
			} else {
				isFutureDate = false;
				closestAvailableDate = prevAvailableDate;
			}
		}

		return {
			closestAvailableDate,
			isFutureDate,
		};
	};

	const getClosestAvailableInventory = (
		closestAvailableDate: any,
		tourId: any,
	) => {
		const { inventoryMap } = pricing;
		return inventoryMap?.[closestAvailableDate]?.[tourId]?.[0];
	};

	const getClosestAvailableInfo = ({
		tourId,
		commonPropertyTourIds,
	}: {
		tourId: any;
		commonPropertyTourIds: any[];
	}) => {
		const closestDatesForAllTours = commonPropertyTourIds?.map(tourId => ({
			...getClosestDatesAvailable(Number(tourId)),
			tourId: tourId,
		}));

		const validDates = closestDatesForAllTours?.filter(
			closestAvailabilityObj =>
				closestAvailabilityObj.closestAvailableDate,
		);

		const {
			closestAvailableDate,
			isFutureDate,
			tourId: closestAvailableTourId,
		} = validDates?.length && filterAdditionalProperty
			? validDates.reduce((earliest, current) => {
					if (!earliest.closestAvailableDate) return current;
					if (!current.closestAvailableDate) return earliest;

					return new Date(current.closestAvailableDate) <
						new Date(earliest.closestAvailableDate)
						? current
						: earliest;
			  })
			: {
					...getClosestDatesAvailable(Number(tourId)),
					tourId: tourId,
			  };

		if (closestAvailableDate) {
			return {
				closestAvailableDate: dayjs(
					localDateToJsDate(closestAvailableDate),
				).format('Do MMMM'),
				closestAvailableInventory: getClosestAvailableInventory(
					closestAvailableDate,
					closestAvailableTourId,
				),
				closestAvailableStrDate: closestAvailableDate,
				isFutureDate,
			};
		}
		return null;
	};

	const getVariantList = (pricing: any, selectedDate: any) => {
		const { inventoryMap, tourMap } = pricing;
		const allKeys = tourMap ? takeOutKeys(tourMap) : [];
		const availableVariants: any[] = [];
		let unavailableVariants: any[] = [];
		const additionalProperties: string[] = [];
		const propertyVsTourIdMapping = priorityFilterType
			? getFilterVsTourIdMapping({
					pricing,
					filterType: priorityFilterType,
			  })
			: {};
		if (selectedDate) {
			const inventoryByDate = inventoryMap?.[selectedDate];
			Object.keys(inventoryByDate || {}).forEach(tourIdStr => {
				const tourId = String(tourIdStr);
				const tour = tourMap?.[String(tourId)]?.[0];
				const variantId = tour?.variantId;
				const tourAdditionalProperties: string[] = priorityFilterType
					? getAdditionalProperty(tour, priorityFilterType) || []
					: [];
				if (
					(filterAdditionalProperty &&
						!tourAdditionalProperties?.length) ||
					!tour ||
					!tour.variantId
				)
					return;
				const inv = filterAdditionalProperty
					? propertyVsTourIdMapping[
							tourAdditionalProperties[0]
					  ].flatMap((tourId: number) => inventoryByDate[tourId])
					: inventoryByDate[tourId];
				const priceOf = (inventory: any) => {
					if (!inventory?.priceProfile)
						return Number.MAX_SAFE_INTEGER;
					return getListingPriceFromPriceProfile(
						inventory?.priceProfile,
					);
				};
				let minPriceInv = inv.reduce((current: any, prev: any) => {
					return priceOf(current) < priceOf(prev) ? current : prev;
				}, {});

				const hasOtherPrices = inv.some(
					(thisInv: any) => priceOf(thisInv) !== priceOf(minPriceInv),
				);
				const firstSlot = inv?.[0];

				availableVariants.push({
					tourId,
					variantId,
					isAvailable: true,
					closestAvailable: null,
					tour,
					inventory: minPriceInv,
					scheduleInventory: firstSlot,
					hasOtherPrices,
					hasDuplicateProperty: tourAdditionalProperties
						.map(langProperty => {
							return additionalProperties.includes(langProperty);
						})
						.reduce(
							(acc: boolean, curr: boolean) => acc && curr,
							true,
						),
				});
				if (
					filterAdditionalProperty &&
					!tourAdditionalProperties
						.map(langProperty => {
							return additionalProperties.includes(langProperty);
						})
						.reduce(
							(acc: boolean, curr: boolean) => acc && curr,
							true,
						)
				) {
					additionalProperties.push(
						tourAdditionalProperties.filter(
							property =>
								!additionalProperties.includes(property),
						)?.[0],
					);
				}
			});

			const availableTourKeys = availableVariants.map(
				variant => variant.tourId,
			);
			const unavailableTourKeys = allKeys
				.filter(x => {
					let isTourValid = !availableTourKeys.includes(x);
					if (
						isTourValid &&
						filterAdditionalProperty &&
						priorityFilterType
					) {
						const tourFilterList = getAdditionalProperty(
							tourMap[x][0],
							priorityFilterType,
						);
						isTourValid =
							isTourValid &&
							tourFilterList &&
							!tourFilterList.some((lang: string) =>
								additionalProperties.includes(lang),
							);

						tourFilterList?.forEach((lang: string) => {
							if (additionalProperties.includes(lang)) return;
							additionalProperties.push(lang);
						});
					}
					return isTourValid;
				})
				.sort((a: any, b: any) => Number(a.tourId) - Number(b.tourId));

			unavailableVariants = unavailableTourKeys.map(tourId => {
				const tour = tourMap?.[String(tourId)]?.[0];
				const variantId = tour?.variantId;
				const tourProperties = priorityFilterType
					? getAdditionalProperty(tour, priorityFilterType) || []
					: [];
				const commonPropertyTourIds =
					tourProperties && tourProperties.length > 0
						? propertyVsTourIdMapping[tourProperties[0]]
						: [];
				const closestInfo = getClosestAvailableInfo({
					tourId,
					commonPropertyTourIds,
				});

				return {
					tourId,
					variantId,
					closestAvailable: closestInfo,
					tour,
					inventory: closestInfo
						? closestInfo.closestAvailableInventory
						: null,
					scheduleInventory: closestInfo
						? closestInfo.closestAvailableInventory
						: null,
					offer: false,
				};
			});
		} else {
			return null;
		}
		let allVariants = availableVariants?.concat(unavailableVariants);

		if (filterSelectedAdditionalProperty && priorityFilterType)
			allVariants = getPropertyToursFiltered({
				variantsList: allVariants,
				filterSelected: selectedFilter,
				filterType: priorityFilterType,
			});
		return allVariants?.sort(variantSortingLogic as any);
	};

	/* Sorting logic:
		1. Sort by language
		2. Sort by Price (if unavailable sort by next available price)
		3. If next available not present, keep at last
	*/
	const variantSortingLogic = (a: any, b: any) => {
		const { currency } = pricing;
		const sortByProximity = (a: any, b: any) => {
			if (!a.closestAvailable && !b.closestAvailable) {
				return 0;
			} else if (!a.closestAvailable && b.closestAvailable) {
				return 1;
			} else if (a.closestAvailable && !b.closestAvailable) {
				return -1;
			} else {
				const aDate = localDateToJsDate(
					a.closestAvailable.closestAvailableStrDate,
				);
				const bDate = localDateToJsDate(
					b.closestAvailable.closestAvailableStrDate,
				);
				const currentDate = localDateToJsDate(selectedDate);
				const aDifference = Math.abs(
					aDate.getTime() - currentDate.getTime(),
				);
				const bDifference = Math.abs(
					bDate.getTime() - currentDate.getTime(),
				);

				return aDifference - bDifference;
			}
		};

		const sortByTourLanguage = () => {
			const tourALangList = getAdditionalProperty(
				a.tour,
				TOUR_PROPERTIES.LANG,
			);
			const tourBLangList = getAdditionalProperty(
				b.tour,
				TOUR_PROPERTIES.LANG,
			);

			if (selectedFilter && tourALangList && tourBLangList) {
				if (
					tourALangList.includes(selectedFilter.toUpperCase()) &&
					!tourBLangList.includes(selectedFilter.toUpperCase())
				) {
					return -1;
				} else if (
					tourBLangList.includes(selectedFilter.toUpperCase()) &&
					!tourALangList.includes(selectedFilter.toUpperCase())
				) {
					return 1;
				}
			}
			return null;
		};
		const tourLanguageSort = sortByTourLanguage();
		if (isGuidedTour && sortByLanguage && tourLanguageSort)
			return tourLanguageSort;
		if (a.isAvailable && !b.isAvailable) {
			return -1;
		} else if (!a.isAvailable && b.isAvailable) {
			return 1;
		} else if (a.isAvailable && b.isAvailable) {
			if (a.offer && !b.offer) {
				return -1; // a < b
			} else if (!a.offer && b.offer) {
				return 1; // a > b
			} else if ((a.offer && b.offer) || (!a.offer && !b.offer)) {
				const { price: priceOfA, discount: discountA }: any =
					getPriceTag(a.inventory, currency);
				const { price: priceOfB, discount: discountB }: any =
					getPriceTag(b.inventory, currency);

				// if same price then sort according to start time
				if (priceOfA === priceOfB) {
					const aStartTime = a.scheduleInventory?.startTime;
					const bStartTime = b.scheduleInventory?.startTime;

					if (aStartTime < bStartTime) {
						return -1;
					}

					if (aStartTime === bStartTime) {
						return discountB - discountA;
					}

					return 1;
				}

				return priceOfA - priceOfB;
			}
		} else {
			if (!a.closestAvailable && !!b.closestAvailable) {
				return 1;
			} else if (!!a.closestAvailable && !b.closestAvailable) {
				return -1;
			} else {
				const proximityComparison = sortByProximity(a, b);

				if (proximityComparison !== 0) {
					return proximityComparison;
				} else {
					const {
						price: priceOfA = 0,
						discount: discountA = 0,
					}: any = getPriceTag(a.inventory, currency) ?? {};
					const {
						price: priceOfB = 0,
						discount: discountB = 0,
					}: any = getPriceTag(b.inventory, currency) ?? {};

					if (priceOfA === priceOfB) {
						return discountB - discountA;
					}

					return priceOfA - priceOfB;
				}
			}
		}
		// both inventory unavailable case, assume equal, no sorting logic
		return 0;
	};

	const sortedVariantList = useMemo(
		() => getVariantList(pricing, selectedDate) ?? [],
		[
			pricing,
			selectedDate,
			inventoryData,
			selectedFilter,
			filterAdditionalProperty,
			dayjsLocale,
		],
	);

	return { sortedVariantList };
};
