import type { StateCreator } from 'zustand';

import type { TCitiesMap, TCity } from './entityTypes/city';
import type { TAppSlice } from './slices/app';
import type { TBlogsSlice } from './slices/blogs';
import type { TCategoriesSlice } from './slices/categories';
import type { TCategoryListSlice } from './slices/categoryList';
import type { TCitiesSlice } from './slices/cities';
import type { TCityBannersSlice } from './slices/cityBanners';
import type { TCityItinerariesSlice } from './slices/cityItineraries';
import type { TCitySectionsSlice } from './slices/citySections';
import type { TCollectionSlice } from './slices/collection';
import type { TCollectionBasicInfoSlice } from './slices/collectionBasicInfo';
import type { TCollectionListSlice } from './slices/collectionList';
import type { TCollectionRankingSlice } from './slices/collectionRanking';
import type { TCollectionSectionsMetadataSlice } from './slices/collectionSectionsMetadata';
import type { TNearByCitiesSlice } from './slices/nearByCities';
import type { TPaginationListMetadataSlice } from './slices/paginationListMetadata';
import type { TPersonasSlice } from './slices/personas';
import type { TPoiSlice } from './slices/poi';
import type { TProductSlice } from './slices/product';
import type { TProductListSlice } from './slices/productList';
import type { TProductMeetingPointDetailsSlice } from './slices/productMeetingPointDetails';
import type { TRequestContextSlice } from './slices/requestContext';
import type { TReviewListSlice } from './slices/reviewList';
import type { TReviewsSlice } from './slices/reviews';
import type { TSearchResultsSlice } from './slices/searchResults';
import type { TStarredCategoriesAndSubCategoriesSlice } from './slices/starredCategoriesAndSubCategories';
import type { TSubCategorySlice } from './slices/subCategories';
import type { TSubCategoryListSlice } from './slices/subCategoryList';

export type TStoreState = TAppSlice &
	TProductSlice &
	TCollectionSlice &
	TCollectionBasicInfoSlice &
	TCollectionSectionsMetadataSlice &
	TCollectionListSlice &
	TCollectionRankingSlice &
	TCitySectionsSlice &
	TProductListSlice &
	TPaginationListMetadataSlice &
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
	TSearchResultsSlice &
	TBlogsSlice &
	TCitiesSlice &
	TNearByCitiesSlice &
	TPoiSlice &
	TProductMeetingPointDetailsSlice &
	TRequestContextSlice;

export type TStateCreator<T> = StateCreator<
	TStoreState,
	[['zustand/immer', never]],
	[],
	T
>;

export type TZustandStore = {
	getState: () => TStoreState;
	setState: (
		partial:
			| TStoreState
			| Partial<TStoreState>
			| ((state: TStoreState) => TStoreState | Partial<TStoreState>),
		replace?: boolean,
	) => void;
	subscribe: (
		listener: (state: TStoreState, prevState: TStoreState) => void,
	) => () => void;
	destroy: () => void;
};

export type TCityContext = {
	currentCityCode: string | null;
	cities: TCitiesMap;
};

export type TCurrentCityContext = TCityContext & {
	currentCity: TCity | undefined;
};

export type TCityLookupContext = {
	cities: TCitiesMap;
	cityCodes: string[];
};
