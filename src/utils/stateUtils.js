import {
	BANNER_NON_CITY_KEY,
	CARD_BIN_LENGTH,
	DIGITAL_EXPERIENCE_CITY_CODE,
	GLOBAL_CITY_CODE,
	UserProfileTypes,
} from 'Constants/constants';

export const getHost = state => {
	const host = state?.deviceStore?.host;
	if (host.includes('localhost')) {
		return 'www.localhost.com';
	}
	if (host.includes('next-deimos.test-headout')) {
		return 'www.test-headout.com';
	}
	if (host.includes('next-deimos.headout')) {
		return 'www.headout.com';
	}
	return host;
};

export const isBot = state => {
	return !!state?.deviceStore?.isBot === true;
};

export const getCurrentCityCode = state => {
	return state?.city?.currentCityCode;
};

export const getCurrentCurrency = state => {
	return (
		state?.currencies?.currentCurrencyCode ||
		state?.currencies?.locationCurrencyCode
	);
};

export const getGeolocationCurrency = state => {
	return state?.currencies?.geolocationCurrency;
};

export const getCurrenciesMap = state => {
	return state?.currencies?.currenciesMap;
};

export const getCurrentLanguageCode = state => {
	return state?.languageStore?.code || 'en';
};

export const getTicketMap = state => state?.ticketStore;

export const getLanguages = state => {
	return state?.languageStore?.languages;
};

export const getCurrentCity = state => {
	return state?.city?.citiesMap?.[getCurrentCityCode(state)];
};

export const getCitiesMap = state => {
	return state?.city?.citiesMap;
};

export const getDiscoverableCityCodes = state => {
	return state?.city?.discoverableCityCodes;
};

export const getCityCodes = state => {
	return state?.city?.cityCodes;
};

export const getCity = (state, cityCode) => {
	return state?.city?.citiesMap?.[cityCode];
};

export const getCurrentCountryCode = state => {
	return state?.city?.citiesMap?.[getCurrentCityCode(state)]?.country?.code;
};

export const getProduct = (state, id) => {
	return state?.productStore?.byId?.[String(id)];
};

export const getProductCard = (state, id) => {
	return state?.productStore?.byCardId?.[String(id)];
};

export const getProductTags = (state, id, booking) => {
	if (!booking) return [];
	const toursInfo = state?.productStore?.byId?.[String(id)]?.tours;
	if (!toursInfo || toursInfo.length === 0) return [];
	const { selectedTourId: tourId } = booking;
	const filteredTourInfo = toursInfo.filter(tour => {
		const { id } = tour;
		return id === tourId;
	})?.[0]?.tags;
	if (filteredTourInfo && filteredTourInfo.length !== 0) {
		return filteredTourInfo;
	}
	return [];
};

export const getSlots = (state, productId) => {
	return state?.slotsStore?.byProductId?.[String(productId)] || [];
};

export const getPricing = (state, productId) => {
	return state?.pricingStore?.byProductId?.[String(productId)];
};

export const getInventoryMap = (state, productId) => {
	return getPricing(state, productId)?.inventoryMap;
};

export const getInventoryMapByTourDate = (state, productId) => {
	return getPricing(state, productId)?.inventoryMapByTourDate;
};

export const getInventory = (state, productId) => {
	return getPricing(state, productId)?.availabilities?.[0];
};

export const getInventoryStructure = (state, productId) => {
	return getPricing(state, productId)?.inventoryStructure;
};

export const getBooking = (state, id) => {
	return state?.bookings?.[String(id)];
};

