import { getProductListDetails } from 'Utils/categoryUtils';
import { getPlaceholderBanner } from 'Utils/cityUtils';
import { generateFilterKey } from 'Utils/gen';
import { evaluateReviewStoreKey } from 'Utils/reviewUtils';
import {
	addQueryParamsToUrl,
	addQueryParamToString,
	getApiCDNBaseUrl,
} from 'Utils/urlUtils';

import type { BannersData } from 'ReduxTypes/banner';
import type { TCategory, TSubCategory } from 'ReduxTypes/categories';
import type { TCollection } from 'ReduxTypes/collection';
import type { TReduxState as TPersonaReduxState } from 'ReduxTypes/persona';
import type { TPOIThunkParams, TReduxState } from 'ReduxTypes/poi';
import type { TIsFetching, TReviewStateReviews } from 'ReduxTypes/review';

import {
	BANNER_NON_CITY_KEY,
	BANNERS_PLATFORM,
	GLOBAL_CITY_CODE,
	SORT_TYPE_RECENTLY_VIEWED,
	UserProfileTypes,
} from 'Constants/constants';

export const getHost = (state: any) => {
	const host = state?.deviceStore?.host;
	if (host?.includes('localhost')) {
		return 'www.localhost.com';
	}
	if (host?.includes('next-deimos.test-headout')) {
		return 'www.test-headout.com';
	}
	if (host?.includes('next-deimos.headout')) {
		return 'www.headout.com';
	}
	return host;
};

export const isBot = (state: any) => {
	return !!state?.deviceStore?.isBot === true;
};

export const getLazyloadOverrideStatus = (state: any) => {
	return !!state?.appStore?.overrideLazyload === true;
};

export const getDeviceType = (state: any) => {
	return state?.deviceStore?.deviceType;
};

export const getCurrentCityCode = (state: any) => {
	return state?.city?.currentCityCode;
};

export const getCurrentCurrency = (state: any) => {
	return (
		state?.currencies?.currentCurrencyCode ||
		state?.currencies?.locationCurrencyCode
	);
};

export const getGeolocationCurrency = (state: any) => {
	return state?.currencies?.geolocationCurrency;
};

export const getCurrenciesMap = (state: any) => {
	return state?.currencies?.currenciesMap;
};

export const getCurrencyCodesList = (state: any) => {
	return Object.keys(state?.currencies?.currenciesMap ?? {});
};

export const getCurrencyCodesListFromMap = (currenciesMap: any) => {
	return currenciesMap && Object.keys(currenciesMap);
};

export const getCurrentLanguageCode = (state: any) => {
	return state?.languageStore?.code || 'en';
};

export const getLanguages = (state: any) => {
	return state?.languageStore?.languages;
};

export const getCurrentCity = (state: any) => {
	return state?.city?.citiesMap?.[getCurrentCityCode(state)];
};

export const getCitiesMap = (state: any) => {
	return state?.city?.citiesMap;
};

export const getCollectionsCodes = (state: any, urlParams: string) => {
	return state?.collectionsList?.[urlParams]?.collectionIdList;
};

export const getCitiesCodes = (state: any, urlParams: string) => {
	return state?.citiesList?.[urlParams]?.cityIdList;
};

export const getDiscoverableCityCodes = (state: any) => {
	return state?.city?.discoverableCityCodes;
};

export const getCollectionsList = (state: any) => {
	return state?.collectionsList;
};

export const getCitiesList = (state: any) => {
	return state?.citiesList;
};

export const getCityCodes = (state: any) => {
	return state?.city?.cityCodes;
};

export const getCity = (state: any, cityCode: any) => {
	return state?.city?.citiesMap?.[cityCode];
};

export const getCurrentCountryCode = (state: any) => {
	return state?.city?.citiesMap?.[getCurrentCityCode(state)]?.country?.code;
};

export const getUserCountryCode = (state: any) =>
	state?.deviceStore?.countryCode;

