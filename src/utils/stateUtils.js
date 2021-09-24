import { fromJS, List, Set } from 'immutable';
import {
	BANNER_NON_CITY_KEY,
	CARD_BIN_LENGTH,
	DIGITAL_EXPERIENCE_CITY_CODE,
	GLOBAL_CITY_CODE,
} from 'Constants/constants';
import { ProfileType } from 'Models/user';

export const getHost = state => {
	const host = state.getIn(['deviceStore', 'host']);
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
	return !!state.getIn(['deviceStore', 'isBot']) === true;
};

export const getCurrentCityCode = state => {
	return state.getIn(['city', 'currentCityCode']);
};

export const getCurrentCurrency = state => {
	return (
		state.getIn(['currencies', 'currentCurrencyCode']) ||
		state.getIn(['currencies', 'locationCurrencyCode'])
	);
};

export const getGeolocationCurrency = state => {
	return state.getIn(['currencies', 'geolocationCurrency']);
};

export const getCurrenciesMap = state => {
	return state.getIn(['currencies', 'currenciesMap']);
};

export const getCurrentLanguageCode = state => {
	return state.getIn(['languageStore', 'code']) || 'en';
};

export const getTicketMap = state => state.get('ticketStore');

export const getLanguages = state => {
	return state.getIn(['languageStore', 'languages']);
};

export const getCurrentCity = state => {
	return state.getIn(['city', 'citiesMap', getCurrentCityCode(state)]);
};

export const getCitiesMap = state => {
	return state.getIn(['city', 'citiesMap']);
};

export const getDiscoverableCityCodes = state => {
	return state.getIn(['city', 'discoverableCityCodes']);
};

export const getCityCodes = state => {
	return state.getIn(['city', 'cityCodes']);
};

export const getCity = (state, cityCode) => {
	return state.getIn(['city', 'citiesMap', cityCode]);
};

export const getCurrentCountryCode = state => {
	return state.getIn([
		'city',
		'citiesMap',
		getCurrentCityCode(state),
		'country',
		'code',
	]);
};

export const getProduct = (state, id) => {
	return state.getIn(['productStore', 'byId', String(id)]);
};

export const getProductCard = (state, id) => {
	return state.getIn(['productStore', 'byCardId', String(id)]);
};

export const getProductTags = (state, id, booking) => {
	if (!booking) return fromJS([]);
	const toursInfo = state.getIn([
		'productStore',
		'byId',
		String(id),
		'tours',
	]);
	if (!toursInfo || toursInfo.size === 0) return fromJS([]);
	const { selectedTourId: tourId } = booking;
	const filteredTourInfo = toursInfo
		.filter(tour => {
			const { id } = tour;
			return id === tourId;
		})
		?.get(0)
		?.get('tags');
	if (filteredTourInfo && filteredTourInfo.size !== 0) {
		return filteredTourInfo;
	}
	return fromJS([]);
};

export const getSlots = (state, productId) => {
	return (
		state.getIn(['slotsStore', 'byProductId', String(productId)]) ||
		new List()
	);
};

export const getPricing = (state, productId) => {
	return state.getIn(['pricingStore', 'byProductId', String(productId)]);
};

export const getInventoryMap = (state, productId) => {
	return getPricing(state, productId).get('inventoryMap');
};

export const getInventoryMapByTourDate = (state, productId) => {
	return getPricing(state, productId).get('inventoryMapByTourDate');
};

export const getInventory = (state, productId) => {
	return getPricing(state, productId).getIn(['inventoryList', '0']);
};

export const getInventoryStructure = (state, productId) => {
	return getPricing(state, productId).get('inventoryStructure');
};

export const getBooking = (state, id) => {
	return state.getIn(['bookings', String(id)]);
};

export const getItineraryProductId = (state, piid) => {
	const booking =
		state
			.get('bookings')
			.find(
				bookingStore =>
					bookingStore.getIn(['bookingResponse', 'secureId']) ===
					piid,
			) || state.get('bookings').first();
	return booking ? booking.get('id') : null;
};

export const getBanners = (state, params, temp) => {
	const cityKey = getCurrentCityCode(state) || BANNER_NON_CITY_KEY;
	const bannersList = state.getIn([
		'banners',
		cityKey,
		params,
		'bannersList',
	]);
	if (bannersList && bannersList.size > 0) {
		return bannersList;
	}
	const isFetching = state.getIn(['banners', cityKey, params, 'isFetching']);
	if (isFetching) {
		return new List();
	}
	return temp || new List();
};