export const getItineraryProductId = (state, piid) => {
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

export const getBanners = (state, params, temp) => {
	const cityKey = getCurrentCityCode(state) || BANNER_NON_CITY_KEY;
	const bannersList = state?.banners?.[cityKey]?.[params]?.bannersList;
	if (bannersList && bannersList.length > 0) {
		return bannersList;
	}
	const isFetching = state?.banners?.[cityKey]?.[params]?.isFetching;
	if (isFetching) {
		return [];
	}
	return temp || [];
};

/**
 * @param state
 * @returns {Boolean} true if fetching, false o.w
 */
export const getFetchingStatus = state => {
	return state?.fetchingStatus?.isFetching;
};

/**
 * @param state
 * @returns {string} PAGE_TYPE constant. will be undefined/null until the first page is mounted
 */
export const getCurrentPage = state => {
	return state?.page?.currentPage;
};

/**
 * @param state
 * @returns {string} PAGE_TYPE constant. will be undefined/null until the second page is mounted
 */
export const getPrevPage = state => {
	return state?.page?.prevPage;
};

export const getUser = state => {
	return state?.user?.user;
};

export const getResetPassword = state => {
	return state?.user?.resetAffiliatePassword;
};

export const isLoginModalOpen = state => {
	return state?.user?.isLoginModalOpen && state?.user?.isLoginModalOpen;
};

export const getUserLandingUrl = state => {
	return state?.user?.user?.landingUrl;
};

export const getUserProfileType = state => {
	if (state?.user?.profileType) {
		return state?.user?.profileType;
	}
	return UserProfileTypes.ANONYMOUS;
};

export const getUserFetchStatus = state => {
	return state?.user?.isFetchingUser;
};

export const getPromoObject = (state, id) => {
	return state?.bookings?.[String(id)]?.promoObject;
};

export const getBreakup = (state, id) => {
	if (state?.bookings?.[String(id)]) {
		const variantId = state?.bookings?.[String(id)]?.selectedVariantId;
		return state?.bookings?.[String(id)]?.breakup?.[String(variantId)];
	}
	return undefined;
};

export const getBreakupFetchingStatus = (state, id) => {
	return state?.bookings?.[String(id)]?.fetchingBreakup;
};

export const getOrderList = state => state?.orderList;

// this gets order status for confirmation page, which has partial data for logged out user too.
export const getOrderStatusConfirmationStatus = state =>
	state?.orderStatusConfirmation?.data;

export const getIsFetchingOrderStatusConfirmation = state =>
	state?.orderStatusConfirmation?.isFetching;

export const getOrderDetails = (state, itineraryId) =>
	state?.orderDetails?.[String(itineraryId)];

export const getErrorInfo = state => state?.serverStatus?.pageStatus?.info;

export const getServerPageStatusCode = state =>
	state?.serverStatus?.pageStatus?.statusCode;

export const getAPIServerError = state => state?.serverStatus?.APIStatus;

export const getAllCollectionIds = state => {
	const currentCity = getCurrentCity(state);
	let currentCityCode = GLOBAL_CITY_CODE;
	if (currentCity) {
		currentCityCode = currentCity?.cityCode;
	}
	return getCollectionCardIdsByCityCode(state, currentCityCode);
};

export const getCollectionsMap = state => {
	return state?.collectionsStore?.byCardIds;
};

// sortType could be 'Trending' or 'Popularity'
export const getProductIdListFromState = (state, sortType) => {
	let trendingProductIdsFromAllCities = [];
	const trendingProductIdsFromAllCitiesDeFlattened = Object.values(
		state?.productList,
	)
		.filter(value => value?.[`sort-type=${sortType}`]?.productIdList)
		.map(x => x?.[`sort-type=${sortType}`]?.productIdList.slice(0, 2))
		.slice(0, 3);
	trendingProductIdsFromAllCitiesDeFlattened &&
		trendingProductIdsFromAllCitiesDeFlattened.forEach(ids => {
			trendingProductIdsFromAllCities =
				trendingProductIdsFromAllCities.concat(ids);
		});
	return trendingProductIdsFromAllCities;
};

export const getProductIdListFromTag = (state, tag) => {
	return state?.productList?.[GLOBAL_CITY_CODE]?.[`sort-type=${tag}`]
		?.productIdList;
};

export const getSelectedDate = (state, id) => {
	return state?.bookings?.[String(id)]?.selectedDate;
};

export const getSelectedTime = (state, id) => {
	return state?.bookings?.[String(id)]?.selectedTime;
};

export const getSelectedTourId = (state, id) => {
	return state?.bookings?.[String(id)]?.selectedTourId;
};

export const getSelectedVariantId = (state, id) => {
	return state?.bookings?.[String(id)]?.selectedVariantId;
};

export const getSelectionMap = (state, id) => {
	return state?.bookings?.[String(id)]?.selectionMap;
};

export const getGroupSize = (state, id) => {
	return state?.bookings?.[String(id)]?.groupSize;
};

export const getTourOrdering = (state, id) => {
	return state?.bookings?.[String(id)]?.tourOrdering;
};

export const getComboSelections = (state, id) =>
	getBooking(state, id)?.comboSelections;

export const getSelectedTourDate = (state, id, tourId) =>
	getComboSelections(state, id)?.[String(tourId)]?.selectedTourDate;

export const getSelectedTourTime = (state, id, tourId) =>
	getComboSelections(state, id)?.[String(tourId)]?.selectedTourTime;

export const getTourSelectionMap = (state, id, tourId) =>
	getComboSelections(state, id)?.[String(tourId)]?.tourSelectionMap;

export const getTourGroupSize = (state, id, tourId) =>
	getComboSelections(state, id)?.[String(tourId)]?.tourGroupSize;

export const shouldFetch = (state, url, cacheTimeInSeconds) => {
	const fetches = state?.fetchStore;
	if (!fetches?.[url]) return true;
	const lastFetched = fetches?.[url];
	const now = new Date().getTime();
	return now > lastFetched + cacheTimeInSeconds * 1000;
};

export const getPaymentGateway = (
	state,
	cardBin,
	isCardCheckRequired,
	hasAssociatedPaymentGateway,
) => {
	if (
		isCardCheckRequired &&
		cardBin &&
		String(cardBin).length === CARD_BIN_LENGTH &&
		hasAssociatedPaymentGateway
	) {
		return state?.paymentGatewayDetails?.paymentGatewayDetails
			?.paymentGateway?.[String(cardBin)];
	}
	return state?.paymentGatewayDetails?.paymentGatewayDetails?.paymentGateway
		?.default;
};

export const getCardCheckFlag = state =>
	state?.paymentGatewayDetails?.paymentGatewayDetails?.cardCheckRequired;

export const getPaymentGatewayKey = state =>
	state?.paymentGatewayDetails?.paymentGatewayDetails?.publicKey;

export const getPaymentGatewayType = state =>
	state?.paymentGatewayDetails?.paymentGatewayDetails?.paymentGatewayType;

export const getPaymentMethodsInfo = state =>
	state?.paymentGatewayDetails?.paymentGatewayDetails?.paymentMethodsInfo;

export const getCustomPaymentFieldValues = state =>
	state?.paymentGatewayDetails?.customPaymentFieldValues;

export const getGooglePayMerchantId = state =>
	state?.paymentGatewayDetails?.paymentGatewayDetails?.googlePayMerchantID;

export const getGooglePaySignedJwt = state =>
	state?.paymentGatewayDetails?.paymentGatewayDetails?.googlePaySignedJwt;

export const getWishlistStore = state => {
	return state?.wishlistStore;
};

export const getWishlistCount = state => {
	const user = getUser(state);
	const wishlistStore = getWishlistStore(state);
	if (user) {
		// count number of unique products in wishlist
		const userId = user?.customerId.toString();
		const userWishlistIds = wishlistStore?.byUserId?.[userId]?.ids || [];
		let wishlistedProductIds = userWishlistIds.reduce((acc, wId) => {
			const productIds =
				wishlistStore?.byId?.wishlistsById?.[wId]?.tourGroupIds || [];
			return acc.concat(productIds);
		}, []);
		wishlistedProductIds = [...new Set(wishlistedProductIds)];
		return wishlistedProductIds.length;
	}
	return 0;
};

export const getSearchResults = (state, query, cityCode) => {
	return state?.searchResults?.[query]?.[cityCode || 'WORLD']?.results;
};

export const getFetchingStatusFromSearchResults = (
	state,
	query,
	isProduct,
	cityCode,
) => {
	return state?.searchResults?.[query]?.[cityCode || 'WORLD']?.results?.[
		isProduct ? 'products' : 'collections'
	]?.isFetching;
};

export const getUserGeoLocation = state => {
	return state?.userGeoLocation;
};

export const hasAssociatedPaymentGateway = (state, cardBin) => {
	return state?.paymentGatewayDetails?.paymentGateway?.[String(cardBin)];
};

export const getSelectedSeatsValidationDetails = state => {
	return state?.selectedSeatsValidationDetails;
};

export const getReservationKeyFetchingStatus = (
	state,
	productId,
	variantId,
) => {
	return (
		state?.bookings?.[productId]?.reserveSessions?.isFetching?.[
			productId
		]?.[variantId] ?? true
	);
};

export const getPriceFetchingStatus = (state, productId) => {
	return state?.pricingStore?.status?.isFetching?.[productId];
};

export const getOriginalPricingObject = (state, productId) => {
	return state?.pricingStore?.byProductIdCopy?.[String(productId)];
};

export const isDigitalExperienceCity = state => {
	return getCurrentCityCode(state) === DIGITAL_EXPERIENCE_CITY_CODE;
};

export const getCurrentCityTimeZone = state => {
	const currentCity = state?.city?.currentCityCode;
	return state?.city?.citiesMap?.[currentCity]?.timeZone;
};

export const getDiscountedFutureModalStatus = state => {
	return state?.discountedFutures?.isDiscountedFuturesModalOpen;
};

export const isDiscountedFutureProductType = state => {
	return state?.discountedFutures?.isProductTypeAsDiscountedFuture;
};

export const isSingleTourDiscountedFuture = state => {
	return state?.discountedFutures?.isDiscountedFuturesSingleTour;
};

export const getCreditsDiscountedSlabs = state => {
	return state?.creditsDiscountedSlabs?.slabs;
};

export const getCreditsDiscountedDenominations = state => {
	return state?.creditsDiscountedSlabs?.denominations;
};

export const getSupportedCurrencyForPurchaseCredit = state => {
	return state?.creditsDiscountedSlabs?.supportedCurrencyCodes;
};

export const getCreditsPurchaseRedirectionStatus = state => {
	return state?.creditsDiscountedSlabs?.redirecting;
};

export const showDiscountedFuturesCTA = state => {
	return state?.discountedFutures?.showCTA;
};

export const getConfigs = state => state?.domainConfig;

export const getDomainLogoConfig = state => getConfigs(state)?.logo ?? {};

export const showGoogleLoginButton = state =>
	getConfigs(state)?.login?.showGoogleLoginButton;

export const showAppleLoginButton = state =>
	getConfigs(state)?.login?.showAppleLoginButton;

export const shouldEnableApplePay = state =>
	getConfigs(state)?.payment?.enableApplePay;

export const getDomainConfig = state => getConfigs(state);

export const getAvailableProductIds = (state, productIds) => {
	return productIds.filter(id => getProductCard(state, id)?.listingPrice);
};

export const getCloseByCityCodes = state => {
	return state?.city?.closeByCityCodes;
};

export const getNearByCityCodes = state => {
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
export const getSandboxID = state => {
	return state?.user?.hsid || '';
};

export const getCollectionById = (state, id) => {
	return state?.collectionsStore?.byId?.[id];
};

export const getCollectionCardIdsByCityCode = (state, cityCode) => {
	return state?.collectionsStore?.byCityCode?.[cityCode];
};

export const getCollectionCardIdsByCategoryId = (state, categoryId) => {
	return state?.collectionsStore?.byCategoryId?.[categoryId];
};

export const getCollectionCardIdsBySubcategoryId = (state, subCategoryId) => {
	return state?.collectionsStore?.bySubcategoryId?.[subCategoryId];
};

export const getCollectionCardById = (state, id) => {
	return state?.collectionsStore?.byCardIds?.[String(id)];
};

export const getCategoriesInfoById = (
	state,
	id,
	cityCode = GLOBAL_CITY_CODE,
) => {
	return state?.categoriesStore?.categories?.[cityCode]?.[String(id)];
};

export const getSubCategoriesInfoById = (
	state,
	id,
	cityCode = GLOBAL_CITY_CODE,
) => {
	return state?.categoriesStore?.subCategories?.[cityCode]?.[String(id)];
};

export const getCategoriesInfoByCityCode = (
	state,
	cityCode = GLOBAL_CITY_CODE,
) => {
	return state?.categoriesStore?.byCityCode?.[cityCode];
};

export const getProductListByCityCode = (
	state,
	cityCode = GLOBAL_CITY_CODE,
) => {
	return state?.productList?.[cityCode];
};

export const getCategoryIdsByCityCode = (state, cityCode) => {
	return state?.categoriesStore?.byCityCode?.[cityCode];
};

export const getCategoryInfo = (state, categoryId) => {
	return state?.categoriesStore?.categories?.[`${categoryId}`];
};

export const getSubCategoryInfo = (state, subCategoryId) => {
	return state?.categoriesStore?.subCategories?.[`${subCategoryId}`];
};

export const getCategoryFeedSections = (state, cityCode) => {
	return state?.categoriesStore?.sections?.[cityCode];
};

export const getCityCodeFromCityId = ({ state, cityId }) => {
	const cityCodes = state?.city?.cityCodes;
	return cityCodes.find(cityCode => {
		const { id } = getCity(state, cityCode);
		return Number(id) === Number(cityId);
	});
};

export const getCityIdByCityCode = (state, cityCode) => {
	return state?.city?.citiesMap?.[cityCode]?.id;
};

export const getCalendarInventories = (state, productId, tourId) => {
	return tourId
		? state?.calendarInvsStore?.byTourId?.[`${tourId}`]
		: state?.calendarInvsStore?.byProductId?.[`${productId}`];
};

export const getFirstAvailableDateForAllTours = state => {
	return Object.entries(state?.calendarInvsStore?.byTourId).reduce(
		(acc, [tourId, inventories]) => {
			const { sortedInventoryDates } = inventories;
			return {
				...acc,
				[tourId]: sortedInventoryDates?.[0],
			};
		},
		{},
	);
};

export const getProductVariants = ({ state, productId }) => {
	return getProduct(state, productId)?.variants;
};

export const getBlogsByCityCode = ({ state, cityCode }) => {
	return state?.blogPostsStore?.byCityCode[cityCode] ?? [];
};

export const getBlogsByCategoryId = ({ state, categoryId, city }) => {
	return state?.blogPostsStore?.byCategoryId[`${city}-${categoryId}`] ?? [];
};

export const getBlogsBySubCategoryId = ({ state, subCategoryId, city }) => {
	return (
		state?.blogPostsStore?.bySubCategoryId[`${city}-${subCategoryId}`] ?? []
	);
};

export const getBlogsByCollectionId = ({ state, collectionId }) => {
	return state?.blogPostsStore?.byCollectionId[collectionId] ?? [];
};

export const getCheckoutMetadataById = ({ state, id }) => {
	return state?.checkoutMetadataStore?.byId?.[id] ?? {};
};

export const getHolidayBannerCoupon = state =>
	state.holidayStore.holidayBannerCouponCode ?? '';
