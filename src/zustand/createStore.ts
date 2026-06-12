import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

import { isProductionEnvironment } from 'Utils/envUtils';

import { appSlice } from './slices/app';
import { blogsSlice } from './slices/blogs';
import { categoriesSlice } from './slices/categories';
import { categoryListSlice } from './slices/categoryList';
import { citiesSlice } from './slices/cities';
import { cityBannerSlice } from './slices/cityBanners';
import { cityItinerariesSlice } from './slices/cityItineraries';
import { citySectionsSlice } from './slices/citySections';
import { collectionSlice } from './slices/collection';
import { collectionBasicInfoSlice } from './slices/collectionBasicInfo';
import { collectionListSlice } from './slices/collectionList';
import { collectionRankingSlice } from './slices/collectionRanking';
import { collectionSectionsMetadataSlice } from './slices/collectionSectionsMetadata';
import { nearByCitiesSlice } from './slices/nearByCities';
import { paginationListMetadataSlice } from './slices/paginationListMetadata';
import { personasSlice } from './slices/personas';
import { poiSlice } from './slices/poi';
import { productSlice } from './slices/product';
import { productListSlice } from './slices/productList';
import { productMeetingPointDetailsSlice } from './slices/productMeetingPointDetails';
import { requestContextSlice } from './slices/requestContext';
import { reviewListSlice } from './slices/reviewList';
import { reviewsSlice } from './slices/reviews';
import { searchResultsSlice } from './slices/searchResults';
import { starredCategoriesAndSubCategoriesSlice } from './slices/starredCategoriesAndSubCategories';
import { subCategorySlice } from './slices/subCategories';
import { subCategoryListSlice } from './slices/subCategoryList';
import type { TStoreState } from './type';

const slices = [
	appSlice,
	productSlice,
	collectionSlice,
	collectionBasicInfoSlice,
	collectionSectionsMetadataSlice,
	collectionListSlice,
	collectionRankingSlice,
	citySectionsSlice,
	productListSlice,
	paginationListMetadataSlice,
	cityBannerSlice,
	cityItinerariesSlice,
	personasSlice,
	subCategorySlice,
	categoriesSlice,
	starredCategoriesAndSubCategoriesSlice,
	categoryListSlice,
	subCategoryListSlice,
	reviewsSlice,
	reviewListSlice,
	searchResultsSlice,
	blogsSlice,
	citiesSlice,
	nearByCitiesSlice,
	poiSlice,
	productMeetingPointDetailsSlice,
	requestContextSlice,
];

export const createZStore = (
	initState: Partial<TStoreState> = {} as TStoreState,
) => {
	const withImmer = immer<TStoreState>(
		(set, get, store): TStoreState => ({
			...Object.assign(
				{},
				...slices.map(slice => slice(set, get, store)),
			),
			...initState,
		}),
	);

	const zustandStore = isProductionEnvironment()
		? create<TStoreState>()(withImmer)
		: create<TStoreState>()(devtools(withImmer, { name: 'ZStore' }));

	// Expose to window for debugging in dev mode
	if (typeof window !== 'undefined') {
		const allowDebug =
			!isProductionEnvironment() ||
			Boolean(window.localStorage.getItem('enableZustandDebug'));

		if (allowDebug) {
			(window as any).__ZUSTAND_STORE__ = zustandStore;
		}
	}

	return zustandStore;
};
