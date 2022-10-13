import moment from 'moment';
import groupBy from 'lodash.groupby';
import {
	checkIfDateInBetweenDateRange,
	localDateTimetoJSDate,
} from './dateUtils';
import {
	AVAILABILITY_TYPE,
	INVENTORY_TYPE,
	PRICE_FETCH_STATUS,
	PRICE_RANGE_DELIMETER,
	PROFILE_TYPE,
} from 'Constants/constants';
import { EN } from 'Static/labels/english';
import { strings } from 'Constants/strings';
import { formatPrice } from './gen';
import fetchWrapper from './fetchWrapper';
import { getBaseUrl } from './urlUtils';
import { log } from './logUtils';
import { isSeatmap } from 'Utils/bookingFlowUtils';

export const getAvailableDates = pricing => {
	const availabilities = pricing?.availabilities;
	return availabilities?.map(inventory => inventory?.startDate);
};

export const getDistinctTimes = (inventories, timingDetails) => {
	const { date, tourId } = timingDetails;
	const pushIfDistinct = (distinctTimes, time) => {
		if (distinctTimes.indexOf(time) === -1) {
			distinctTimes.push(time);
		}
		return distinctTimes;
	};
	return inventories
		.filter(inv => (date ? inv?.startDate === date : true))
		.filter(inv => (tourId ? inv?.tourId === tourId : true))
		.map(inv => inv?.startTime)
		.sort(
			(a, b) =>
				localDateTimetoJSDate('2001-01-01', a) -
				localDateTimetoJSDate('2001-01-01', b),
		)
		.reduce(pushIfDistinct, []);
};

/**
 * @namespace
 * @property {string} selectedDate date for which week range is required
 * @property {Array} sortedInventoryDates [null] - optional, array of already fetched inventory dates from state
 * @returns {*} selected dates start of week as fromDate & end of week as toDate
 */
export const getDateWeekRange = ({
	selectedDate,
	sortedInventoryDates = null,
}) => {
	if (!selectedDate) return {};
	const date = moment(selectedDate);
	let startOffset = 2; // Horizontal Date List shows 2 previous dates.
	let endOffset = 7;

	if (sortedInventoryDates) {
		const checkIfDateCollide = date =>
			sortedInventoryDates.indexOf(date.format('YYYY-MM-DD')) > -1;

		// Ensures selected range doesnt collide with existing inventory
		let isStartColliding, isEndColliding;
		do {
			const iteratorDate = moment(selectedDate);
			let iteratorStartRange = moment(
				iteratorDate.subtract(startOffset, 'd'),
			);
			let iteratorEndRange = moment(iteratorDate.add(endOffset, 'd'));
			isStartColliding = checkIfDateCollide(iteratorStartRange);
			isEndColliding = checkIfDateCollide(iteratorEndRange);

			const areAdjacentDate = iteratorStartRange
				.clone()
				.add(1, 'd')
				.isSame(iteratorEndRange); // (01/01/2022, 02/01/2022)

			if (areAdjacentDate) {
				// Since API is Not Inclusive of Start/End Date.
				startOffset = 1;
				endOffset = 1;
				break;
			}

			if (isStartColliding) startOffset--;
			if (isEndColliding) endOffset--;
		} while (isStartColliding || isEndColliding);
	}

	let distinctFromDate = moment(date.subtract(startOffset, 'd'));
	let distinctToDate = moment(date.add(endOffset, 'd'));

	if (distinctFromDate.isSame(selectedDate))
		// since API is not inclusive
		distinctFromDate.subtract(1, 'd');

	if (distinctToDate.isSame(selectedDate))
		// since API is not inclusive
		distinctToDate.add(1, 'd');

	if (!distinctFromDate.isValid() || !distinctToDate.isValid()) return {};

	return {
		fromDate: distinctFromDate?.locale('en')?.format('YYYY-MM-DD'),
		toDate: distinctToDate?.locale('en')?.format('YYYY-MM-DD'),
	};
};

export const getTour = (pricing, tourId) =>
	pricing?.tours.find(tour => tour?.id === tourId);

export const isTourFixedStart = (pricing, tourId) => {
	const inventoryType = getTour(pricing, tourId)?.inventoryType;
	return (
		inventoryType === INVENTORY_TYPE.FIXED_START_FIXED_DURATION ||
		inventoryType === INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION
	);
};

