import Cookies from 'js-cookie';
import type { Store } from 'redux';
import type { TAppDimensionProps } from 'src/types/app/types';
import {
	getCityByCode as getZCityByCode,
	getCurrentCity as getZCurrentCity,
	getCurrentCityCode as getZCurrentCityCode,
} from 'Zustand/slices/cities/utils';
import type { TStoreState } from 'Zustand/type';

import { DEFAULT_LANGUAGE } from '@headout/espeon/constants/localisation';

import {
	getLastVisitedCollectionId,
	getLastVisitedCollectionName,
	setCustomDimensions,
} from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	isTourGroupOpenDated,
} from 'Utils/bookingFlowUtils';
import { getCountryName } from 'Utils/cityUtils';
import { isServer as isServerfromEnvUtils } from 'Utils/envUtils';
import { hasMultipleAvailableVariants } from 'Utils/productUtils';
import {
	getCategoriesInfoById,
	getCollectionById,
	getCurrentCurrency,
	getProduct,
	getSubCategoriesInfoById,
	getUser,
} from 'Utils/stateUtils';

import { ECollectionType } from 'ReduxTypes/collection';

import {
	ANALYTICS_FLOW_TYPE,
	ANALYTICS_PLATFORM,
	COLLECTION_TYPE,
	COOKIE,
	DEVICE_TYPE,
	GLOBAL_CITY_CODE,
	PAGE_TYPE,
} from 'Constants/constants';

type TAnalyticsZustandState = Pick<TStoreState, 'cities' | 'currentCityCode'>;
type TAnalyticsState = Record<string, unknown> & TAnalyticsZustandState;

const getCurrentCityFromState = (state: TAnalyticsState) => {
	const currentCityCode = getZCurrentCityCode(state);
	const currentCity = currentCityCode
		? getZCityByCode(state, currentCityCode)
		: undefined;

	return currentCity ?? getZCurrentCity(state);
};

function getFlowType(product: Record<string, any> | null | undefined) {
	if (!product) {
		return null;
	}

	const isOpenDated = isTourGroupOpenDated(product);
	if (!isOpenDated) {
		return getAnalyticsFlowType(product);
	}

	return hasMultipleAvailableVariants(product)
		? ANALYTICS_FLOW_TYPE.OPEN_DATED_MULTI_VARIANT
		: ANALYTICS_FLOW_TYPE.OPEN_DATED_NO_VARIANT;
}

function getPageSpecificProperties(
	state: Record<string, any>,
	location: { query: Record<string, any> },
) {
	const { page } = state;
	const { query } = location;
	const { currentPage } = page ?? {};
	const { id } = query ?? {};
	const zState = state as any;

	switch (currentPage) {
		case PAGE_TYPE.EXPERIENCE: {
			const product = getProduct(state, id);
			const {
				name,
				primaryCollection,
				primaryCategory,
				primarySubCategory,
				averageRating,
				reviewCount,
			} = product ?? {};

			return {
				tgid: id,
				experienceName: name,
				collectionId: primaryCollection?.id,
				collectionName: primaryCollection?.displayName,
				categoryId: primaryCategory?.id,
				categoryName: primaryCategory?.name,
				subCategoryId: primarySubCategory?.id,
				subCategoryName: primarySubCategory?.name,
				flowType: getFlowType(product),
				averageRating,
				reviewCount,
			};
		}
		case PAGE_TYPE.COLLECTION: {
			const collection = getCollectionById(state, id);

			return {
				collectionId: id,
				collectionName: collection?.displayName,
				layoutType:
					collection?.type === ECollectionType.DAY_TRIP
						? COLLECTION_TYPE.DAY_TRIPS
						: COLLECTION_TYPE.POI,
			};
		}
		case PAGE_TYPE.CATEGORY: {
			const cityCode = getZCurrentCityCode(zState) || GLOBAL_CITY_CODE;
			return {
				categoryId: id,
				categoryName: getCategoriesInfoById(state, id, cityCode)?.name,
			};
		}
		case PAGE_TYPE.SUB_CATEGORY: {
			const cityCode = getZCurrentCityCode(zState) || GLOBAL_CITY_CODE;
			return {
				subCategoryId: id,
				subCategoryName: getSubCategoriesInfoById(state, id, cityCode)
					?.name,
			};
		}
		default:
			return null;
	}
}

function getCustomProperties(
	store: Store,
	preLoadedState?: Record<string, any> | null,
	zState?: TAnalyticsZustandState | null,
) {
	const state = {
		...(preLoadedState ?? store.getState()),
		...(zState ?? {}),
	};
	const currentCity = getCurrentCityFromState(state);

	return {
		currentCity,
		backendExperimentMap: state?.experimentVariantMap,
		currentPage: state?.page?.currentPage,
		currencyCode: getCurrentCurrency(state),
		user: getUser(state),
	};
}

export function setCustomDimensionFn(
	props: TAppDimensionProps,
	store: Store,
	location: { query: Record<string, any>; asPath: string },
	preLoadedState?: Record<string, any> | null,
	zState?: TAnalyticsZustandState | null,
) {
	const { user, currentCity, currentPage, currencyCode } =
		getCustomProperties(store, preLoadedState, zState);
	const state = {
		...(preLoadedState ?? store.getState()),
		...(zState ?? {}),
	};
	const pageSpecificProperties = getPageSpecificProperties(state, location);
	const { country, displayName: cityDisplayName } = currentCity ?? {};
	const {
		currency,
		code: countryCode,
		displayName: countryDisplayName,
	} = country ?? {};
	const countryName = getCountryName(countryCode ?? null);
	const { query, asPath } = location;
	const { host, cookies: serverCookies } = props;
	const isDesktop = props.deviceType === DEVICE_TYPE.DESKTOP;
	const { lang, id } = query;
	const { code: defaultCityCurrencyCode } = currency ?? {};
	const cookies = isServerfromEnvUtils() ? serverCookies : Cookies.get();

	setCustomDimensions({
		platform: isDesktop
			? ANALYTICS_PLATFORM.DESKTOP
			: ANALYTICS_PLATFORM.MOBILE,
		isSignedIn: !!user,
		hsId: cookies?.[COOKIE.SANDBOX_ID],
		host,
		path: asPath,
		currentCity: currentCity?.cityCode || null,
		cityDisplayName,
		currentPageType: currentPage,
		currentLanguage: lang
			? (lang as string).toUpperCase()
			: DEFAULT_LANGUAGE.toUpperCase(),
		pageId: (query && id) || null,
		lastVisitedCollectionId: getLastVisitedCollectionId(),
		lastVisitedCollectionName: getLastVisitedCollectionName(),
		currencyCode: currencyCode ?? defaultCityCurrencyCode,
		countryName,
		countryDisplayName,
		experimentId: cookies?.[COOKIE.EXPERIMENT_ID],
		...pageSpecificProperties,
	});
}