export const getProduct = (state: any, id: any) => {
	return state?.productStore?.byId?.[String(id)];
};

export const getProductCard = (state: any, id: any) => {
	return state?.productStore?.byCardId?.[String(id)];
};

export const getProductTags = (state: any, id: any, booking: any) => {
	if (!booking) return [];
	const toursInfo = state?.productStore?.byId?.[String(id)]?.tours;
	if (!toursInfo || toursInfo.length === 0) return [];
	const { selectedTourId: tourId } = booking;
	const filteredTourInfo = toursInfo.filter((tour: any) => {
		const { id } = tour;
		return id === tourId;
	})?.[0]?.tags;
	if (filteredTourInfo && filteredTourInfo.length !== 0) {
		return filteredTourInfo;
	}
	return [];
};

export const getSlots = (state: any, productId: any) => {
	return state?.slotsStore?.byProductId?.[String(productId)] || [];
};

export const getPricing = (state: any, productId: any) => {
	return state?.pricingStore?.byProductId?.[String(productId)];
};

export const getInventoryMap = (state: any, productId: any) => {
	return getPricing(state, productId)?.inventoryMap;
};

export const getInventoryMapByTourDate = (state: any, productId: any) => {
	return getPricing(state, productId)?.inventoryMapByTourDate;
};

export const getInventory = (state: any, productId: any) => {
	return getPricing(state, productId)?.availabilities?.[0];
};

export const getBooking = (state: any, id: any) => {
	return state?.bookings?.[String(id)];
};

export const getItineraryProductId = (state: any, piid: any) => {
	const bookingObj = state?.bookings;
	const tourGroupIDs = Object.keys(bookingObj);
	let tourGroupId = tourGroupIDs?.[0];
	if (tourGroupIDs.length > 1) {
		tourGroupIDs.forEach(tourGroupID => {
			const bookingInfo = bookingObj[tourGroupID];
			if (bookingInfo?.bookingResponse?.secureId === piid) {
				tourGroupId = tourGroupID;
			}
		});
	}
	return tourGroupId;
};

export const getBanners = ({
	state,
	platform,
}: {
	state: any;
	platform: BANNERS_PLATFORM;
}): BannersData => {
	const platformParam = `platform=${platform}`;
	const placeholderBannerArray = [getPlaceholderBanner(platform)];
	const cityKey = getCurrentCityCode(state) || BANNER_NON_CITY_KEY;
	const {
		bannersList = [],
		isFetching,
	}: {
		bannersList?: BannersData;
		isFetching?: boolean;
	} = state?.banners?.[cityKey]?.[platformParam] || {};

	switch (true) {
		case bannersList?.length > 0:
			return bannersList;
		case isFetching:
			return [];
		default:
			return placeholderBannerArray;
	}
};

/**
 * @param state
 * @returns {Boolean} true if fetching, false o.w
 */
export const getFetchingStatus = (state: any) => {
	return state?.fetchingStatus?.isFetching;
};

/**
 * @param state
 * @returns {string} PAGE_TYPE constant. will be undefined/null until the first page is mounted
 */
export const getCurrentPage = (state: any) => {
	return state?.page?.currentPage;
};

/**
 * @param state
 * @returns {string} PAGE_TYPE constant. will be undefined/null until the second page is mounted
 */
export const getPrevPage = (state: any) => {
	return state?.page?.prevPage;
};

export const getUser = (state: any) => {
	return state?.user?.user;
};

export const getResetPassword = (state: any) => {
	return state?.user?.resetAffiliatePassword;
};

export const isLoginModalOpen = (state: any) => {
	return state?.user?.isLoginModalOpen && state?.user?.isLoginModalOpen;
};

export const getUserLandingUrl = (state: any) => {
	return state?.user?.user?.landingUrl;
};

export const getUserProfileType = (state: any) => {
	if (state?.user?.profileType) {
		return state?.user?.profileType;
	}
	return UserProfileTypes.ANONYMOUS;
};