/**
 * @param state
 * @returns {Boolean} true if fetching, false o.w
 */
export const getFetchingStatus = state => {
	return state.getIn(['fetchingStatus', 'isFetching']);
};

/**
 * @param state
 * @returns {string} PAGE_TYPE constant. will be undefined/null until the first page is mounted
 */
export const getCurrentPage = state => {
	return state.getIn(['page', 'currentPage']);
};

/**
 * @param state
 * @returns {string} PAGE_TYPE constant. will be undefined/null until the second page is mounted
 */
export const getPrevPage = state => {
	return state.getIn(['page', 'prevPage']);
};

export const getUser = state => {
	return state.getIn(['user', 'user']);
};

export const getResetPassword = state => {
	return state.getIn(['user', 'resetAffiliatePassword']);
};

export const isLoginModalOpen = state => {
	return (
		state.hasIn(['user', 'isLoginModalOpen']) &&
		state.getIn(['user', 'isLoginModalOpen'])
	);
};

export const getUserLandingUrl = state => {
	return state.getIn(['user', 'user', 'landingUrl']);
};

export const getUserProfileType = state => {
	if (state.hasIn(['user', 'profileType'])) {
		return state.getIn(['user', 'profileType']);
	}
	return ProfileType.ANONYMOUS;
};

export const getUserFetchStatus = state => {
	return state.getIn(['user', 'isFetchingUser']);
};

export const getPromoObject = (state, id) => {
	return state.getIn(['bookings', String(id), 'promoObject']);
};

export const getBreakup = (state, id) => {
	if (state.hasIn(['bookings', String(id)])) {
		const variantId = state.getIn([
			'bookings',
			String(id),
			'selectedVariantId',
		]);
		return state.getIn([
			'bookings',
			String(id),
			'breakup',
			String(variantId),
		]);
	}
	return undefined;
};

export const getBreakupFetchingStatus = (state, id) => {
	return state.getIn(['bookings', String(id), 'fetchingBreakup']);
};

export const getOrderList = state => state.get('orderList');

// this gets order status for confirmation page, which has partial data for logged out user too.
export const getOrderStatusConfirmationStatus = state =>
	state.getIn(['orderStatusConfirmation', 'data']);

export const getIsFetchingOrderStatusConfirmation = state =>
	state.getIn(['orderStatusConfirmation', 'isFetching']);

export const getOrderDetails = (state, itineraryId) =>
	state.get('orderDetails')?.get(String(itineraryId));

export const getErrorInfo = state =>
	state.getIn(['serverStatus', 'pageStatus', 'info']);

export const getAPIServerError = state =>
	state.getIn(['serverStatus', 'APIStatus']);

export const getAllCollectionIds = state => {
	const currentCity = getCurrentCity(state);
	let currentCityCode = GLOBAL_CITY_CODE;
	if (currentCity) {
		currentCityCode = currentCity.get('cityCode');
	}
	return getCollectionCardIdsByCityCode(state, currentCityCode);
};

export const getCollectionsMap = state => {
	return state.getIn(['collectionsStore', 'byCardIds']);
};

// sortType could be 'Trending' or 'Popularity'
export const getProductIdListFromState = (state, sortType) => {
	let trendingProductIdsFromAllCities = new List();
	const trendingProductIdsFromAllCitiesDeFlattened = state
		.get('productList')
		.filter(value =>
			value.hasIn([`sort-type=${sortType}`, 'productIdList']),
		)
		.valueSeq()
		.map(x =>
			x.getIn([`sort-type=${sortType}`, 'productIdList']).slice(0, 2),
		)
		.slice(0, 3);

	trendingProductIdsFromAllCitiesDeFlattened &&
		trendingProductIdsFromAllCitiesDeFlattened.forEach(ids => {
			trendingProductIdsFromAllCities = trendingProductIdsFromAllCities.concat(
				ids,
			);
		});
	return trendingProductIdsFromAllCities;
};

export const getProductIdListFromTag = (state, tag) => {
	return state.getIn([
		'productList',
		GLOBAL_CITY_CODE,
		`sort-type=${tag}`,
		'productIdList',
	]);
};

export const getSelectedDate = (state, id) => {
	return state.getIn(['bookings', String(id), 'selectedDate']);
};

export const getSelectedTime = (state, id) => {
	return state.getIn(['bookings', String(id), 'selectedTime']);
};

