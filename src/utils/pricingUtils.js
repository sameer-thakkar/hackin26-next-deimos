import groupBy from 'lodash.groupby';
import { localDateTimetoJSDate } from './dateUtils';
import { isAffiliate as isAffiliateFromConciergeUtils } from './conciergeUtils';
import {
	AVAILABILITY_TYPE,
	INVENTORY_TYPE,
	PROFILE_TYPE,
} from 'Constants/constants';
import { EN } from 'Static/labels/english';
import { strings } from 'Constants/strings';
import { formatPrice } from './gen';
import fetchWrapper from './fetchWrapper';
import { getBaseUrl } from './urlUtils';
import { log } from './logUtils';

export const getAvailableDates = pricing => {
	const inventoryList = pricing?.inventoryList;
	return inventoryList?.map(inventory => inventory?.startDate);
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

export const getInventoriesForTuple = ({ date, time, tourId }, pricing) => {
	let inventories = pricing?.inventoryList;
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
	return inventories.reduce((current, prev) => {
		return getListingPriceFromPriceProfile(current?.finalPriceProfile) <
			getListingPriceFromPriceProfile(prev?.finalPriceProfile)
			? current
			: prev;
	}, {});
};

export const getAvailableInventory = (tourDetails, pricing) => {
	const { date, time, tourId } = tourDetails;
	let filteredInventories = pricing?.inventoryList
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

export const getMinMaxPax = (inventory, pricing, cookies) => {
	const { tourId: invTourId, availability, remaining } = inventory;
	const tour = getTour(pricing, invTourId);
	let minPax = getMinPax(inventory, pricing);

	const isAffiliate = isAffiliateFromConciergeUtils(cookies);
	let maxPax = isAffiliate
		? Math.max(minPax + 29, minPax * 2)
		: Math.max(minPax + 19, minPax * 2);
	if (availability === AVAILABILITY_TYPE.LIMITED) {
		maxPax = Math.min(maxPax, remaining);
	}

	// NOTE: 10 is the default max-pax in suppliers
	if (tour?.maxPax && tour?.maxPax < 20) {
		maxPax = Math.min(maxPax, tour?.maxPax);
	}

	return { minPax, maxPax };
};

export const getMinPax = (inventory, pricing) => {
	const { tourId } = inventory;
	const tour = getTour(pricing, tourId);
	return tour?.minPax || 1;
};

export const getPeopleSelectionsFromProduct = (inventory, pricing) => {
	const priceProfileFromInventory = inventory?.finalPriceProfile;
	let selectionMap = {};
	let groupSize = 0;
	for (const person of priceProfileFromInventory?.persons) {
		selectionMap = {
			...selectionMap,
			[person?.type.toUpperCase()]: 0,
		};
	}

	const minPax = getMinPax(inventory, pricing);
	if (priceProfileFromInventory?.type === PROFILE_TYPE.PER_PERSON) {
		const firstKey = Object.keys(selectionMap)?.[0];
		selectionMap = {
			...selectionMap,
			[firstKey]: minPax,
		};
	} else if (priceProfileFromInventory?.type === PROFILE_TYPE.PER_GROUP) {
		groupSize = priceProfileFromInventory?.groups?.[0]?.people || minPax;
	}

	return { selectionMap, groupSize };
};

export const getListingPriceFromPriceProfile = priceProfile => {
	if (priceProfile?.type === PROFILE_TYPE.PER_PERSON) {
		return priceProfile?.persons?.[0]?.price;
	}
	return priceProfile?.groups?.[0]?.price;
};

export const getListingPriceFromInventory = inventory => {
	if (!inventory) return null;
	return getListingPriceFromPriceProfile(inventory?.finalPriceProfile);
};

export const getPriceTag = (inventory, priceProfileMap, currency) => {
	if (!inventory) return null;
	const priceProfile = inventory?.finalPriceProfile;
	const originalPriceProfile =
		priceProfileMap?.[String(inventory?.originalPriceProfileId)];
	const price = getListingPriceFromPriceProfile(priceProfile);
	const originalPrice = getListingPriceFromPriceProfile(originalPriceProfile);
	const discount = originalPrice > price ? originalPrice - price : 0;
	const discountInPercent = discount ? (discount / originalPrice) * 100 : 0;
	return {
		price,
		originalPrice,
		discount,
		discountInPercent,
		currency,
	};
};

export const getListingPrice = (
	inventory,
	priceProfileMap,
	currency,
	hasOtherPrices = false,
) => {
	if (!currency) return null;
	const priceTag = getPriceTag(inventory, priceProfileMap, currency);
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

export const getMinPriceTag = (inventories, priceProfileMap, currency) => {
	if (!inventories || inventories.length === 0) return null;

	const minPriceInventory = getInventoryWithMinPrice(inventories);
	return getPriceTag(minPriceInventory, priceProfileMap, currency);
};

export const getStructuredTimeList = (timeSlots, pricing, isSeatMap) => {
	const { currency, priceProfileMap } = pricing;
	const structuredTimeSlots = [];
	timeSlots.forEach(inventory => {
		const { price, originalPrice } = getPriceTag(
			inventory,
			priceProfileMap,
			currency,
		);
		const { availability, remaining } = inventory;
		const isBoosters =
			availability === 'LIMITED' && remaining < 10 && remaining > 0;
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
				pricePerPax = paxDetails?.price;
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
	Object.values(invMap?.[tourId])?.every(invList => invList.length === 1);

export const doesTourDateHaveSingleTimeSlot = (invMap, tourId, tourDate) =>
	tourDate
		? Object.values(invMap?.[tourId]?.[tourDate])?.every(
				invList => invList.length === 1,
		  )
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