export const getUserFetchStatus = (state: any) => {
	return state?.user?.isFetchingUser;
};

export const getPromoObject = (state: any, id: any) => {
	return state?.bookings?.[String(id)]?.promoObject;
};

export const getBreakup = (state: any, id: any) => {
	if (state?.bookings?.[String(id)]) {
		const variantId = state?.bookings?.[String(id)]?.selectedVariantId;
		return state?.bookings?.[String(id)]?.breakup?.[String(variantId)];
	}
	return undefined;
};

export const getBreakupFetchingStatus = (state: any, id: any) => {
	return state?.bookings?.[String(id)]?.fetchingBreakup;
};

export const getErrorInfo = (state: any) =>
	state?.serverStatus?.pageStatus?.info;

export const getServerPageStatusCode = (state: any) =>
	state?.serverStatus?.pageStatus?.statusCode;

export const getAPIServerError = (state: any) => state?.serverStatus?.APIStatus;

export const getAllCollectionIds = (state: any) => {
	const currentCity = getCurrentCity(state);
	let currentCityCode = GLOBAL_CITY_CODE;
	if (currentCity) {
		currentCityCode = currentCity?.cityCode;
	}
	return getCollectionCardIdsByCityCode(state, currentCityCode);
};

export const getCollectionsMap = (state: any) => {
	return state?.collectionsStore?.byCardIds;
};

// sortType could be 'Trending' or 'Popularity'
export const getProductIdListFromState = (state: any, sortType: any) => {
	// @ts-expect-error TS(7034): Variable 'trendingProductIdsFromAllCities' implici... Remove this comment to see the full error message
	let trendingProductIdsFromAllCities = [];
	const trendingProductIdsFromAllCitiesDeFlattened = Object.values(
		state?.productList,
	)
		.filter(
			value => (value as any)?.[`sort-type=${sortType}`]?.productIdList,
		)
		.map(x =>
			(x as any)?.[`sort-type=${sortType}`]?.productIdList.slice(0, 2),
		)
		.slice(0, 3);
	trendingProductIdsFromAllCitiesDeFlattened &&
		trendingProductIdsFromAllCitiesDeFlattened.forEach(ids => {
			trendingProductIdsFromAllCities =
				// @ts-expect-error TS(7005): Variable 'trendingProductIdsFromAllCities' implici... Remove this comment to see the full error message
				trendingProductIdsFromAllCities.concat(ids);
		});
	// @ts-expect-error TS(7005): Variable 'trendingProductIdsFromAllCities' implici... Remove this comment to see the full error message
	return trendingProductIdsFromAllCities;
};

export const getProductIdListFromTag = (state: any, tag: any) => {
	return state?.productList?.[GLOBAL_CITY_CODE]?.[`sort-type=${tag}`]
		?.productIdList;
};

export const getSelectedDate = (state: any, id: any) => {
	return state?.bookings?.[String(id)]?.selectedDate;
};

export const getSelectedTime = (state: any, id: any) => {
	return state?.bookings?.[String(id)]?.selectedTime;
};

export const getSelectedTourId = (state: any, id: any) => {
	return state?.bookings?.[String(id)]?.selectedTourId;
};

export const getSelectedVariantId = (state: any, id: any) => {
	return state?.bookings?.[String(id)]?.selectedVariantId;
};

export const getSelectionMap = (state: any, id: any) => {
	return state?.bookings?.[String(id)]?.selectionMap;
};

export const getGroupSize = (state: any, id: any) => {
	return state?.bookings?.[String(id)]?.groupSize;
};

export const getTourOrdering = (state: any, id: any) => {
	return state?.bookings?.[String(id)]?.tourOrdering;
};

export const getComboSelections = (state: any, id: any) =>
	getBooking(state, id)?.comboSelections;

export const getSelectedTourDate = (state: any, id: any, tourId: any) =>
	getComboSelections(state, id)?.[String(tourId)]?.selectedTourDate;

