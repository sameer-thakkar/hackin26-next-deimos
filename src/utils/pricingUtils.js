import { fromJS, List, Map } from 'immutable';
import { localDateTimetoJSDate } from './dateUtils';
import { isAffiliate as isAffiliateFromConciergeUtils } from './conciergeUtils';
import {
	AVAILABILITY_TYPE,
	INVENTORY_TYPE,
	PROFILE_TYPE,
} from 'Constants/constants';
import PriceTag from 'Models/priceTag';
import { EN } from 'Static/labels/english';
import { strings } from 'Constants/strings';
import { formatPrice } from './gen';
import {
	isSelfCreditProduct as isSelfCreditProductfromProductUtils,
	isGiftCreditProduct as isGiftCreditProductfromProductUtils,
} from './productUtils';

export const getAvailableDates = pricing => {
	const inventoryList = pricing.get('inventoryList');
	return inventoryList
		.map(inventory => inventory.get('startDate'))
		.toOrderedSet();
};

export const getDistinctTimes = (inventories, timingDetails) => {
	const { date, tourId } = timingDetails;
	const pushIfDistinct = (distinctTimes, time) => {
		if (distinctTimes.indexOf(time) === -1) {
			distinctTimes.push(time);
		}
		return distinctTimes;
	};
	return new List(
		inventories
			.filter(inv => (date ? inv.get('startDate') === date : true))
			.filter(inv => (tourId ? inv.get('tourId') === tourId : true))
			.map(inv => inv.get('startTime'))
			.sort(
				(a, b) =>
					localDateTimetoJSDate('2001-01-01', a) -
					localDateTimetoJSDate('2001-01-01', b),
			)
			.reduce(pushIfDistinct, []),
	);
};

export const getTour = (pricing, tourId) => {
	return pricing.get('tours').find(tour => tour.get('id') === tourId);
};

export const isTourFixedStart = (pricing, tourId) => {
	const inventoryType = getTour(pricing, tourId).get('inventoryType');
	return (
		inventoryType === INVENTORY_TYPE.FIXED_START_FIXED_DURATION ||
		inventoryType === INVENTORY_TYPE.FIXED_START_FLEXIBLE_DURATION
	);
};

export const filterInventoriesByDate = (inventories, date) => {
	return inventories.filter(x => x.get('startDate') === date);
};

export const filterInventoriesByTime = (pricing, inventories, time) => {
	return inventories.filter(
		x =>
			!isTourFixedStart(pricing, x.get('tourId')) ||
			x.get('startTime') === time,
	);
};

export const filterInventoriesByTourId = (inventories, tourId) => {
	return inventories.filter(x => x.get('tourId') === tourId);
};

export const getInventoriesForTuple = ({ date, time, tourId }, pricing) => {
	let inventories = pricing.get('inventoryList');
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
	if (inventories.size === 0) {
		return null;
	}
	return inventories;
};

export const getInventoryWithMinPrice = inventories => {
	return inventories.minBy(x =>
		getListingPriceFromPriceProfile(x.get('finalPriceProfile')),
	);
};

export const getAvailableInventory = (tourDetails, pricing) => {
	const { date, time, tourId } = tourDetails;
	const filteredInventories = pricing
		.get('inventoryList')
		.filter(inv => !tourId || inv.get('tourId') === tourId)
		.filter(inv => !date || inv.get('startDate') === date)
		.filter(inv => {
			return (
				!time ||
				!isTourFixedStart(pricing, inv.get('tourId')) ||
				inv.get('startTime') === time
			);
		});
	if (filteredInventories.size > 0) {
		return filteredInventories.first();
	}
	return null;
};