export const getSelectedTourId = (state, id) => {
	return state.getIn(['bookings', String(id), 'selectedTourId']);
};

export const getSelectedVariantId = (state, id) => {
	return state.getIn(['bookings', String(id), 'selectedVariantId']);
};

export const getSelectionMap = (state, id) => {
	return state.getIn(['bookings', String(id), 'selectionMap']);
};

export const getGroupSize = (state, id) => {
	return state.getIn(['bookings', String(id), 'groupSize']);
};

export const getTourOrdering = (state, id) => {
	return state.getIn(['bookings', String(id), 'tourOrdering']);
};

export const getComboSelections = (state, id) =>
	getBooking(state, id)?.get('comboSelections');

export const getSelectedTourDate = (state, id, tourId) =>
	getComboSelections(state, id)?.get(String(tourId))?.get('selectedTourDate');

export const getSelectedTourTime = (state, id, tourId) =>
	getComboSelections(state, id)?.get(String(tourId))?.get('selectedTourTime');

export const getTourSelectionMap = (state, id, tourId) =>
	getComboSelections(state, id)?.get(String(tourId))?.get('tourSelectionMap');

export const getTourGroupSize = (state, id, tourId) =>
	getComboSelections(state, id)?.get(String(tourId))?.get('tourGroupSize');

export const shouldFetch = (state, url, cacheTimeInSeconds) => {
	const fetches = state.get('fetchStore');
	if (!fetches.has(url)) return true;
	const lastFetched = fetches.get(url);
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
		return state.getIn([
			'paymentGatewayDetails',
			'paymentGateway',
			String(cardBin),
		]);
	}
	return state.getIn(['paymentGatewayDetails', 'paymentGateway', 'default']);
};

export const getCardCheckFlag = state =>
	state.getIn(['paymentGatewayDetails', 'cardCheckRequired']);

export const getPaymentGatewayKey = state =>
	state.getIn(['paymentGatewayDetails', 'publicKey']);

export const getPaymentGatewayType = state =>
	state.getIn(['paymentGatewayDetails', 'paymentGatewayType']);

export const getPaymentMethodsInfo = state =>
	state.getIn(['paymentGatewayDetails', 'paymentMethodsInfo']);

export const getCustomPaymentFieldValues = state =>
	state.getIn(['paymentGatewayDetails', 'customPaymentFieldValues']);

export const getWishlistStore = state => {
	return state.get('wishlistStore');
};

export const getWishlistCount = state => {
	const user = getUser(state);
	const wishlistStore = getWishlistStore(state);
	if (user) {
		// count number of unique products in wishlist
		const userId = user.get('customerId').toString();
		const userWishlistIds =
			wishlistStore.getIn(['byUserId', userId, 'ids']) || new List([]);
		const wishlistedProductIds = userWishlistIds.reduce((acc, wId) => {
			const productIds = wishlistStore.getIn([
				'byId',
				wId,
				'tourGroupIds',
			]);
			return acc.concat(productIds);
		}, new Set());
		return wishlistedProductIds.size;
	}
	return 0;
};

export const getSearchResults = (state, query, cityCode) => {
	return state.getIn([
		'searchResults',
		query,
		cityCode || 'WORLD',
		'results',
	]);
};

export const getFetchingStatusFromSearchResults = (
	state,
	query,
	isProduct,
	cityCode,
) => {
	return state.getIn([
		'searchResults',
		query,
		cityCode || 'WORLD',
		'results',
		isProduct ? 'products' : 'collections',
		'isFetching',
	]);
};

export const getUserGeoLocation = state => {
	return state.get('userGeoLocation');
};

export const hasAssociatedPaymentGateway = (state, cardBin) => {
	return state.hasIn([
		'paymentGatewayDetails',
		'paymentGateway',
		String(cardBin),
	]);
};

export const getSelectedSeatsValidationDetails = state => {
	return state.get('selectedSeatsValidationDetails');
};

export const getOriginalPricingObject = (state, productId) => {
	return state.getIn(['pricingStore', 'byProductIdCopy', String(productId)]);
};

export const isDigitalExperienceCity = state => {
	return getCurrentCityCode(state) === DIGITAL_EXPERIENCE_CITY_CODE;
};

export const getCurrentCityTimeZone = state => {
	const currentCity = state.getIn(['city', 'currentCityCode']);
	return state.getIn(['city', 'citiesMap', currentCity, 'timeZone']);
};