export const getSelectedTourTime = (state: any, id: any, tourId: any) =>
	getComboSelections(state, id)?.[String(tourId)]?.selectedTourTime;

export const getTourSelectionMap = (state: any, id: any, tourId: any) =>
	getComboSelections(state, id)?.[String(tourId)]?.tourSelectionMap;

export const getTourGroupSize = (state: any, id: any, tourId: any) =>
	getComboSelections(state, id)?.[String(tourId)]?.tourGroupSize;

export const shouldFetch = (state: any, url: any, cacheTimeInSeconds: any) => {
	const fetches = state?.fetchStore;
	if (!fetches?.[url]) return true;
	const lastFetched = fetches?.[url];
	const now = new Date().getTime();
	return now > lastFetched + cacheTimeInSeconds * 1000;
};

export const getSupportedPaymentMethods = (state: any) =>
	state?.paymentGatewayStore?.supportedPaymentMethods;

export const getPaymentGatewayCredentials = (state: any) =>
	state?.paymentGatewayStore?.paymentGatewayCredentials;

export const getCustomPaymentFieldValues = (state: any) =>
	state?.paymentGatewayStore?.customPaymentFieldValues;

export const getWishlistStore = (state: any) => {
	return state?.wishlistStore;
};

export const getWishlistCount = (state: any) => {
	const user = getUser(state);
	const wishlistStore = getWishlistStore(state);
	if (user) {
		// count number of unique products in wishlist
		const userId = user?.customerId.toString();
		const userWishlistIds = wishlistStore?.byUserId?.[userId]?.ids || [];
		let wishlistedProductIds = userWishlistIds.reduce(
			(acc: any, wId: any) => {
				const productIds =
					wishlistStore?.byId?.wishlistsById?.[wId]?.tourGroupIds ||
					[];
				return acc.concat(productIds);
			},
			[],
		);
		// @ts-expect-error TS(2802): Type 'Set<unknown>' can only be iterated through w... Remove this comment to see the full error message
		wishlistedProductIds = [...new Set(wishlistedProductIds)];
		return wishlistedProductIds.length;
	}
	return 0;
};

export const getSearchResults = (state: any, query: any, cityCode: any) => {
	return state?.searchResults?.[query]?.[cityCode || 'WORLD']?.results;
};

export const getFetchingStatusFromSearchResults = (
	state: any,
	query: any,
	isProduct: any,
	cityCode: any,
) => {
	return state?.searchResults?.[query]?.[cityCode || 'WORLD']?.results?.[
		isProduct ? 'products' : 'collections'
	]?.isFetching;
};

export const getUserGeoLocation = (state: any) => {
	return state?.userGeoLocation;
};

export const getSelectedSeatsValidationDetails = (state: any) => {
	return state?.selectedSeatsValidationDetails;
};

export const getReservationKeyFetchingStatus = (
	state: any,
	productId: any,
	variantId: any,
) => {
	return (
		state?.bookings?.[productId]?.reserveSessions?.isFetching?.[
			productId
		]?.[variantId] ?? true
	);
};

export const getPriceFetchingStatus = (state: any, productId: any) => {
	return state?.pricingStore?.status?.isFetching?.[productId];
};

export const getOriginalPricingObject = (state: any, productId: any) => {
	return state?.pricingStore?.byProductIdCopy?.[String(productId)];
};

export const getCurrentCityTimeZone = (state: any) => {
	const currentCity = state?.city?.currentCityCode;
	return state?.city?.citiesMap?.[currentCity]?.timeZone;
};

export const getConfigs = (state: any) => state?.domainConfig;

export const getDomainLogoConfig = (state: any) =>
	getConfigs(state)?.logo ?? {};

export const showGoogleLoginButton = (state: any) =>
	getConfigs(state)?.login?.showGoogleLoginButton;

export const showAppleLoginButton = (state: any) =>
	getConfigs(state)?.login?.showAppleLoginButton;

