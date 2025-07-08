import type { QueryFunction, UseQueryOptions } from '@tanstack/react-query';
import type { Dayjs } from 'dayjs';
import dayjs, { extend as dayJsExtend } from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import cookie from 'nookies';
import type { Dispatch } from 'redux';

import { checkValidRecommendations } from 'Containers/mobile/crossSell/recommendationsPage/hooks/useBulkCalendar';

import { notify } from 'Components/common/notify';

import { ENDPOINTS } from 'Utils/apiEndpoints';
import { concatenateWith } from 'Utils/arrayUtils';
import { addDurationToDate } from 'Utils/dateUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { getTour } from 'Utils/pricingUtils';

import { setAPIServerAPIStatus } from 'Actions/serverStatus';
import type { PaxTypes } from 'ReduxTypes/paxStore';

import { COOKIE, PROFILE_TYPE, TIME } from 'Constants/constants';
import { EXPERIMENT_NAMES } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import type {
	IPersons,
	IPriceProfile,
	MCartStore,
	MCrossSellRecommendations,
} from './types';

dayJsExtend(isBetween);

export const STANDARD_DAYJS_DATE_FORMAT = 'YYYY-MM-DD';

/**
 * Constructs a URL for fetching cart recommendations.
 *
 * @param {Object} params - The parameters for the URL construction.
 * @param {string} params.hostName - The hostname for the URL. Can be undefined.
 * @param {string} params.tourGroupParam - The tour group parameter for the URL.
 * @param {string} params.currencyParam - The currency parameter for the URL.
 * @param {string} params.languageParam - The language parameter for the URL.
 * @param {string} params.locationParam - The location parameter for the URL.
 * @returns {string} - The complete URL for the fetch call.
 */
export const getFormattedCartRecommendationUrl = ({
	hostName,
	tourGroupParam,
	currencyParam,
	languageParam,
	locationParam,
}: {
	hostName: string | undefined;
	tourGroupParam: string;
	currencyParam: string;
	languageParam: string;
	locationParam: string;
}) => {
	const fetchUrl = `${hostName}${ENDPOINTS.CART_RECOMMENDATIONS}${tourGroupParam}${currencyParam}${languageParam}${locationParam}`;
	return fetchUrl;
};

/**
 * Checks if all keys in the keys array are present in the object.
 *
 * @param {Record<string, any>} obj - The object to check.
 * @param {Array<number>} keys - The array of keys to check for presence in the object.
 * @returns {boolean} - Returns true if all keys are present, otherwise false.
 */
function checkAllTGIDCalendarInventory(
	obj: Record<string, any>,
	keys: Array<number | string>,
): boolean {
	return keys.every(key => key in obj);
}

/**
 * Filters the object based on the provided keys.
 *
 * @param {Object} obj - The object to filter.
 * @param {Array} keys - The array of keys to filter the object by.
 * @returns {Object|null} - Returns a new object with the filtered key-value pairs, or null if any key is not present.
 */
export const getRelevantCalendarInventories = (
	tourGroupIds: Array<string | number>,
	calendarInventoriesData: { [key: string | number]: any },
) => {
	if (!tourGroupIds || !calendarInventoriesData) {
		return null;
	}

	if (!checkAllTGIDCalendarInventory(calendarInventoriesData, tourGroupIds)) {
		return null;
	}

	let relevantInventories: { [key: string | number]: any } = {};

	tourGroupIds?.forEach(tgid => {
		if (tgid in calendarInventoriesData) {
			relevantInventories[tgid] = calendarInventoriesData[tgid];
		}
	});

	return relevantInventories;
};

/**
 * Calculates adjacent dates around a base date.
 *
 * @param {Dayjs} baseDate - The base date from which adjacent dates are calculated.
 * @param {number} daysBefore - Number of days before the base date to include in the calculation.
 * @param {number} daysAfter - Number of days after the base date to include in the calculation.
 * @returns {Dayjs[]} - Array of Dayjs objects representing adjacent dates.
 */
const calculateAdjacentDates = (
	baseDate: Dayjs,
	daysBefore: number,
	daysAfter: number,
): Dayjs[] => {
	const adjacentDates: Dayjs[] = [];
	for (let i = -daysBefore; i <= daysAfter; i++) {
		const date = dayjs(addDurationToDate(baseDate, i, 'day'));
		adjacentDates.push(date);
	}

	return adjacentDates;
};

/**
 * Checks if a date within +/- 2 days of the base date exists in the sorted array of dates.
 *
 * @param {string[]} sortedInventoryDates - Sorted array of dates in 'YYYY-MM-DD' format.
 * @param {string} baseExperienceDate - Base date to check around in 'YYYY-MM-DD' format.
 * @returns {boolean} - True if a date within +/- 2 days of the base date exists, false otherwise.
 */
