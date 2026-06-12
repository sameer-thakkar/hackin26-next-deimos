import type { Pricing } from 'src/types/pricing';

import { toBase64 } from 'Components/common/image/util';
import type { TProductCardDataV2 } from 'Components/mobile/miniProductCard/types';

import { getProductListDetails } from 'Utils/categoryUtils';
import { getPlaceholderBanner } from 'Utils/cityUtils';
import { generateFilterKey } from 'Utils/gen';
import type { TSupportedPaymentMethods } from 'Utils/mappedProps';
import {
	addQueryParamsToUrl,
	addQueryParamToString,
	getApiCDNBaseUrlV2,
} from 'Utils/urlUtils';

import type { State as ProductStoreState } from 'Reducers/product';
import type { BannersData } from 'ReduxTypes/banner';
import type { TCategory, TSubCategory } from 'ReduxTypes/categories';
import type { TCollection, TCollectionCardV2 } from 'ReduxTypes/collection';
import type { TLanguage } from 'ReduxTypes/language';
import type {
	TCategory as TPersonaCategory,
	TReduxState as TPersonaReduxState,
} from 'ReduxTypes/persona';
import type { TPOIThunkParams, TReduxState } from 'ReduxTypes/poi';
import type { TIsFetching, TReviewStateReviews } from 'ReduxTypes/review';
import type { TRootState } from 'ReduxTypes/rootState';

import type { BANNERS_PLATFORM } from 'Constants/constants';
import {
	BANNER_NON_CITY_KEY,
	FALLBACK_GUEST_COUNT,
	GLOBAL_CITY_CODE,
	SORT_TYPE_RECENTLY_VIEWED,
	UserProfileTypes,
} from 'Constants/constants';

import type { MCartStore } from './crossSell/types';
import { arraysEqual } from './arrayUtils';
import { getCollectionListSortKey } from './collectionsUtils';

/**
 * Shared empty references for selector fallbacks.
 *
 * Returning these (instead of a fresh `{}` / `[]` literal on every call) keeps
 * the selected reference stable for the same state. Under react-redux v8
 * `useSelector` (+ `shallowEqual`) an unstable empty fallback makes the field
 * compare unequal on every store tick, which can spiral into a React #185
 * ("Maximum update depth exceeded") re-render loop during client-side SPA
 * transitions. Treat the returned value as READ-ONLY - these are shared
 * singletons, so mutating them would corrupt every other consumer.
 */
export const EMPTY_ARRAY: any[] = [];
export const EMPTY_OBJECT: Record<string, any> = {};
const EMPTY_PRODUCT_LIST_DETAILS: ReturnType<typeof getProductListDetails> = {
	isLoading: true,
	nextPageUrl: undefined,
	prevPageUrl: undefined,
	productIds: EMPTY_ARRAY,
	totalItems: undefined,
	totalExperiencesWithoutFilters: undefined,
	nextOffset: undefined,
	prevOffset: undefined,
};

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

export const getChannel = (state: any) => {
	return state?.deviceStore?.channel;
};

export const getLazyloadOverrideStatus = (state: any) => {
	return !!state?.appStore?.overrideLazyload === true;
};

export const getDeviceType = (state: any) => {
	return state?.deviceStore?.deviceType;
};

export const getCurrentCurrency = (state: any) => {
	return (
		state?.currencies?.currentCurrencyCode ||
		state?.currencies?.locationCurrencyCode
	);
};