export const filterInventoriesByDate = (inventories, date) => {
	return inventories.filter(x => x?.startDate === date);
};

export const filterInventoriesByTime = (pricing, inventories, time) => {
	return inventories.filter(
		x => !isTourFixedStart(pricing, x?.tourId) || x?.startTime === time,
	);
};

export const filterInventoriesByTourId = (inventories, tourId) => {
	return inventories.filter(x => x?.tourId === tourId);
};

export const getInventoriesForTuple = (
	{ date = null, time = null, tourId = null },
	pricing,
) => {
	let inventories = pricing?.availabilities;
	inventories =
		tourId !== null
			? filterInventoriesByTourId(inventories, tourId)
			: inventories;
	inventories =
		date !== null
			? filterInventoriesByDate(inventories, date)
			: inventories;
	inventories =
		time !== null
			? filterInventoriesByTime(pricing, inventories, time)
			: inventories;
	if (inventories.length === 0) {
		return null;
	}
	return inventories;
};

export const getInventoryWithMinPrice = inventories => {
	const priceOf = inventory => {
		if (!inventory?.priceProfile) return Number.MAX_SAFE_INTEGER;
		return getListingPriceFromPriceProfile(inventory?.priceProfile);
	};

	return inventories.reduce((current, prev) => {
		return priceOf(current?.priceProfile) < priceOf(prev?.priceProfile)
			? current
			: prev;
	}, {});
};

export const getAvailableInventory = (tourDetails, pricing) => {
	const { date, time, tourId } = tourDetails;
	let filteredInventories = pricing?.availabilities
		.filter(inv => !tourId || inv?.tourId === tourId)
		.filter(inv => !date || inv?.startDate === date)
		.filter(inv => {
			return (
				!time ||
				!isTourFixedStart(pricing, inv?.tourId) ||
				inv?.startTime === time
			);
		});
	if (filteredInventories.length > 0) {
		let finalAvailableInventory = filteredInventories?.[0];
		// In case more than 1 `flexible start` invs are present in array, select the one with the correct time
		if (time && filteredInventories.length > 1) {
			filteredInventories = filteredInventories.filter(
				inv => inv?.startTime === time,
			);
			finalAvailableInventory = filteredInventories?.[0];
		}
		return finalAvailableInventory;
	}
	return null;
};

export const validatePaxSelections = ({
	selectionMap,
	paxAvailability,
	paxValidation,
	isCombo,
	tour,
}) => {
	if (isCombo) return { isValid: true }; // For Combo Pax Selection Validation Takes Place at Select Screen.
	const { maxPax: tourMaxPax } = tour ?? {};
	let totalPaxCount = 0;

	for (const [paxType, paxSelectionCount] of Object.entries(selectionMap)) {
		const paxGroup = paxAvailability?.find(paxGroup =>
			paxGroup?.paxTypes.includes(paxType),
		);
		const { maxPax, minPax } = paxValidation?.[paxType] || {};
		const { availability, remaining, paxTypes } = paxGroup || {};
		totalPaxCount += paxSelectionCount;
		if (paxSelectionCount < minPax) {
			return {
				isValid: false,
				invalidPaxDetails: { ...paxValidation[paxType] },
				insufficientPaxCount: true,
			};
		}

		if (availability === AVAILABILITY_TYPE.LIMITED) {
			const selectionSum = paxTypes.reduce(
				(accSum, localPaxType) =>
					accSum + (selectionMap[localPaxType] ?? 0),
				0,
			);
			const finalMaxPax = Math.min(remaining, maxPax, tourMaxPax);

			if (selectionSum > finalMaxPax)
				return {
					isValid: false,
					invalidPaxDetails: {
						...paxValidation[paxType],
						maxPax: finalMaxPax,
					},
				};
		}

		if (
			availability === AVAILABILITY_TYPE.UNLIMITED &&
			totalPaxCount > tourMaxPax
		)
			return {
				isValid: false,
				invalidPaxDetails: { ...paxValidation[paxType] },
			};
	}

	return { isValid: true };
};

export const getMinPax = (inventory, pricing) => {
	const { tourId } = inventory;
	const tour = getTour(pricing, tourId);
	return tour?.minPax || 1;
};

