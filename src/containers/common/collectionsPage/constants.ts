import {
	POI_BANNER_DIMENSIONS,
	POI_BANNER_IMAGE_DENSITY,
	POI_BANNER_IMAGE_QUALITY,
} from '@headout/espeon/components/Masthead';
import {
	HORIZONTAL_PC_IMAGE_DIMENSIONS,
	PRODUCT_CARD_IMAGE_DENSITY,
	PRODUCT_CARD_IMAGE_QUALITY,
} from '@headout/espeon/components/ProductCard';
import {
	VERTICAL_PRODUCT_CARD_IMAGE_DENSITY,
	VERTICAL_PRODUCT_CARD_IMAGE_QUALITY,
	VERTICAL_PRODUCT_CARD_POSTER_HEIGHT,
	VERTICAL_PRODUCT_CARD_POSTER_WIDTH,
} from '@headout/espeon/components/VerticalProductCard';

// Day Trips subcategory ID
export const SUB_CATEGORY_ID_DAY_TRIPS = '1143';

// Collection Page Data Fetching Limits
export const COLLECTIONS_PAGE_TOP_COLLECTIONS_LIMIT = 10;
export const COLLECTIONS_PAGE_REVIEWS_LIMIT = 8;
export const COLLECTIONS_PAGE_SIMILAR_COLLECTIONS_LIMIT = 16;
export const COLLECTIONS_PAGE_NEARBY_DESTINATIONS_LIMIT = 10;
export const COLLECTIONS_PAGE_BLOGS_LIMIT = 8;

// Long Form Content
export const UNSUPPORTED_COLLECTION_LFC_LANGUAGES = ['ro', 'tr', 'ru'];

// Entertainment Collection Child Collection Section Default Limit
export const ENTERTAINMENT_COLLECTION_CHILD_COLLECTION_SECTION_DEFAULT_LIMIT = 12;
export const ENTERTAINMENT_COLLECTION_FIRST_FOLD_CHILD_SECTIONS_COUNT = 1;

/**
 * LCP image params must match espeon's Image component exactly so the
 * browser preload hits the same cache entry as the actual request.
 *
 * Dimensions are imported directly from espeon component constants to
 * prevent drift between preload URLs and rendered image URLs.
 */
export const HERO_IMAGE_PARAMS = {
	DESKTOP_MASTHEAD: {
		width: POI_BANNER_DIMENSIONS.DESKTOP.WIDTH,
		height: POI_BANNER_DIMENSIONS.DESKTOP.HEIGHT,
		density: POI_BANNER_IMAGE_DENSITY,
		quality: POI_BANNER_IMAGE_QUALITY,
	},
	MOBILE_HORIZONTAL_CARD: {
		width: Number(HORIZONTAL_PC_IMAGE_DIMENSIONS.MOBILE.WIDTH),
		height: Number(HORIZONTAL_PC_IMAGE_DIMENSIONS.MOBILE.HEIGHT),
		density: PRODUCT_CARD_IMAGE_DENSITY.MOBILE,
		quality: PRODUCT_CARD_IMAGE_QUALITY.MOBILE,
		aspectRatio: '16:10',
	},
	MOBILE_VERTICAL_POSTER: {
		width: VERTICAL_PRODUCT_CARD_POSTER_WIDTH.mweb,
		height: VERTICAL_PRODUCT_CARD_POSTER_HEIGHT.mweb,
		density: VERTICAL_PRODUCT_CARD_IMAGE_DENSITY.mweb,
		quality: VERTICAL_PRODUCT_CARD_IMAGE_QUALITY.mweb,
	},
} as const;
