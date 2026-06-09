import {
	getCityByCode as getZCityByCode,
	getCityCodeById as getZCityCodeById,
} from 'Zustand/slices/cities/utils';
import { getCollectionBasicInfoById } from 'Zustand/slices/collectionBasicInfo';

import { getCityFromLocationObject } from 'Utils/categoryUtils';
import { getProductIdFromLocation } from 'Utils/productUtils';

import { GLOBAL_CITY_CODE, NEXT_LOCATION_PAGE_PATH } from 'Constants/constants';

type TPageDataReduxState = {
	categoriesStore?: {
		categoriesByCityCode?: Record<string, Record<string, any>>;
		subCategoriesByCityCode?: Record<string, Record<string, any>>;
	};
	collectionsStore?: {
		byId?: Record<string, any>;
	};
	productStore?: {
		byId?: Record<string, any>;
	};
	languageStore?: {
		languages?: Array<{ code?: string }>;
	};
};

export const getPageDataFromLocation = (
	state: TPageDataReduxState,
	location: any,
	zState?: any,
) => {
	switch (location?.pathname) {
		case NEXT_LOCATION_PAGE_PATH.CATEGORY_PAGE: {
			const { id: categoryId, cityId } = location?.query ?? {};
			const cityCode = cityId
				? getZCityCodeById(zState, cityId)
				: undefined;
			return (
				state?.categoriesStore?.categoriesByCityCode?.[
					cityCode ?? GLOBAL_CITY_CODE
				]?.[String(categoryId)] ?? {}
			);
		}
		case NEXT_LOCATION_PAGE_PATH.CITY_PAGE: {
			const cityCode = getCityFromLocationObject(location);
			return getZCityByCode(zState, cityCode);
		}
		case NEXT_LOCATION_PAGE_PATH.EXPERIENCE_PAGE: {
			return state?.productStore?.byId?.[
				String(getProductIdFromLocation(location))
			];
		}
		case NEXT_LOCATION_PAGE_PATH.COLLECTION_PAGE: {
			const { id: collectionId } = location?.query ?? {};
			if (!collectionId || !zState || !zState.collectionBasicInfo)
				return null;
			return getCollectionBasicInfoById(zState, collectionId);
		}
		case NEXT_LOCATION_PAGE_PATH.SUB_CATEGORY_PAGE: {
			const { id: subCategoryId, cityId } = location?.query ?? {};
			const cityCode = cityId
				? getZCityCodeById(zState, cityId)
				: undefined;
			return state?.categoriesStore?.subCategoriesByCityCode?.[
				cityCode ?? GLOBAL_CITY_CODE
			]?.[String(subCategoryId)];
		}
		case NEXT_LOCATION_PAGE_PATH.HOME_PAGE: {
			return {
				supportedLanguages: state?.languageStore?.languages?.map(
					(language: any) => language?.code?.toUpperCase(),
				),
			};
		}
	}
	return null;
};