export const getMinMaxPax = (
	inventory,
	pricing,
	cookies,
	product,
	variantId,
) => {
	const { tourId, availability, remaining } = inventory;
	const tour = getTour(pricing, tourId);
	let { minPax } = tour;

	const isAffiliate = isAffiliateFromConciergeUtils(cookies);
	let maxPax = isAffiliate
		? Math.max(minPax + 29, minPax * 2)
		: Math.max(minPax + 19, minPax * 2);
	if (availability === AVAILABILITY_TYPE.LIMITED) {
		maxPax = Math.min(maxPax, remaining);
	}

	// NOTE: 10 is the default max-pax in suppliers
	if (tour.get('maxPax') && tour.get('maxPax') < 20) {
		maxPax = Math.min(maxPax, tour.get('maxPax'));
	}
	if (product && variantId) {
		const { variants } = product;
		if (variants.size > 0) {
			let productTags = [];
			const filteredProductTags = variants
				.filter(variant => variant.get('id') === variantId)
				.getIn([0, 'tags']);
			if (filteredProductTags) {
				productTags = filteredProductTags.toJS();
			}
			const isSelfCreditProduct = isSelfCreditProductfromProductUtils(
				productTags,
			);
			const isGiftCreditProduct = isGiftCreditProductfromProductUtils(
				productTags,
			);
			if (isSelfCreditProduct || isGiftCreditProduct) {
				maxPax = Number.MAX_SAFE_INTEGER;
				minPax = 0;
			}
		}
	}
	return { minPax, maxPax };
};

export const getMinPax = (inventory, pricing) => {
	const { tourId } = inventory;
	const tour = getTour(pricing, tourId);
	const { minPax } = tour;
	return minPax;
};

export const getPeopleSelectionsFromProduct = (inventory, pricing) => {
	const priceProfileFromInventory = inventory.get('finalPriceProfile');
	let selectionMap = new Map({});
	let groupSize = 0;
	for (const person of priceProfileFromInventory.get('persons')) {
		selectionMap = selectionMap.set(person.get('type').toUpperCase(), 0);
	}

	const minPax = getMinPax(inventory, pricing);
	if (priceProfileFromInventory.get('type') === PROFILE_TYPE.PER_PERSON) {
		const firstKey = selectionMap.keySeq().first();
		selectionMap = selectionMap.set(firstKey, minPax);
	} else if (
		priceProfileFromInventory.get('type') === PROFILE_TYPE.PER_GROUP
	) {
		groupSize = minPax;
	}

	return { selectionMap, groupSize };
};

export const getListingPriceFromPriceProfile = priceProfile => {
	if (priceProfile.get('type') === PROFILE_TYPE.PER_PERSON) {
		return priceProfile.get('persons').first().get('price');
	}
	return priceProfile.get('groups').first().get('price');
};

export const getListingPriceFromInventory = inventory => {
	if (!inventory) return null;
	return getListingPriceFromPriceProfile(inventory.get('finalPriceProfile'));
};

export const getPriceTag = (inventory, priceProfileMap, currency) => {
	if (!inventory) return null;
	const priceProfile = inventory.get('finalPriceProfile');
	const originalPriceProfile = priceProfileMap.get(
		String(inventory.get('originalPriceProfileId')),
	);
	const price = getListingPriceFromPriceProfile(priceProfile);
	const originalPrice = getListingPriceFromPriceProfile(originalPriceProfile);
	const discount = originalPrice > price ? originalPrice - price : 0;
	const discountInPercent = discount ? (discount / originalPrice) * 100 : 0;
	return new PriceTag(
		fromJS({
			price,
			originalPrice,
			discount,
			discountInPercent,
			currency,
		}),
	);
};

export const getMinPriceTag = (inventories, priceProfileMap, currency) => {
	if (!inventories || inventories.size === 0) return null;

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
		const timeSlot = inventory.get('startTime');
		structuredTimeSlots.push({
			timeSlot,
			availability: true,
			netPrice: formatPrice(price, currency),
			originalPrice: formatPrice(originalPrice, currency),
			boosters: isSeatMap ? boostersTextSeatmap : boostersText,
		});
	});
	return fromJS(structuredTimeSlots)
		.groupBy(x => x.get('timeSlot'))
		.toJS();
};

export const getPaxPriceDetails = (selectionMap, finalPriceProfile) => {
	const paxPriceDetails = [];
	Object.keys(selectionMap.toJS()).forEach(pax => {
		let pricePerPax = null;
		finalPriceProfile.get('persons').forEach(paxDetails => {
			if (paxDetails.get('type') === pax) {
				pricePerPax = paxDetails.get('price');
			}
		});
		paxPriceDetails.push({
			type: pax,
			price: pricePerPax,
			count: selectionMap.get(pax),
		});
	});
	return paxPriceDetails;
};