export const shouldEnableApplePay = (state: any) =>
	getConfigs(state)?.payment?.enableApplePay;

export const getDomainConfig = (state: any) => getConfigs(state);

export const getAvailableProductIds = (state: any, productIds: any) => {
	return productIds.filter(
		(id: any) => getProductCard(state, id)?.listingPrice,
	);
};

export const getCloseByCityCodes = (state: any) => {
	return state?.city?.closeByCityCodes;
};

export const getNearByCityCodes = (state: any) => {
	return state?.city?.nearByCityCodes;
};

/**
 *
 * @param {*} state
 * @returns one of the following,
 * 1. empty string if hsid is not ready (i.e hsid ensurer iframe still loading)
 * 2. null in case hsid ensurer timed-out
 * 3. hsid value.
 */
export const getSandboxID = (state: any) => {
	return state?.user?.hsid || '';
};

export const getCollectionById = (state: any, id: any) => {
	return state?.collectionsStore?.byId?.[id];
};

export const getCollectionCardIdsByCityCode = (state: any, cityCode: any) => {
	return state?.collectionsStore?.byCityCode?.[cityCode];
};

export const getCollectionCardIdsByCategoryId = (
	state: any,
	categoryId: any,
) => {
	return state?.collectionsStore?.byCategoryId?.[categoryId];
};

export const getCollectionCardIdsBySubcategoryId = (
	state: any,
	subCategoryId: any,
) => {
	return state?.collectionsStore?.bySubcategoryId?.[subCategoryId];
};

export const getCollectionCardIdsByPersonaId = (
	state: any,
	cityCode: string,
	personaId: number,
) => {
	const key = generateFilterKey(cityCode, personaId);
	return state?.collectionsStore?.byCityCodeAndPersonaId?.[key];
};

export const getCollectionCardById = (state: any, id: any): TCollection => {
	return state?.collectionsStore?.byCardIds?.[String(id)];
};

export const getCategoriesInfoById = (
	state: any,
	id: any,
	cityCode = GLOBAL_CITY_CODE,
): TCategory => {
	return state?.categoriesStore?.categories?.[cityCode]?.[String(id)];
};

export const getSubCategoriesInfoById = (
	state: any,
	id: any,
	cityCode = GLOBAL_CITY_CODE,
): TSubCategory => {
	return state?.categoriesStore?.subCategories?.[cityCode]?.[String(id)];
};

export const getCategoriesInfoByCityCode = (
	state: any,
	cityCode = GLOBAL_CITY_CODE,
) => {
	return state?.categoriesStore?.byCityCode?.[cityCode];
};

export const getStarredCategoriesInfoByCityCode = ({ state, cityCode }: any) =>
	cityCode
		? state?.categoriesStore?.starredCategoriesAndSubCategoriesByCityCode?.[
				cityCode
		  ]
		: [];

export const getProductListByCityCode = (
	state: any,
	cityCode = GLOBAL_CITY_CODE,
) => {
	return state?.productList?.[cityCode];
};

export const getProductListByPersona = (
	state: any,
	cityCode: string,
	personaAffinityId: number,
	categories: number[] = [],
) => {
	const key = `pa-${personaAffinityId}-${
		generateFilterKey(...categories.sort()) || 'DEFAULT'
	}`;
	return state?.productList?.[cityCode.toUpperCase()]?.[key];
};

export const getProductListByCategoryIdWithSubCategoryFilter = (
	state: any,
	categoryId: number,
	cityCode: string,
	pageSortingParams: string,
	subCategoryIds: Array<number> = [],
) => {
	let params = pageSortingParams;
	if (!params.includes('categoryId')) {
		params = addQueryParamToString(params, {
			categoryId: categoryId.toString(),
		});
	}

	if (subCategoryIds.length) {
		params = addQueryParamToString(params, {
			subCategoryIds: generateFilterKey(...[...subCategoryIds].sort()),
		});
	}

	return getProductListDetails(
		state?.productList?.[cityCode.toUpperCase()],
		params,
	);
};

