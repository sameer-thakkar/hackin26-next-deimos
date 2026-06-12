import type { TProductCard } from '@headout/espeon/types';

export type {
	TListingPrice,
	TProductCancellationPolicy,
	TProductCardCity as TProductCity,
	TProductCardContent as TProductContent,
	TProductCardDescriptor as TProductDescriptor,
	TProductCardPersona as TProductPersona,
	TProductCardRatings as TProductRatings,
	TProductCardSchedule as TProductSchedule,
} from '@headout/espeon/types';

/**
 * Origin of a search product card result, returned by
 * `/api/v3/search/product-cards/`. `ALGOLIA` = query match from the Algolia
 * index; `SYNC_STORE` = appended from the city-popularity (city list) source.
 */
export type TProductCardSource = 'ALGOLIA' | 'SYNC_STORE';

/**
 * Espeon's `TProductCard` plus the optional SRP-only `source` field
 */
export type TProduct = TProductCard & {
	source?: TProductCardSource;
};

export type TMediaResourceType =
	| 'CITY_BANNER_IMAGE'
	| 'BLOG_BANNER_IMAGE'
	| 'BLOG_CONTENT_IMAGE'
	| 'CITY_CARD_IMAGE'
	| 'COLLECTION_CARD_IMAGE'
	| 'COLLECTION_HERO_IMAGE'
	| 'RETARGETING_ADS_IMAGE'
	| 'EXPERIENCE_PAGE_IMAGE'
	| 'EXPERIENCE_VIDEO'
	| 'MICROBRANDS_BANNER_IMAGE'
	| 'MICROBRANDS_CONTENT_IMAGE'
	| 'MICROBRANDS_FAVICON_IMAGE'
	| 'MICROBRANDS_LOGO_IMAGE'
	| 'GLOBAL_MICROBRANDS_BANNER_IMAGE'
	| 'MEETING_POINT_IMAGE'
	| 'MISCELLANEOUS_IMAGE'
	| 'MISCELLANEOUS_VIDEO'
	| 'SEATING_CHART_IMAGE'
	| 'COLLECTION_VIDEO'
	| 'CITY_BANNER_VIDEO'
	| 'MB_CITY_BANNER'
	| 'HO_CITY_BANNER'
	| 'CATEGORY_GLOBAL'
	| 'CATEGORY_CITY'
	| 'SUB_CATEGORY_GLOBAL'
	| 'SUB_CATEGORY_CITY'
	| 'PERSONA_AFFINITY'
	| 'MB_EXPERIENCE'
	| 'POI_CONTENT'
	| 'EXPERIENCE_ITINERARY'
	| 'APP_CITY_BANNER_IMAGE'
	| 'COLLECTION_BANNER'
	| 'SUBCATEGORY_BANNER';