export const getPeopleSelectionsFromProduct = (inventory, pricing) => {
	let groupSize = 0,
		selectionMap = {};
	const tourMinPax = getMinPax(inventory, pricing);
	const { priceProfile, paxValidation } = inventory;
	const { priceProfileType, groups } = priceProfile;
	if (priceProfileType === PROFILE_TYPE.PER_PERSON) {
		selectionMap = Object.entries(paxValidation).reduce(
			(acc, [paxType, thisPaxValidation], index) => {
				const isFirstKey = index === 0;
				const { minPax } = thisPaxValidation || { minPax: 0 };
				return {
					...acc,
					[paxType?.toUpperCase()]:
						isFirstKey && minPax === 0 ? 1 : minPax,
				};
			},
			{},
		);
	}

	if (priceProfileType === PROFILE_TYPE.PER_GROUP) {
		groupSize = groups?.[0]?.people ?? tourMinPax;
	}

	return { selectionMap, groupSize };
};

export const getListingPriceFromPriceProfile = priceProfile => {
	const { priceProfileType, persons, groups } = priceProfile;

	if (priceProfileType === PROFILE_TYPE.PER_PERSON) {
		return persons?.[0]?.listingPrice;
	}
	return groups?.[0]?.listingPrice;
};

export const getOriginalPriceFromAvailablePrices = priceProfile => {
	if (priceProfile?.priceProfileType === PROFILE_TYPE.PER_PERSON) {
		return priceProfile?.persons?.[0]?.retailPrice;
	}
	return priceProfile?.groups?.[0]?.retailPrice;
};

export const getListingPriceFromInventory = inventory => {
	if (!inventory) return null;
	return getListingPriceFromPriceProfile(inventory?.priceProfile);
};

export const getPriceTag = (inventory, currency) => {
	if (!inventory) return null;
	const { priceProfile } = inventory;
	const listingPrice = getListingPriceFromPriceProfile(priceProfile);
	const originalPrice = getOriginalPriceFromAvailablePrices(priceProfile);
	const discount =
		originalPrice > listingPrice ? originalPrice - listingPrice : 0;
	const discountInPercent = discount ? (discount / originalPrice) * 100 : 0;
	return {
		price: listingPrice,
		originalPrice,
		discount,
		discountInPercent,
		currency,
	};
};

export const getListingPrice = (
	inventory,
	currency,
	hasOtherPrices = false,
) => {
	if (!currency) return null;
	const priceTag = getPriceTag(inventory, currency);
	if (!priceTag) return null;
	const {
		price: finalPrice,
		originalPrice,
		discount,
		discountInPercent,
		currency: { code: currencyCode },
	} = priceTag;
	return {
		finalPrice,
		originalPrice,
		discount,
		discountInPercent,
		currencyCode,
		otherPricesExist: hasOtherPrices,
	};
};

export const getMinPriceTag = ({ inventories, currency }) => {
	if (!inventories || inventories.length === 0) return null;

	const minPriceInventory = getInventoryWithMinPrice(inventories);
	return getPriceTag(minPriceInventory, currency);
};

export const getStructuredTimeList = (timeSlots, pricing, isSeatMap) => {
	const { currency } = pricing;
	const structuredTimeSlots = [];
	timeSlots.forEach(inventory => {
		const { price, originalPrice } = getPriceTag(inventory, currency);
		const { availability, remaining } = inventory;
		const isBoosters =
			availability === AVAILABILITY_TYPE.LIMITED &&
			remaining < 10 &&
			remaining > 0;
		let boostersTextSeatmap = null;
		let boostersText = null;
		if (isBoosters) {
			boostersTextSeatmap = EN.VPVI_SELLING_FAST;
			boostersText =
				remaining === 1
					? EN.VPVI_TICKET_LEFT
					: strings.formatString(EN.VPVI_TICKETS_LEFT, remaining);
		}
		const timeSlot = inventory?.startTime;
		structuredTimeSlots.push({
			timeSlot,
			availability: true,
			netPrice: formatPrice(price, currency),
			originalPrice: formatPrice(originalPrice, currency),
			boosters: isSeatMap ? boostersTextSeatmap : boostersText,
		});
	});
	return groupBy(structuredTimeSlots, 'timeSlot');
};