export const getProductListBySubCategoryId = (
	state: any,
	subCategoryId: number,
	cityCode: string,
	pageSortingParams: string,
) => {
	let params = pageSortingParams;
	if (!params.includes('subCategoryId')) {
		params = addQueryParamToString(params, {
			subCategoryId: subCategoryId.toString(),
		});
	}

	return getProductListDetails(
		state?.productList?.[cityCode.toUpperCase()],
		params,
	);
};

export const getCategoryIdsByCityCode = (state: any, cityCode: any) => {
	return state?.categoriesStore?.byCityCode?.[cityCode];
};

export const getCategoryInfo = (state: any, categoryId: any) => {
	return state?.categoriesStore?.categories?.[`${categoryId}`];
};

export const getSubCategoryInfo = (state: any, subCategoryId: any) => {
	return state?.categoriesStore?.subCategories?.[`${subCategoryId}`];
};

export const getCategoryFeedSections = (state: any, cityCode: any) => {
	return state?.categoriesStore?.sections?.[cityCode];
};

export const getCityCodeFromCityId = ({ state, cityId }: any) => {
	const cityCodes = state?.city?.cityCodes;
	return cityCodes.find((cityCode: any) => {
		const { id } = getCity(state, cityCode);
		return Number(id) === Number(cityId);
	});
};

export const getCityIdByCityCode = (state: any, cityCode: any) => {
	return state?.city?.citiesMap?.[cityCode]?.id;
};

export const getCalendarInventories = (
	state: any,
	productId: any,
	tourId?: any,
) => {
	return tourId
		? state?.calendarInvsStore?.byTourId?.[`${tourId}`]
		: state?.calendarInvsStore?.byProductId?.[`${productId}`];
};

export const getFirstAvailableDateForAllTours = (
	state: any,
): Record<string, any> => {
	return Object.entries(state?.calendarInvsStore?.byTourId).reduce(
		(acc, [tourId, inventories]) => {
			// @ts-expect-error TS(2339): Property 'sortedInventoryDates' does not exist on ... Remove this comment to see the full error message
			const { sortedInventoryDates } = inventories;
			return {
				...acc,
				[tourId]: sortedInventoryDates?.[0],
			};
		},
		{},
	);
};

export const getProductVariants = ({ state, productId }: any) => {
	return getProduct(state, productId)?.variants;
};

export const getBlogsByCityCode = ({ state, cityCode }: any) => {
	return state?.blogPostsStore?.byCityCode[cityCode] ?? [];
};

export const getBlogsByCategoryId = ({ state, categoryId, city }: any) => {
	return state?.blogPostsStore?.byCategoryId[`${city}-${categoryId}`] ?? [];
};

export const getBlogsBySubCategoryId = ({
	state,
	subCategoryId,
	city,
}: any) => {
	return (
		state?.blogPostsStore?.bySubCategoryId[`${city}-${subCategoryId}`] ?? []
	);
};

export const getBlogsByCollectionId = ({ state, collectionId }: any) => {
	return state?.blogPostsStore?.byCollectionId[collectionId] ?? [];
};

export const getCheckoutMetadataById = ({ state, id }: any) => {
	return state?.checkoutMetadataStore?.byId?.[id] ?? {};
};

export const getVoucherData = (state: any) => {
	return state?.voucherData ?? {};
};

export const getRecentlyViewedProductIds = (state: any, cityCode: string) => {
	return state?.productList?.[cityCode]?.[SORT_TYPE_RECENTLY_VIEWED]
		?.productIdList;
};

export const getActiveModal = (state: any) => {
	return state?.appStore?.activeModal;
};

export const getComboUpsellScreenData = (
	state: any,
	tourGroupId: string,
	tourId: string,
) => state?.bookings?.[tourGroupId]?.comboUpsell?.data?.[tourId] ?? null;

