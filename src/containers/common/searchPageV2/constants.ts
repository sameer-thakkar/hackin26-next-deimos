import type { TProductCardSource } from 'Zustand/entityTypes/product';

import type { TFilterDisplayConfig } from '@headout/espeon/components/ProductCardGrid';

export const SEARCH_PRODUCT_CARD_WIDTH_DESKTOP = '282px';
export const SEARCH_PRODUCT_CARD_WIDTH_MOBILE = '15rem';
export const SEARCH_COLLECTION_CARD_WIDTH_DESKTOP = '180px';
export const SEARCH_COLLECTION_CARD_WIDTH_MOBILE = '156px';

export const SEARCH_CAROUSEL_PRODUCT_SLIDES_DESKTOP = 4;
export const SEARCH_CAROUSEL_COLLECTION_SLIDES_DESKTOP = 6;
export const SEARCH_CAROUSEL_SLIDES_MOBILE = 1.2;
export const SEARCH_CAROUSEL_SKELETON_COUNT = 4;

export const SRP_CAROUSEL_SCROLL_DEBOUNCE_MS = 1000;

export const QA_PREFIX_SRP_GRID = 'srp-grid';

export const SHOW_MORE_SCROLL_OFFSET_DESKTOP = 220;
export const SHOW_MORE_SCROLL_OFFSET_MOBILE = 128;

export const SRP_GRID_HEADER_HEIGHT_MOBILE = 56;
export const SRP_GRID_HEADER_HEIGHT_DESKTOP = 116;

export const SRP_MIN_PRODUCTS_FOR_FILTER_BAR = 8;

export const FILTER_ID_CITIES = 'cities';
export const FILTER_ID_SUBCATEGORIES = 'subcategories';

export const DEFAULT_DISPLAY_CONFIG: TFilterDisplayConfig = {
	pillConfig: 'show',
	showAsDropdown: true,
	isMultiSelect: true,
	showCounter: true,
};

export const SRP_ZONE = {
	GRID: 'SRP Primary Grid',
	WORLDWIDE_CAROUSEL: 'SRP Worldwide Experience Carousel',
	COLLECTIONS_CAROUSEL: 'SRP Collections Carousel',
} as const;

export const FILTER_TYPE_VALUE = {
	CITY: 'city',
	SUB_CAT: 'sub_cat',
} as const;

export const FILTER_TYPE_BY_ID: Record<string, string> = {
	[FILTER_ID_CITIES]: FILTER_TYPE_VALUE.CITY,
	[FILTER_ID_SUBCATEGORIES]: FILTER_TYPE_VALUE.SUB_CAT,
};

export const PRODUCT_SOURCE_LABEL: Record<TProductCardSource, string> = {
	ALGOLIA: 'ALGOLIA',
	SYNC_STORE: 'CITY LIST API',
};

export const CARD_TYPE_STANDARD = 'Standard Card';
