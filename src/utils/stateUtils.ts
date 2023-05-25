import {
	BANNER_NON_CITY_KEY,
	CARD_BIN_LENGTH,
	DIGITAL_EXPERIENCE_CITY_CODE,
	GLOBAL_CITY_CODE,
	SORT_TYPE_RECENTLY_VIEWED,
	UserProfileTypes,
} from 'Constants/constants';

export const getHost = (state: any) => {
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

export const isBot = (state: any) => {
	return !!state?.deviceStore?.isBot === true;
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

export const getCurrentLanguageCode = (state: any) => {
	return state?.languageStore?.code || 'en';
};

export const getTicketMap = (state: any) => state?.ticketStore;

export const getLanguages = (state: any) => {
	return state?.languageStore?.languages;
};

export const getCurrentCity = (state: any) => {
	return state?.city?.citiesMap?.[getCurrentCityCode(state)];
};

export const getCitiesMap = (state: any) => {
	return state?.city?.citiesMap;
};

export const getDiscoverableCityCodes = (state: any) => {
	return state?.city?.discoverableCityCodes;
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

export const getInventoryStructure = (state: any, productId: any) => {
	return getPricing(state, productId)?.inventoryStructure;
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

export const getBanners = (state: any, params: any, temp: any) => {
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

export const getOrderList = (state: any) => state?.orderList;

// this gets order status for confirmation page, which has partial data for logged out user too.
export const getOrderStatusConfirmationStatus = (state: any) =>
	state?.orderStatusConfirmation?.data;

export const getIsFetchingOrderStatusConfirmation = (state: any) =>
	state?.orderStatusConfirmation?.isFetching;

export const getOrderDetails = (state: any, itineraryId: any) =>
	state?.orderDetails?.[String(itineraryId)];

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

export const getPaymentGateway = (
	state: any,
	cardBin: any,
	isCardCheckRequired: any,
	hasAssociatedPaymentGateway: any,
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

export const getCardCheckFlag = (state: any) =>
	state?.paymentGatewayDetails?.paymentGatewayDetails?.cardCheckRequired;

export const getPaymentGatewayKey = (state: any) =>
	state?.paymentGatewayDetails?.paymentGatewayDetails?.publicKey;

export const getPaymentGatewayType = (state: any) =>
	state?.paymentGatewayDetails?.paymentGatewayDetails?.paymentGatewayType;

export const getPaymentMethodsInfo = (state: any) =>
	state?.paymentGatewayDetails?.paymentGatewayDetails?.paymentMethodsInfo;

export const getCustomPaymentFieldValues = (state: any) =>
	state?.paymentGatewayDetails?.customPaymentFieldValues;

export const getGooglePayMerchantId = (state: any) =>
	state?.paymentGatewayDetails?.paymentGatewayDetails?.googlePayMerchantID;

export const getGooglePaySignedJwt = (state: any) =>
	state?.paymentGatewayDetails?.paymentGatewayDetails?.googlePaySignedJwt;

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

export const hasAssociatedPaymentGateway = (state: any, cardBin: any) => {
	return state?.paymentGatewayDetails?.paymentGateway?.[String(cardBin)];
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

export const isDigitalExperienceCity = (state: any) => {
	return getCurrentCityCode(state) === DIGITAL_EXPERIENCE_CITY_CODE;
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

export const getCollectionCardById = (state: any, id: any) => {
	return state?.collectionsStore?.byCardIds?.[String(id)];
};

export const getCategoriesInfoById = (
	state: any,
	id: any,
	cityCode = GLOBAL_CITY_CODE,
) => {
	return state?.categoriesStore?.categories?.[cityCode]?.[String(id)];
};

export const getSubCategoriesInfoById = (
	state: any,
	id: any,
	cityCode = GLOBAL_CITY_CODE,
) => {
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

export const getFirstAvailableDateForAllTours = (state: any) => {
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
