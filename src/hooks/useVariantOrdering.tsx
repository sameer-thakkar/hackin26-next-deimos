import { useSelector } from 'react-redux';

import { localDateToJsDate } from 'Utils/dateUtils';
import dayjs from 'Utils/dayjsUtil';
import { takeOutKeys } from 'Utils/gen';
import {
	getListingPriceFromPriceProfile,
	getPriceTag,
} from 'Utils/pricingUtils';
import {
	getCalendarInventories,
	getPricing,
	getSelectedDate,
} from 'Utils/stateUtils';

export const useVariantOrdering = ({ tgid }: { tgid: string }) => {
	/*
		In all the cases time, tour id will be taken from the tour item when we will click on it.
		In case we have single tour then we have only checkout button which will have the tour id,
		but it will then take time from selectedTime in booking which can be either TIME in normal format(18:45:00)
		in tour is of FIXED START type otherwise it will be FLEXIBLE_START_TIME, for the later case we have to now
		find out the time and select it.
		Check for case where it is Single Tour + Flexi Start
	*/

	const selectedDate = useSelector(state => getSelectedDate(state, tgid));
	const pricing = useSelector(state => getPricing(state, tgid));
	const inventoryData = useSelector(state =>
		getCalendarInventories(state, tgid),
	);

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

	const getClosestAvailableInfo = (tourId: any) => {
		const { closestAvailableDate, isFutureDate } = getClosestDatesAvailable(
			Number(tourId),
		);
		if (closestAvailableDate) {
			return {
				closestAvailableDate: dayjs(
					localDateToJsDate(closestAvailableDate),
				).format('Do MMM'),
				closestAvailableInventory: getClosestAvailableInventory(
					closestAvailableDate,
					tourId,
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
		// @ts-expect-error TS(7034): Variable 'availableVariants' implicitly has type 'any... Remove this comment to see the full error message
		const availableVariants = [];
		let unavailableVariants = [];
		if (selectedDate) {
			const inventoryByDate = inventoryMap?.[selectedDate];
			Object.keys(inventoryByDate || {}).forEach(tourIdStr => {
				const tourId = String(tourIdStr);
				const inv = inventoryByDate[tourId];
				const tour = tourMap?.[String(tourId)]?.[0];
				const variantId = tour?.variantId;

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
				});
			});

			// @ts-expect-error TS(7005): Variable 'availableVariants' implicitly has an 'any[]... Remove this comment to see the full error message
			const availableVariantKeys = availableVariants.map(
				tour => tour.tourId,
			);
			const unavailableVariantKeys = allKeys
				.filter(x => !availableVariantKeys.includes(x))
				.sort(
					(a, b) =>
						Number((a as any).tourId) - Number((b as any).tourId),
				);

			unavailableVariants = unavailableVariantKeys.map(tourId => {
				const tour = tourMap?.[String(tourId)]?.[0];
				const variantId = tour?.variantId;
				const closestInfo = getClosestAvailableInfo(tourId);

				return {
					tourId: String(tourId),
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
		// @ts-expect-error TS(7005): Variable 'availableVariants' implicitly has an 'any[]... Remove this comment to see the full error message
		return availableVariants
			?.concat(unavailableVariants)
			?.sort(variantSortingLogic as any);
	};

	// Sorting Logic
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
				const { price: priceOfA }: any = getPriceTag(
					a.inventory,
					currency,
				);
				const { price: priceOfB }: any = getPriceTag(
					b.inventory,
					currency,
				);
				// if same price then sort according to start time
				if (priceOfA === priceOfB) {
					const aStartTime = a.scheduleInventory?.startTime;
					const bStartTime = b.scheduleInventory?.startTime;

					if (aStartTime < bStartTime) {
						return -1;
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
					const { price: priceOfA = 0 }: any =
						getPriceTag(a.inventory, currency) ?? {};
					const { price: priceOfB = 0 }: any =
						getPriceTag(b.inventory, currency) ?? {};

					return priceOfA - priceOfB;
				}
			}
		}
	};

	const sortedVariantList = getVariantList(pricing, selectedDate);

	return { sortedVariantList };
};