export const getDiscountedFutureModalStatus = state => {
	return state.getIn(['discountedFutures', 'isDiscountedFuturesModalOpen']);
};

export const isDiscountedFutureProductType = state => {
	return state.getIn([
		'discountedFutures',
		'isProductTypeAsDiscountedFuture',
	]);
};

export const isSingleTourDiscountedFuture = state => {
	return state.getIn(['discountedFutures', 'isDiscountedFuturesSingleTour']);
};

export const getCreditsDiscountedSlabs = state => {
	return state.getIn(['creditsDiscountedSlabs', 'slabs']);
};

export const getCreditsDiscountedDenominations = state => {
	return state.getIn(['creditsDiscountedSlabs', 'denominations']);
};

export const getSupportedCurrencyForPurchaseCredit = state => {
	return state.getIn(['creditsDiscountedSlabs', 'supportedCurrencyCodes']);
};

export const getCreditsPurchaseRedirectionStatus = state => {
	return state.getIn(['creditsDiscountedSlabs', 'redirecting']);
};

export const showDiscountedFuturesCTA = state => {
	return state.getIn(['discountedFutures', 'showCTA']);
};

export const getSafetyDetailsModalStatus = state => {
	return state.getIn(['safetyDetails', 'isSafetyDetailsModalOpen']);
};

export const getSafetyDetailsModalType = state => {
	return state.getIn(['safetyDetails', 'bannerType']);
};

export const getConfigs = state => state.get('domainConfig');

export const getDomainLogoConfig = state => getConfigs(state).getIn(['logo']);

export const showGoogleLoginButton = state =>
	getConfigs(state).getIn(['login', 'showGoogleLoginButton']);

export const getDomainConfig = (state, key) => getConfigs(state).getIn(key);

export const getAvailableProductIds = (state, productIds) => {
	return productIds.filter(id =>
		getProductCard(state, id).get('listingPrice'),
	);
};

export const getCloseByCityCodes = state => {
	return state.getIn(['city', 'closeByCityCodes']);
};

export const getNearByCityCodes = state => {
	return state.getIn(['city', 'nearByCityCodes']);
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
	return state.getIn(['user', 'hsid'], '');
};

export const getCollectionById = (state, id) => {
	return state.getIn(['collectionsStore', 'byId', id]);
};

export const getCollectionCardIdsByCityCode = (state, cityCode) => {
	return state.getIn(['collectionsStore', 'byCityCode', cityCode]);
};

export const getCollectionCardById = (state, id) => {
	return state.getIn(['collectionsStore', 'byCardIds', String(id)]);
};

export const getCategoriesInfoById = (
	state,
	id,
	cityCode = GLOBAL_CITY_CODE,
) => {
	return state.getIn(['categoriesStore', 'categories', cityCode, String(id)]);
};

export const getSubCategoriesInfoById = (
	state,
	id,
	cityCode = GLOBAL_CITY_CODE,
) => {
	return state.getIn([
		'categoriesStore',
		'subCategories',
		cityCode,
		String(id),
	]);
};

export const getCategoriesInfoByCityCode = (
	state,
	cityCode = GLOBAL_CITY_CODE,
) => {
	return state.getIn(['categoriesStore', 'byCityCode', cityCode]);
};

export const getProductListByCityCode = (
	state,
	cityCode = GLOBAL_CITY_CODE,
) => {
	return state.getIn(['productList', cityCode]);
};

export const getCategoryIdsByCityCode = (state, cityCode) => {
	return state.getIn(['categoriesStore', 'byCityCode', cityCode]);
};

export const getCategoryInfo = (state, categoryId) => {
	return state.getIn(['categoriesStore', 'categories', `${categoryId}`]);
};

export const getSubCategoryInfo = (state, subCategoryId) => {
	return state.getIn([
		'categoriesStore',
		'subCategories',
		`${subCategoryId}`,
	]);
};

export const getCategoryProductMap = (state, categoryId) => {
	return state.getIn(['categoriesStore', 'categoriesMap', `${categoryId}`]);
};

export const getCityCodeFromCityId = ({ state, cityId }) => {
	const cityCodes = state.getIn(['city', 'cityCodes']);
	return cityCodes.find(cityCode => {
		const { id } = getCity(state, cityCode);
		return Number(id) === Number(cityId);
	});
};

export const getCityIdByCityCode = (state, cityCode) => {
	return state.getIn(['city', 'citiesMap', cityCode, 'id']);
};