export const isExperienceAvailableWithinTwoDays = (
	sortedInventoryDates: string[],
	baseExperienceDate: string,
): boolean => {
	if (
		!sortedInventoryDates ||
		sortedInventoryDates?.length === 0 ||
		!baseExperienceDate
	) {
		return false;
	}

	const formattedBaseExperienceDate = dayjs(baseExperienceDate, 'YYYY-MM-DD');
	const adjacentDates: dayjs.Dayjs[] = calculateAdjacentDates(
		formattedBaseExperienceDate,
		2,
		2,
	);
	const adjacentDateStrings: Set<string> = new Set(
		adjacentDates.map(date => date.format('YYYY-MM-DD')),
	);

	for (const date of sortedInventoryDates) {
		if (adjacentDateStrings.has(date)) {
			return true;
		}
	}

	return false;
};

/**
 * Filters out product items based on the availability of experience within +/- 2 days of the base selected experience date.
 *
 * @param {MCrossSellRecommendations.ICrossSellRecommendations | null} cartRecommendationsData - Cross-sell recommendations data.
 * @param {string} baseSelectedExperienceDate - Base selected experience date in 'YYYY-MM-DD' format.
 * @param {any} relevantCalendarInventories - Relevant calendar inventories data.
 * @returns {any[]} - Array of product items filtered based on availability within two days.
 */
export const filterOutAvailableProductsUsingBaseExperience = (
	cartRecommendationsData: MCrossSellRecommendations.ICrossSellRecommendations | null,
	baseSelectedExperienceDate: string,
	relevantCalendarInventories: any,
) => {
	if (
		!baseSelectedExperienceDate ||
		!cartRecommendationsData ||
		!checkValidRecommendations(cartRecommendationsData?.recommendations) ||
		Object.keys(relevantCalendarInventories ?? {})?.length === 0
	) {
		return [];
	}

	const productItems =
		cartRecommendationsData?.recommendations?.tourGroups[0]?.items;

	return productItems?.filter(item => {
		const { id } = item;
		const { sortedInventoryDates } = relevantCalendarInventories[id] ?? {};

		if (!sortedInventoryDates || sortedInventoryDates?.length === 0) {
			return false;
		}

		return isExperienceAvailableWithinTwoDays(
			sortedInventoryDates,
			baseSelectedExperienceDate,
		);
	});
};

/**
 * Generates the query parameter string for bulk calendar fetch URL containing tour group IDs.
 *
 * @param {Array<number | string>} tourGroupIds - Array of tour group IDs.
 * @returns {string} - Query parameter string formatted as '?tour-group-ids=<comma-separated-ids>'.
 */
export const getTourGroupParamForBulkCalendar = (
	tourGroupIds: Array<number | string>,
) => {
	if (!tourGroupIds || tourGroupIds?.length === 0) return '';

	/* this increases our cache-hit ratio per TGID per region */
	const sortedTourGroupIds = tourGroupIds?.sort();
	return `?tour-group-ids=${concatenateWith(sortedTourGroupIds)}`;
};

/**
 * Generates the complete fetch URL for bulk calendar data.
 *
 * @param {object} params - Parameters for constructing the fetch URL.
 * @param {string | undefined} params.hostName - Host name or base URL.
 * @param {string} params.tourGroupIdsParam - Tour group IDs query parameter.
 * @param {string} params.fromDateParam - From date query parameter.
 * @param {string} params.toDateParam - To date query parameter.
 * @returns {string} - Complete fetch URL for bulk calendar data.
 */
export const getFormattedBulkCalendarFetchUrl = ({
	hostName,
	tourGroupIdsParam,
	fromDateParam,
	toDateParam,
	currencyParam,
}: {
	hostName: string | undefined;
	tourGroupIdsParam: string;
	fromDateParam: string;
	toDateParam: string;
	currencyParam: string;
}) => {
	const fetchUrl = `${hostName}${ENDPOINTS.BULK_CALENDAR}${tourGroupIdsParam}${fromDateParam}${toDateParam}${currencyParam}`;
	return fetchUrl;
};

/**
 * Checks if the given object is empty.
 *
 * @param {object} [obj={}] - The object to check.
 * @returns {boolean} True if the object is empty, false otherwise.
 */
export const checkIsEmptyObject = (obj = {}) => Object.keys(obj)?.length === 0;

/**
 * Finds the closest available date to the base experience selected date.
 *
 * This function searches for the closest available date in the `inventoryDates`
 * array relative to the given `baseExperienceSelectedDate`. It first checks
 * if the base date is in the inventory. If not, it looks for the closest dates
 * within a range of two days before and after the base date. If no close dates
 * are found, it returns the earliest date in the inventory.
 *
 * @param {string[]} inventoryDates - An array of available dates in the inventory, formatted as strings in 'YYYY-MM-DD' format.
 * @param {string} baseExperienceSelectedDate - The base date selected for the experience, formatted as a string in 'YYYY-MM-DD' format.
 * @returns {string} The closest available date in the inventory, formatted as a string in 'YYYY-MM-DD' format.
 *
 */
