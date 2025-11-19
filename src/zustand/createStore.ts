import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

import { isProductionEnvironment } from 'Utils/envUtils';

import { blogsSlice } from './slices/blogs';
import { categoriesSlice } from './slices/categories';
import { categoryListSlice } from './slices/categoryList';
import { citiesSlice } from './slices/cities';
import { cityBannerSlice } from './slices/cityBanners';
import { cityItinerariesSlice } from './slices/cityItineraries';
import { citySectionsSlice } from './slices/citySections';
import { collectionSlice } from './slices/collection';
import { collectionListByCitySlice } from './slices/collectionListByCity';
import { nearByCitiesSlice } from './slices/nearByCities';
import { personasSlice } from './slices/personas';
import { productSlice } from './slices/product';
import { productListSlice } from './slices/productList';
import { productMeetingPointDetailsSlice } from './slices/productMeetingPointDetails';
import { reviewListSlice } from './slices/reviewList';
import { reviewsSlice } from './slices/reviews';
import { starredCategoriesAndSubCategoriesSlice } from './slices/starredCategoriesAndSubCategories';
import { subCategorySlice } from './slices/subCategories';
import { subCategoryListSlice } from './slices/subCategoryList';
import type { TStoreState } from './type';

const slices = [
	productSlice,
	collectionSlice,
	collectionListByCitySlice,
	citySectionsSlice,
	productListSlice,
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
	blogsSlice,
	citiesSlice,
	nearByCitiesSlice,
	productMeetingPointDetailsSlice,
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