export const isComboDataFetching = (
	state: any,
	tourGroupId: string,
	tourId: string,
) =>
	Boolean(
		state?.bookings?.[tourGroupId]?.comboUpsell?.status?.isFetching?.[
			tourId
		],
	) ?? false;

export const getIsProductFetching = (
	state: any,
	id: number | string | null,
) => {
	if (!id) {
		return false;
	}
	return Boolean(state?.productStore?.status?.isFetching?.byId[id]);
};

export const getTravelerMedia = (state: any, tgid: number) => {
	const key = tgid.toString();
	if (!state || !state.travelerMediaStore) return;
	const isFetching =
		state.travelerMediaStore.status.isFetching?.byTgIdAndFilter[key] ??
		true;
	if (!state.travelerMediaStore.byTgIdAndFilter[key]) return { isFetching };
	const { reviews, total, nextOffset } =
		state.travelerMediaStore.byTgIdAndFilter[key];
	return { reviews, total, nextOffset, isFetching };
};

type TReviewFetchReturn = (TIsFetching & TReviewStateReviews) | undefined;

export const getCityReviews = (
	state: any,
	city: string,
	sortOrder = 'DESC',
): TReviewFetchReturn => {
	if (!state || !state.reviewStore) return;
	const key = evaluateReviewStoreKey(city, sortOrder);
	const { isFetching, byCityAndSortOrder } = state.reviewStore;
	const currentFetchingStatus = isFetching?.byCityAndSortOrder[key] ?? true;
	if (!byCityAndSortOrder[key])
		return { isFetching: !!currentFetchingStatus, total: 0, reviews: [] };
	const { reviews, total, nextOffset } = byCityAndSortOrder[key];
	return { reviews, total, nextOffset, isFetching };
};

export const getCollectionReviews = (
	state: any,
	collection: string,
	sortOrder = 'DESC',
): TReviewFetchReturn => {
	if (!state || !state.reviewStore) return;
	const key = evaluateReviewStoreKey(collection, sortOrder);
	const { isFetching, byCollectionIdAndSortOrder } = state.reviewStore;
	const currentFetchingStatus =
		isFetching?.byCollectionIdAndSortOrder[key] ?? true;
	if (!byCollectionIdAndSortOrder[key])
		return { isFetching: !!currentFetchingStatus, total: 0, reviews: [] };
	const { reviews, total, nextOffset } = byCollectionIdAndSortOrder[key];
	return { reviews, total, nextOffset, isFetching };
};

export const getPersonas = (state: any, city: string) =>
	(state?.personaStore as TPersonaReduxState)?.[city];

export const getPersonaByCityAndId = (state: any, city: string, id: number) =>
	(state?.personaStore as TPersonaReduxState)?.[city].personaAffinities?.find(
		p => p.id === id,
	);

export const getCategoriesByPersonaId = (
	state: any,
	city: string,
	id: number,
) =>
	(state?.personaStore as TPersonaReduxState)?.[city]?.[id]
		?.availableCategories ?? [];

export const getPersonaReviews = (
	state: any,
	city: string,
	persona: number,
	sortOrder = 'DESC',
): TReviewFetchReturn => {
	if (!state || !state.reviewStore) return;
	const key = generateFilterKey(persona, city, sortOrder);
	const { isFetching, byPersonaAndCityAndSortOrder } = state.reviewStore;
	const currentFetchingStatus =
		isFetching?.byCollectionIdAndSortOrder[key] ?? true;
	if (!byPersonaAndCityAndSortOrder[key])
		return {
			isFetching: !!currentFetchingStatus,
			total: 0,
			reviews: [],
		};
	const { reviews, total, nextOffset } = byPersonaAndCityAndSortOrder[key];
	return { reviews, total, nextOffset, isFetching };
};

export const getMembershipDetailsFromReduxStore = (state: any) => {
	const membershipDetails = state?.membershipData?.membershipDetails;

	const isMembershipDetailsEmpty =
		membershipDetails && Object.keys(membershipDetails ?? {})?.length === 0;

	if (!membershipDetails || isMembershipDetailsEmpty) {
		return null;
	}

	return membershipDetails;
};