export const calculateClosestAvailableDate = (
	baseExperienceSelectedDate: string,
	sortedInventoryDates: Array<string>,
) => {
	if (sortedInventoryDates.includes(baseExperienceSelectedDate)) {
		return baseExperienceSelectedDate;
	}

	const baseDate = dayjs(baseExperienceSelectedDate);

	/* we want to check the dates for these indices */
	const dateOffsets = [1, 2, -1, -2];

	// Check dates within the range of offsets
	for (const offset of dateOffsets) {
		const candidateDate = baseDate
			.add(offset, 'day')
			.format(STANDARD_DAYJS_DATE_FORMAT);
		if (sortedInventoryDates.includes(candidateDate)) {
			return candidateDate;
		}
	}

	// If no close dates are found, return the first date in the inventoryDates
	return dayjs(sortedInventoryDates[0]).format(STANDARD_DAYJS_DATE_FORMAT);
};

/**
 * Generates a  pax string based on group size, price profile, pax validation, and selection map.
 *
 * @param {MCartStore.ISingularCartSelection['groupSize']} - The size of the group.
 * @param {IPriceProfile} params.priceProfile - The price profile object containing price profile type and persons.
 * @param params.paxValidation - Validation information for different passenger types.
 * @param params.selectionMap - A map containing selected passenger types and their counts.
 * @returns {string} The formatted pax string or null if priceProfile is not provided.
 */
export const getFormattedPaxString = ({
	groupSize = 0,
	priceProfile,
	paxValidation,
	selectionMap,
	paxTypes,
}: {
	groupSize: MCartStore.ISingularCartSelection['groupSize'];
	priceProfile: IPriceProfile;
	paxValidation: any;
	selectionMap: { [key: string]: any };
	paxTypes?: PaxTypes;
}) => {
	if (!priceProfile) return null;

	const { priceProfileType, persons } = priceProfile;

	if (priceProfileType === PROFILE_TYPE.PER_PERSON) {
		const paxDetailsArray = persons
			?.filter(({ type }: IPersons) => Boolean(selectionMap?.[type]))
			?.map(({ type: paxType }: IPersons) => {
				const paxNum = selectionMap?.[paxType];

				const name =
					(Number(paxNum) > 1
						? paxTypes?.[paxType]?.displayNamePlural
						: paxTypes?.[paxType]?.displayName) ||
					paxValidation?.[paxType]?.displayName;

				return `${paxNum} ${name}`;
			});

		return paxDetailsArray?.length === 1
			? paxDetailsArray[0]
			: paxDetailsArray?.join(', ');
	}

	if (Number(groupSize) > 0) {
		return strings.formatString(strings.PPD_GROUP_SIZE, groupSize);
	}

	return '';
};

const BANNER_IMAGE_BASE_URL =
	'https://cdn-imgix.headout.com/assets/svg/cross-sell-cart-recomm';

export const getHeroBannerSVGUrl = (languageCode: string) => {
	if (!languageCode) {
		return `${BANNER_IMAGE_BASE_URL}/EN.svg`;
	}

	return `${BANNER_IMAGE_BASE_URL}/${languageCode?.toUpperCase()}.svg/`;
};

export const getMinMaxSelectedDate = (bookings: Record<number, any>) => {
	const sortedBookingDates = Object.values(bookings ?? {})
		.map(booking => booking?.selectedDate as string)
		.filter(Boolean)
		.sort();

	if (!sortedBookingDates || sortedBookingDates.length === 0)
		return { minSelectedDate: null, maxSelectedDate: null };

	return {
		minSelectedDate: sortedBookingDates[0],
		maxSelectedDate: sortedBookingDates[sortedBookingDates.length - 1],
	};
};

type QueryConfig<
	TQueryFnData = unknown,
	TError = unknown,
	TData = TQueryFnData,
> = {
	queryKey: string[];
	queryFn: QueryFunction<TQueryFnData>;
	enabled?: boolean;
	onSuccess?: (data: TData) => void;
	onError?: (error: TError) => void;
	onSettled?: (data: TData | undefined, error: TError | null) => void;
};

export const createQuery = <
	TQueryFnData = unknown,
	TError = unknown,
	TData = TQueryFnData,
>(
	config: QueryConfig<TQueryFnData, TError, TData>,
): UseQueryOptions<TQueryFnData, TError, TData> => {
	return {
		queryKey: config.queryKey,
		queryFn: config.queryFn,
		enabled: config.enabled,
		onSuccess: config.onSuccess,
		onError: config.onError,
		onSettled: config.onSettled,
		refetchOnWindowFocus: false,
		cacheTime: TIME.IN_HOURS,
		staleTime: TIME.IN_MINUTES,
		retry: 1,
	};
};