export const getPaxPriceDetails = (selectionMap, finalPriceProfile) => {
	const paxPriceDetails = [];
	Object.keys(selectionMap).forEach(pax => {
		let pricePerPax = null;
		finalPriceProfile?.persons.forEach(paxDetails => {
			if (paxDetails?.type === pax) {
				pricePerPax = paxDetails?.listingPrice;
			}
		});
		paxPriceDetails.push({
			type: pax,
			price: pricePerPax,
			count: selectionMap?.[pax],
		});
	});
	return paxPriceDetails;
};

export const doesTourHaveSingleTimeSlot = (invMap, tourId) =>
	invMap?.[tourId] &&
	Object.values(invMap?.[tourId])?.every(invList => invList.length === 1);

export const doesTourDateHaveSingleTimeSlot = (invMap, tourId, tourDate) =>
	tourDate
		? Object.values(invMap?.[tourId]?.[tourDate])?.every(invList => {
				return invList.length === 1;
		  })
		: false;

export const getClientCurrency = pricing => pricing?.currency?.code;

export const getCurrencyToUSDConversionRate = async currencyCode => {
	try {
		const response = await fetchWrapper(
			`${getBaseUrl()}/api/v1/currency/convert?from-currency=${currencyCode}&to-currency=USD`,
		);
		const data = await response.json();

		return data.conversionRate;
	} catch (error) {
		log('Failed to get USD to currency conversion rate');
	}
};

export const getPriceStoreStatus = state => {
	return state?.pricingStore?.status;
};

export const getPriceFetchingStatusForDate = ({ status, date, productId }) => {
	const dateRangeEntries = Object.entries(status?.isFetching ?? {}).filter(
		([key]) => key?.includes(`${productId}${PRICE_RANGE_DELIMETER}`),
	);
	let fetchStatus = PRICE_FETCH_STATUS.NOT_FETCHED;

	dateRangeEntries?.forEach(([key, isFetching]) => {
		const [_productId, startDate, endDate] =
			key?.split?.(PRICE_RANGE_DELIMETER) ?? [];

		if (
			checkIfDateInBetweenDateRange({
				date,
				startDate,
				endDate,
			})
		)
			fetchStatus = isFetching
				? PRICE_FETCH_STATUS.IN_PROGRESS
				: PRICE_FETCH_STATUS.COMPLETE;
	});

	return fetchStatus;
};

export const getMinMaxPaxForPaxType = ({
	paxAvailability,
	paxValidation,
	selectionMap = {},
	paxType: currentPaxType,
	tour,
}) => {
	const { minPax: tourMinPax, maxPax: tourMaxPax } = tour;
	const paxAvailabilityGroup = paxAvailability.find(paxGroup =>
		paxGroup.paxTypes.includes(currentPaxType),
	);
	const { availability, remaining, paxTypes } = paxAvailabilityGroup || {};
	const { minPax, maxPax } = paxValidation?.[currentPaxType] || {};
	let finalMaxPax = 0,
		finalMinPax = 0;

	const selectionTuples = Object.entries(selectionMap);
	const currentTotalPaxSelection = selectionTuples.reduce(
		(accumulatedSum, [selectionPaxType, paxCount]) =>
			accumulatedSum +
			(selectionPaxType !== currentPaxType ? paxCount : 0), // Doesnt Include currentPaxType in the sum.
		0,
	);

	const tourRemainingMaxPax = tourMaxPax - currentTotalPaxSelection;
	const tourRemainingMinPax = tourMinPax - currentTotalPaxSelection;

	finalMinPax = Math.max(tourRemainingMinPax, minPax);
	finalMaxPax = Math.min(tourMaxPax, maxPax, tourRemainingMaxPax);

	if (availability === AVAILABILITY_TYPE.LIMITED) {
		// Different Sum, since each paxAvailability group can have its own remaining value.
		const currentGroupedSelectionSum = selectionTuples.reduce(
			(accumulatedSum, [selectionPaxType, paxCount]) =>
				selectionPaxType !== currentPaxType && // Doesnt Include currentPaxType in the sum.
				paxTypes?.includes(selectionPaxType)
					? accumulatedSum + paxCount
					: accumulatedSum,
			0,
		);
		const remainingMaxPax = remaining - currentGroupedSelectionSum;
		finalMaxPax = Math.min(finalMaxPax, remainingMaxPax);
	}

	return {
		maxPax: finalMaxPax,
		minPax: finalMinPax,
	};
};