export const getLocationCurrency = (state: any) => {
	return state?.currencies?.locationCurrencyCode;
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

export const getLanguages = (state: any): TLanguage[] | undefined => {
	return state?.languageStore?.languages;
};

export const getCollectionsCodes = (state: any, urlParams: string) => {
	return state?.collectionsList?.[urlParams]?.collectionIdList ?? EMPTY_ARRAY;
};

export const getUserCountryCode = (state: any) =>
	state?.deviceStore?.countryCode;

export const getProduct = (state: any, id: any) => {
	return state?.productStore?.byId?.[String(id)];
};

export const getProductCard = (state: any, id: any) => {
	return state?.productStore?.byCardId?.[String(id)];
};
export const getProductCardV2 = (state: any, id: any): TProductCardDataV2 => {
	return state?.productStore?.byCardIdV2?.[String(id)];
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

export const getInventoryMapByTourDate = (state: any, productId: any) => {
	return getPricing(state, productId)?.inventoryMapByTourDate;
};

export const getInventory = (state: any, productId: any) => {
	return getPricing(state, productId)?.availabilities?.[0];
};

export const getBooking = (state: any, id: any) => {
	return state?.bookings?.[String(id)];
};

export const getSelectPageExperimentFlow = (state: any, id: any) => {
	return getBooking(state, id)?.isSelectPageExperimentalFlow;
};

export const getBookingTgids = (state: any) => {
	if (!state?.bookings) return [];
	return Object.keys(state.bookings);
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

export const getItineraries = (state: any, id: any) => {
	return state?.itineraryStore?.[id];
};

export const getBanners = ({
	state,
	platform,
	cityCode,
}: {
	state: any;
	platform: BANNERS_PLATFORM;
	cityCode?: string;
}): BannersData => {
	const platformParam = `platform=${platform}`;
	const placeholderBannerArray = [getPlaceholderBanner(platform)];
	const cityKey = cityCode || BANNER_NON_CITY_KEY;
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
export const getUser = (state: any) => {
	return state?.user?.user;
};

export const getResetPassword = (state: any) => {
	return state?.user?.resetAffiliatePassword;
};

export const isLoginModalOpen = (state: any) => {
	return state?.user?.isLoginModalOpen;
};

/* Determines whether the email login option should be hidden in the login modal. */
export const shouldHideEmailLogin = (state: any) => {
	return state?.user?.shouldHideEmailLogin;
};

/* Determines whether the save card flow is enabled. */
export const isSaveCardFlowEnabled = (state: any) => {
	return state?.user?.isSaveCardFlowEnabled;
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

export const getBreakup = (state: any) => {
	return state?.breakupStore?.breakupResponse;
};

export const getBreakupFetchingStatus = (state: any) => {
	return state?.breakupStore?.fetchingBreakup;
};

export const getErrorInfo = (state: any) =>
	state?.serverStatus?.pageStatus?.info;

export const getAPIServerError = (state: any) => state?.serverStatus?.APIStatus;

export const getAllCollectionIds = (
	state: any,
	cityCode = GLOBAL_CITY_CODE,
) => {
	const currentCityCode = cityCode || GLOBAL_CITY_CODE;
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

export const getProductIdListByCollectionId = (
	state: any,
	collectionId: string,
	sortingParam: string,
): number[] => {
	return state?.productList?.[collectionId]?.[sortingParam]?.productIdList;
};

export const getProductsByCollectionId = (
	state: any,
	collectionId: string,
	sortingParam: string,
) => {
	return state?.productList?.[collectionId]?.[sortingParam];
};
export const getProductListDataByCityCode = (
	state: any,
	cityCode: string,
	sortingParam: string,
) => {
	return state?.productList?.[cityCode]?.[sortingParam];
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

const getComboSelections = (state: any, id: any) =>
	getBooking(state, id)?.comboSelections;

export const getSelectedTourDate = (state: any, id: any, tourId: any) =>
	getComboSelections(state, id)?.[String(tourId)]?.selectedTourDate;

export const getSelectedTourTime = (state: any, id: any, tourId: any) =>
	getComboSelections(state, id)?.[String(tourId)]?.selectedTourTime;

export const getTourSelectionMap = (state: any, id: any, tourId: any) =>
	getComboSelections(state, id)?.[String(tourId)]?.tourSelectionMap;

export const getTourGroupSize = (state: any, id: any, tourId: any) =>
	getComboSelections(state, id)?.[String(tourId)]?.tourGroupSize;

export const getSupportedPaymentMethods = (state: any) =>
	state?.paymentGatewayStore?.supportedPaymentMethods;

export const hasCheckoutFlowSDKEnabled = (state: {
	paymentGatewayStore?: {
		supportedPaymentMethods?: TSupportedPaymentMethods;
	};
}) => {
	const supportedPaymentMethods = getSupportedPaymentMethods(state);

	return (
		supportedPaymentMethods?.some(
			(method: TSupportedPaymentMethods[0]) =>
				method.paymentGatewayType === 'CHECKOUT' &&
				method.metadata?.sdkType === 'FLOW',
		) ?? false
	);
};

export const hasCheckoutFlowSDKEnabledForCard = (state: {
	paymentGatewayStore?: {
		supportedPaymentMethods?: TSupportedPaymentMethods;
	};
}) => {
	const supportedPaymentMethods = getSupportedPaymentMethods(state);

	return (
		supportedPaymentMethods?.some(
			(method: TSupportedPaymentMethods[0]) =>
				method.paymentGatewayType === 'CHECKOUT' &&
				method.metadata?.sdkType === 'FLOW' &&
				method.paymentMethod === 'CARD',
		) ?? false
	);
};

export const getSavedCards = (state: any) =>
	state?.paymentGatewayStore?.savedCards;

export const getPaymentGatewayCredentials = (state: any) =>
	state?.paymentGatewayStore?.paymentGatewayCredentials;

// Payment Session selectors
export const getPaymentSessionApiData = (state: any) =>
	state?.paymentSessionStore?.sessionData;

export const getPaymentSessionApiLoading = (state: any) =>
	state?.paymentSessionStore?.isLoading;

export const getPaymentSessionApiError = (state: any) =>
	state?.paymentSessionStore?.error;

export const getCustomPaymentFieldValues = (state: any) =>
	state?.paymentGatewayStore?.customPaymentFieldValues;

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

const getConfigs = (state: any) => state?.domainConfig;

export const getDomainLogoConfig = (state: any) =>
	getConfigs(state)?.logo ?? EMPTY_OBJECT;

export const showGoogleLoginButton = (state: any) =>
	getConfigs(state)?.login?.showGoogleLoginButton;

export const showAppleLoginButton = (state: any) =>
	getConfigs(state)?.login?.showAppleLoginButton;

export const shouldEnableApplePay = (state: any) =>
	getConfigs(state)?.payment?.enableApplePay;

export const getDomainConfig = (state: any) => getConfigs(state);

// Filter runs every call (so the answer is always current) and we only
// reuse the previous array reference when its values match — keeping
// `shallowEqual` consumers stable without an unsafe ref-only cache.
const availableProductIdsByList = new WeakMap<object, any[]>();

export const getAvailableProductIds = (state: any, productIds: any) => {
	if (!productIds || productIds.length === 0) {
		return EMPTY_ARRAY;
	}

	const byCardId = state?.productStore?.byCardId;
	const result = productIds.filter((id: any) => byCardId?.[id]?.listingPrice);

	const previous = availableProductIdsByList.get(productIds);
	if (previous && arraysEqual(previous, result)) {
		return previous;
	}
	availableProductIdsByList.set(productIds, result);
	return result;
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
export const getCollectionCardIdsByCityCodeV2 = (
	state: any,
	cityCode: any,
	sortType: string,
) => {
	return state?.collectionsList?.byCityCode?.[cityCode]?.[
		getCollectionListSortKey(sortType)
	]?.collectionIdList;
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

export const getCollectionCardByIdV2 = (
	state: any,
	id: any,
): TCollectionCardV2 => {
	return state?.collectionsStore?.byCardIdsV2?.[String(id)];
};

export const getCollectionCardsListByCityCodeAndSubCategoryId = (
	state: any,
	cityCode: string,
	subCategoryId: string,
) => {
	return state?.collectionsList?.byCityCodeAndSubCategoryId?.[
		`${cityCode}-${subCategoryId}`
	];
};

export const getDayTripsCollectionCardById = (
	state: any,
	// cityCode: string,
	// subCategoryId: string,
	id: any,
) => {
	return state?.collectionsStore?.byCityCodeAndSubCategoryId?.[id];
};

export const getSimilarCollectionCards = (
	state: any,
	collectionId: number,
): TCollectionCardV2[] => {
	const key = `SimilarCollections-${collectionId}`;
	return state?.collectionsStore?.similarCollections?.[key];
};

export const getCategoriesInfoById = (
	state: any,
	id: any,
	cityCode = GLOBAL_CITY_CODE,
): TCategory => {
	return (
		state?.categoriesStore?.categoriesByCityCode?.[cityCode]?.[
			String(id)
		] ?? {}
	);
};

export const getSubCategoriesInfoById = (
	state: any,
	id: any,
	cityCode = GLOBAL_CITY_CODE,
): TSubCategory => {
	return state?.categoriesStore?.subCategoriesByCityCode?.[cityCode]?.[
		String(id)
	];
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
	cityCode: string | null | undefined,
	personaAffinityId: number,
	categories: number[] = [],
) => {
	const key = `pa-${personaAffinityId}-${
		generateFilterKey(...categories.sort()) || 'DEFAULT'
	}`;
	const normalizedCityCode = cityCode?.toUpperCase();
	if (!normalizedCityCode) return EMPTY_OBJECT;

	return state?.productList?.[normalizedCityCode]?.[key];
};

export const getProductListByCategoryIdWithSubCategoryFilter = (
	state: any,
	categoryId: number,
	cityCode: string | null | undefined,
	pageSortingParams?: string,
	subCategoryIds: Array<number> = [],
) => {
	const normalizedCityCode = cityCode?.toUpperCase();
	if (!normalizedCityCode) return EMPTY_PRODUCT_LIST_DETAILS;

	let params = pageSortingParams ?? '';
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
		state?.productList?.[normalizedCityCode],
		params,
	);
};

export const getProductListBySubCategoryId = (
	state: any,
	subCategoryId: number,
	cityCode: string | null | undefined,
	pageSortingParams?: string,
) => {
	const normalizedCityCode = cityCode?.toUpperCase();
	if (!normalizedCityCode) return EMPTY_PRODUCT_LIST_DETAILS;

	let params = pageSortingParams ?? '';
	if (!params.includes('subCategoryId')) {
		params = addQueryParamToString(params, {
			subCategoryId: subCategoryId.toString(),
		});
	}

	return getProductListDetails(
		state?.productList?.[normalizedCityCode],
		params,
	);
};

export const getProductListByParams = (
	state: any,
	cityCode: string | null | undefined,
	params: any,
) => {
	const normalizedCityCode = cityCode?.toUpperCase();
	if (!normalizedCityCode) return EMPTY_PRODUCT_LIST_DETAILS;

	return getProductListDetails(
		state?.productList?.[normalizedCityCode],
		params,
	);
};

export const getCategoryFeedSections = (state: any, cityCode: any) => {
	return state?.categoriesStore?.sections?.[cityCode];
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

export const getProductVariants = ({ state, productId }: any) => {
	return getProduct(state, productId)?.variants;
};

export const getBlogsByCityCode = ({ state, cityCode }: any) => {
	return state?.blogPostsStore?.byCityCode[cityCode] ?? EMPTY_ARRAY;
};

export const getBlogsByCategoryId = ({ state, categoryId, city }: any) => {
	return (
		state?.blogPostsStore?.byCategoryId[`${city}-${categoryId}`] ??
		EMPTY_ARRAY
	);
};

export const getBlogsBySubCategoryId = ({
	state,
	subCategoryId,
	city,
}: any) => {
	return (
		state?.blogPostsStore?.bySubCategoryId[`${city}-${subCategoryId}`] ??
		EMPTY_ARRAY
	);
};

export const getBlogsByCollectionId = ({ state, collectionId }: any) => {
	return state?.blogPostsStore?.byCollectionId[collectionId] ?? EMPTY_ARRAY;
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
): TReviewFetchReturn => {
	if (!state || !state.reviewStore) return;
	const key = city;
	const { isFetching, byCity } = state.reviewStore;
	const currentFetchingStatus = isFetching?.byCity[key] ?? true;
	if (!byCity[key])
		return { isFetching: !!currentFetchingStatus, total: 0, reviews: [] };
	const { reviews, total, nextOffset } = byCity[key];
	return { reviews, total, nextOffset, isFetching };
};

export const getCollectionReviews = (
	state: any,
	collection: string,
): TReviewFetchReturn => {
	if (!state || !state.reviewStore) return;
	const key = collection;
	const { isFetching, byCollectionId } = state.reviewStore;
	const currentFetchingStatus = isFetching?.byCollectionId[key] ?? true;
	if (!byCollectionId[key])
		return { isFetching: !!currentFetchingStatus, total: 0, reviews: [] };
	const { reviews, total, nextOffset } = byCollectionId[key];
	return { reviews, total, nextOffset, isFetching };
};

export const getPersonas = (state: any, city: string) =>
	(state?.personaStore as TPersonaReduxState)?.[city];

export const getPersonaByCityAndId = (state: any, city: string, id: number) =>
	(state?.personaStore as TPersonaReduxState)?.[
		city
	]?.personaAffinities?.find(p => p.id === id);

// Stable empty fallback so consumers using the result as a hook/effect dep
// don't churn identity on cache misses (e.g., if the city key isn't in the store yet).
const EMPTY_PERSONA_CATEGORIES: TPersonaCategory[] = [];

export const getCategoriesByPersonaId = (
	state: any,
	city: string,
	id: number,
): TPersonaCategory[] =>
	(state?.personaStore as TPersonaReduxState)?.[city]?.[id]
		?.availableCategories ?? EMPTY_PERSONA_CATEGORIES;

export const getPersonaReviews = (
	state: any,
	city: string,
	persona: number,
): TReviewFetchReturn => {
	if (!state || !state.reviewStore) return;
	const key = generateFilterKey(persona, city);
	const { isFetching, byPersonaAndCity } = state.reviewStore;
	const currentFetchingStatus = isFetching?.byPersonaAndCity[key] ?? true;
	if (!byPersonaAndCity[key])
		return {
			isFetching: !!currentFetchingStatus,
			total: 0,
			reviews: [],
		};
	const { reviews, total, nextOffset } = byPersonaAndCity[key];
	return { reviews, total, nextOffset, isFetching };
};

export const getCityCategoryReviews = (
	state: any,
	city: string,
	categoryId: number,
): TReviewFetchReturn => {
	if (!state || !state.reviewStore) return;

	const key = generateFilterKey(city, categoryId);

	const { isFetching, byCityAndCategory } = state.reviewStore;

	const currentFetchingStatus = isFetching?.byCityAndCategory[key] ?? true;

	if (!byCityAndCategory[key])
		return { isFetching: !!currentFetchingStatus, total: 0, reviews: [] };

	const { reviews, total, nextOffset } = byCityAndCategory[key];

	return { reviews, total, nextOffset, isFetching };
};

export const getCitySubCategoryReviews = (
	state: any,
	city: string,
	subCategoryId: number,
): TReviewFetchReturn => {
	if (!state || !state.reviewStore) return;

	const key = generateFilterKey(city, subCategoryId);

	const { isFetching, byCityAndSubCategory } = state.reviewStore;

	const currentFetchingStatus = isFetching?.byCityAndSubCategory[key] ?? true;

	if (!byCityAndSubCategory[key])
		return { isFetching: !!currentFetchingStatus, total: 0, reviews: [] };

	const { reviews, total, nextOffset } = byCityAndSubCategory[key];

	return { reviews, total, nextOffset, isFetching };
};

export const getLocalizedContentLanguageCode = (state: any) => {
	const {
		languageStore: { localizedContentLanguageCode },
	} = state;

	return localizedContentLanguageCode;
};

export const getPoiInfoById = (state: { poiStore?: TReduxState }, id: number) =>
	state.poiStore?.byId?.[id];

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

export const getEncodedTTDPromoDetails = (state: any): string => {
	const promoStore = state?.promoStore;
	const ttd = promoStore?.ttd ?? {};
	const { tourGroupIds } = ttd;
	const sortedTgids = tourGroupIds?.sort();
	return sortedTgids?.length
		? toBase64(JSON.stringify({ ttd: { tourGroupIds: sortedTgids } }))
		: '';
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
		baseUrl = `${getApiCDNBaseUrlV2({ state })}/api/v1/pois/${poiId}`;
	} else if (tourgroupId) {
		baseUrl = `${getApiCDNBaseUrlV2({
			state,
		})}/api/v6/tour-groups/${tourgroupId}/pois`;
	} else if (collectionId) {
		baseUrl = `${getApiCDNBaseUrlV2({
			state,
		})}/api/v1/collection/${collectionId}/pois`;
	}

	return addQueryParamsToUrl(baseUrl, {
		content,
		location,
		operatingSchedules,
		language,
	})!;
};

/**
 * Gets the selected date for a cart item.
 *
 * @param {object} state - The state object containing the reducers.
 * @param {string | number} id - The ID of the cart item.
 * @returns {string | null} The selected date or null if not found.
 */
export const getCartItemSelectedDate = (
	state: TRootState,
	id: string | number,
) => {
	return (
		(state.cartStore as MCartStore.ICartGlobalState)?.cartSelections?.[
			String(id)
		]?.selectedDate ?? null
	);
};

/**
 * Gets the booking equivalent for a cart item.
 *
 * @param {object} state - The state object containing the reducers.
 * @param {string | number} id - The ID of the cart item.
 * @returns {MCartStore.ISingularCartSelection | undefined} The cart item selection or undefined if not found.
 */
export const getCartItemBookingEquivalent = (
	state: TRootState,
	id: string | number,
) => {
	const cartItemSelection: MCartStore.ISingularCartSelection = (
		state.cartStore as MCartStore.ICartGlobalState
	)?.cartSelections?.[String(id)];
	return cartItemSelection;
};

export const getBookingStore = (state: TRootState): object | null => {
	return state?.bookings ?? null;
};

export const getPricingStore = (
	state: TRootState,
): Record<string, Pricing> | null => {
	return state?.pricingStore?.byProductId ?? null;
};

export const getProductFeatureFlags = (
	state: TRootState,
	id: string | number,
): Record<string, boolean> => {
	return (
		(state.productStore as ProductStoreState)?.productFeatureFlags?.[
			String(id)
		] || {}
	);
};

export const getGuestCount = (state: any) => {
	return state?.domainConfig?.guestCount?.totalServed ?? FALLBACK_GUEST_COUNT;
};

export const getCollectionCitiesRanking = (state: any, cityCode: string) => {
	return state?.collectionsStore?.collectionCitiesRanking?.[cityCode];
};

export const getGuideProfilesExperimentBucket = (
	state: any,
): 'CONTROL' | 'TREATMENT' | undefined => {
	return state?.experiments?.experiments?.['guide_profiles_experiment'];
};

export const getExperimentsLoading = (state: any): boolean => {
	return state?.experiments?.isLoading ?? true;
};

export const getIsClientSideExperimentResolutionPending = (
	state: any,
): boolean =>
	state?.experiments?.isClientSideExperimentResolutionPending ?? true;

export const getExperimentVariant = (
	state: any,
	experimentName: string,
): string | undefined => {
	return state?.experiments?.experiments?.[experimentName];
};

export const getExperimentTracked = (
	state: any,
	experimentName: string,
): boolean => {
	return state?.experiments?.experimentTracked?.[experimentName];
};
