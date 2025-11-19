import type { StateCreator } from 'zustand';

import type { TBlogsSlice } from './slices/blogs';
import type { TCategoriesSlice } from './slices/categories';
import type { TCategoryListSlice } from './slices/categoryList';
import type { TCitiesSlice } from './slices/cities';
import type { TCityBannersSlice } from './slices/cityBanners';
import type { TCityItinerariesSlice } from './slices/cityItineraries';
import type { TCitySectionsSlice } from './slices/citySections';
import type { TCollectionSlice } from './slices/collection';
import type { TCollectionListByCitySlice } from './slices/collectionListByCity';
import type { TNearByCitiesSlice } from './slices/nearByCities';
import type { TPersonasSlice } from './slices/personas';
import type { TProductSlice } from './slices/product';
import type { TProductListSlice } from './slices/productList';
import type { TProductMeetingPointDetailsSlice } from './slices/productMeetingPointDetails';
import type { TReviewListSlice } from './slices/reviewList';
import type { TReviewsSlice } from './slices/reviews';
import type { TStarredCategoriesAndSubCategoriesSlice } from './slices/starredCategoriesAndSubCategories';
import type { TSubCategorySlice } from './slices/subCategories';
import type { TSubCategoryListSlice } from './slices/subCategoryList';

export type TStoreState = TProductSlice &
	TCollectionSlice &
	TCollectionListByCitySlice &
	TCitySectionsSlice &
	TProductListSlice &
	TCityBannersSlice &
	TCityItinerariesSlice &
	TPersonasSlice &
	TSubCategorySlice &
	TCategoriesSlice &
	TStarredCategoriesAndSubCategoriesSlice &
	TCategoryListSlice &
	TSubCategoryListSlice &
	TReviewsSlice &
	TReviewListSlice &
	TBlogsSlice &
	TCitiesSlice &
	TNearByCitiesSlice &
	TProductMeetingPointDetailsSlice;

export type TStateCreator<T> = StateCreator<
	TStoreState,
	[['zustand/immer', never]],
	[],
	T
>;