export const getIsSendbirdOverlayOpen = (state: any) => {
	const {
		sendbirdStore: { isSendbirdOverlayOpen },
	} = state || {};
	return Boolean(isSendbirdOverlayOpen);
};

export const getIsFluffyActive = (state: any) => {
	const {
		sendbirdStore: { isFluffyActive },
	} = state || {};
	return Boolean(isFluffyActive);
};

export const getSendbirdUserContextSlice = (state: any) => {
	const {
		sendbirdStore: { sendbirdUserContextSlice },
	} = state || {};
	return sendbirdUserContextSlice;
};

export const getHasUserInteractedWithSendbirdChat = (state: any) => {
	const {
		sendbirdStore: { hasUserInteractedWithChatScreen },
	} = state || {};
	return hasUserInteractedWithChatScreen;
};

export const getIsSendbirdReviewSheetOpenedInCurrentSession = (state: any) => {
	const {
		sendbirdStore: { isReviewSheetShownInCurrentSession },
	} = state || {};

	return isReviewSheetShownInCurrentSession;
};

export const getSendbirdDesktopOverlayExitAnimation = (state: any) => {
	const {
		sendbirdStore: { enableDesktopOverlayExitAnimation },
	} = state || {};

	return enableDesktopOverlayExitAnimation;
};

export const getLocalizedContentLanguageCode = (state: any) => {
	const {
		languageStore: { localizedContentLanguageCode },
	} = state;

	return localizedContentLanguageCode;
};

export const getPoiInfoById = (
	state: {
		poiStore?: TReduxState;
	},
	id: number,
) => state.poiStore?.byId?.[id];

/**
 * @param state redux state
 * @param query either one of tgid or collectionID is required
 * @returns poi info for sent query
 */
export const getPoiInfo = (
	state: {
		poiStore?: TReduxState;
	},
	{
		tgid,
		collectionID,
	}: {
		tgid?: number;
		collectionID?: number;
	},
) => {
	switch (true) {
		case !!tgid:
			return state.poiStore?.byTgId?.[tgid!]?.map(
				poiId => state.poiStore?.byId?.[poiId],
			);
		case !!collectionID: {
			return state.poiStore?.byCollectionId?.[collectionID!]?.map(
				poiId => state.poiStore?.byId?.[poiId],
			);
		}
		default:
			return [];
	}
};

export const getSeatSvg = (state: any, id: string) =>
	state?.seatSVGs?.[String(id)]?.svg;

export const getSubCategoryFiltersDataByCategoryId = (
	state: any,
	categoryId: number,
	useCollectionFilter?: boolean,
): Array<TSubCategory> => {
	const reduxKey = useCollectionFilter
		? 'subCategoriesFilterDataByCategoryIdWithCollectionFilter'
		: 'subCategoriesFilterDataByCategoryId';

	const { categoriesStore } = state;

	return categoriesStore[reduxKey][categoryId] ?? [];
};

export const getFetchPoiInfoBaseApiUrl = (
	state: any,
	{
		poiId,
		tourgroupId,
		collectionId,
		content,
		location,
		operatingSchedules,
		language,
	}: TPOIThunkParams & { language: string },
) => {
	let baseUrl;

	if (poiId) {
		baseUrl = `${getApiCDNBaseUrl(state)}/api/v1/pois/${poiId}`;
	} else if (tourgroupId) {
		baseUrl = `${getApiCDNBaseUrl(
			state,
		)}/api/v6/tour-groups/${tourgroupId}/pois`;
	} else if (collectionId) {
		baseUrl = `${getApiCDNBaseUrl(
			state,
		)}/api/v1/collection/${collectionId}/pois`;
	}

	return addQueryParamsToUrl(baseUrl, {
		content,
		location,
		operatingSchedules,
		language,
	})!;
};
