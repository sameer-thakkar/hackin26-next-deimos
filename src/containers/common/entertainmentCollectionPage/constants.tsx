import { ENTERTAINMENT_COLLECTION_CHILD_COLLECTION_SECTION_DEFAULT_LIMIT } from 'Containers/common/collectionsPage/constants';

// ============================================================================
// Icon Constants
// ============================================================================

export const DEFAULT_ICON_NAME = 'Grid';

// ============================================================================
// Top Shows Constants
// ============================================================================

export const ENTERTAINMENT_COLLECTION_TOP_SHOWS_SECTION_NAME = 'TOP_SHOWS';

export const ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_DEFAULT_LIMIT = {
	dweb: 24,
	mweb: 12,
};

export const ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_DEFAULT_OFFSET = 0;

export const ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_DEFAULT_CARDS_TO_FETCH = {
	dweb: 12,
	mweb: 4,
};

export const ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_PRODUCT_LIST_IDENTIFIER =
	'entertainment-collection-page-top-shows-product-list';

/**
 * Generates the TOP_SHOWS product cards endpoint for a given collection.
 * Used to prefetch TOP_SHOWS data in parallel with sections metadata in getInitialProps,
 * eliminating the serial dependency on sections metadata resolving first.
 */
export const getTopShowsEndpoint = (collectionId: string) =>
	`/api/v2/collections/${collectionId}/sections/c-${collectionId}/product-cards/?sort-type=POPULARITY&src-version=v3&media-resource-type=MB_EXPERIENCE`;

export const ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_PRODUCT_CARD_SCROLL_OFFSET =
	{
		dweb: 234,
		mweb: 150,
	};

// ============================================================================
// Scroll Offset Constants
// ============================================================================

export const SCROLL_OFFSET = {
	dweb: 206,
	mweb: 136,
};

// ============================================================================
// Child Collection Section Constants
// ============================================================================

/**
 * Number of slides to show in the swiper for child collection sections
 */
export const CHILD_COLLECTION_SECTION_SLIDES_TO_SHOW = {
	mobile: 2.3,
	desktop: 6,
} as const;

/**
 * Number of slides to scroll by in the swiper for child collection sections
 */
export const CHILD_COLLECTION_SECTION_SLIDES_TO_SCROLL_BY = 6;

/**
 * Prefetch threshold for child collection sections
 * Prefetch the next page when this many items remain
 */
export const CHILD_COLLECTION_SECTION_PREFETCH_THRESHOLD =
	ENTERTAINMENT_COLLECTION_CHILD_COLLECTION_SECTION_DEFAULT_LIMIT / 2;

/**
 * Default limit for fetching products in child collection sections
 */
export const CHILD_COLLECTION_SECTION_DEFAULT_LIMIT =
	ENTERTAINMENT_COLLECTION_CHILD_COLLECTION_SECTION_DEFAULT_LIMIT;

/**
 * Default offset for initial fetch in child collection sections
 */
export const CHILD_COLLECTION_SECTION_DEFAULT_OFFSET = 0;

// ============================================================================
// QA Markers
// ============================================================================

export const QAID_TOP_SHOWS_SHOW_MORE_BUTTON = 'qaid-show-more-shows';
export const QAID_CHILD_COLLECTION_SECTION_TITLE =
	'qaid-child-collection-section-title';

// ============================================================================
// Page Layout Constants
// ============================================================================

/**
 * Number of child collection sections to show in the first fold
 * (before the reviews section)
 */
export const ENTERTAINMENT_COLLECTION_PAGE_FIRST_FOLD_SECTIONS_COUNT = 3;

/**
 * Wrapper id used to lazy-load the entire below-fold content block.
 */
export const ENTERTAINMENT_BELOW_FOLD_CONTENT_WRAPPER_ID =
	'entertainment-below-fold-content-wrapper';