export const onAPIFetchError = (
	dispatch: Dispatch,
	error: { status: any },
	url: string,
) => {
	dispatch(setAPIServerAPIStatus(url, error?.status));
	notify.showNetworkError(error);
};

export const getCurrentCurrencyCode = (
	stateCurrencyCode: string,
	fallbackCurrencyCode: string,
) => {
	const cookies = cookie.get();
	const cookieCurrency = cookies[COOKIE.CURRENT_CURRENCY];
	const currencyCode =
		stateCurrencyCode || cookieCurrency || fallbackCurrencyCode;

	return currencyCode;
};

export const filterMissingTGIDsFromStore = (
	tgids: Array<number | string>,
	store: Record<string, any> | null = {},
): Array<string | number> =>
	tgids.filter(tgid => !store?.[String(tgid)] || !(String(tgid) in store));

export const getCumulativeGroupSize = (groupSize: number) => {
	return groupSize ?? 1;
};

export const getCumulativeSelectionMap = (
	selectionMap: Record<string, number> = {},
): number => {
	return Object.values(selectionMap).reduce(
		(total, count) => total + count,
		0,
	);
};

export const getCumulativeNumberOfGuests = ({
	groupSize = 0,
	priceProfile,
	selectionMap,
}: {
	groupSize: MCartStore.ISingularCartSelection['groupSize'];
	priceProfile: IPriceProfile;
	selectionMap: { [key: string]: any };
}) => {
	const isPerGroupProfile =
		priceProfile?.priceProfileType === PROFILE_TYPE.PER_GROUP;

	return isPerGroupProfile
		? getCumulativeGroupSize(groupSize)
		: getCumulativeSelectionMap(selectionMap);
};

export const getFirstAvailablePaxType = (priceProfile: IPriceProfile) => {
	const firstAvailablePriceProfileType = priceProfile?.persons[0]?.type;
	return firstAvailablePriceProfileType;
};

/**
 * This function is based on the assumption that the add-on selection map will always have one item
 * @param
 * @returns
 */
export const getUpdatedAddOnSelectionMap = ({
	selectionMap,
	priceProfile,
	updatedValue,
}: {
	selectionMap?: Record<string, any>;
	priceProfile: IPriceProfile;
	updatedValue: number;
}): MCartStore.TSelectionMap => {
	const selectionKey =
		selectionMap && !checkIsEmptyObject(selectionMap)
			? Object.keys(selectionMap)[0]
			: getFirstAvailablePaxType(priceProfile);

	return { [selectionKey]: updatedValue };
};

export const generateCrossSellCheckoutRoute = ({
	tourGroupId,
	currencyCode,
	isAddOnFlow = false,
}: {
	tourGroupId: number | string;
	currencyCode: string;
	isAddOnFlow?: boolean;
}): string => {
	const baseURL = `/checkout?id=${tourGroupId}&currencyCode=${currencyCode}`;
	return isAddOnFlow ? `${baseURL}&isAddOnFlow=true` : baseURL;
};

export const getCartExperimentName = (
	crossSellEnabled: boolean,
	addOnEnabled: boolean,
) => {
	if (addOnEnabled) return EXPERIMENT_NAMES.ADD_ON_EXPERIMENT;
	if (crossSellEnabled) return EXPERIMENT_NAMES.CROSS_SELL_EXPERIMENT;
	return null;
};

export const getCartExperimentVariant = (
	hsid: string,
	crossSellEnabled: boolean,
	addOnEnabled: boolean,
): string | null => {
	const experimentName = getCartExperimentName(
		crossSellEnabled,
		addOnEnabled,
	);
	return experimentName
		? getABTestingVariantBySandboxId(experimentName, hsid, true)
		: null;
};

export const getDiscountedPrice = (
	value: number,
	discountPercentage: number = 10,
): number => {
	const discount = value * (discountPercentage / 100);
	const discountedValue = value - discount;
	return Math.round(discountedValue * 100) / 100;
};

export const calculateAllowedGuestsNumber = (
	pricingDetails: any,
	selectedTourId: string | number,
	baseExperienceBooking: any,
	baseExperiencePriceProfile: IPriceProfile,
): number => {
	const maxAllowedTourPax =
		getTour(pricingDetails, selectedTourId)?.maxPax ?? Infinity;
	const cumulativeGuests = getCumulativeNumberOfGuests({
		groupSize: baseExperienceBooking.groupSize,
		selectionMap: baseExperienceBooking.selectionMap,
		priceProfile: baseExperiencePriceProfile,
	});

	return Math.min(maxAllowedTourPax, cumulativeGuests);
};
