import { ANALYTICS_EVENTS, CITY_PAGE, HOME_PAGE } from 'Constants/analytics';

export const PRODUCTS_PER_PAGE = 16;

export const SHOW_MORE_SCROLL_OFFSET = {
	desktop: 150,
	mobile: 50,
};

export const TTD_GRID_REVIEWS_LIMIT = 8;

export const TTD_GRID_SECTION_VIEWED = ANALYTICS_EVENTS.TTD_GRID.SECTION_VIEWED;

export const TTD_GRID_PAGE_SECTIONS = {
	TRUST_MARKERS: 'Trust Markers',
	REVIEWS: CITY_PAGE.REVIEWS,
	HOW_HO_WORKS: HOME_PAGE.HOW_HO_WORKS,
};

export const TTD_GRID_SECTION_RANKS = {
	TRUST_MARKERS: 2,
	REVIEWS: 3,
	HOW_HO_WORKS: 4,
};

export const TTD_GRID_PLACEHOLDER_HEIGHTS = {
	TRUST_MARKERS: '300px',
	REVIEWS: { desktop: '28.75rem', mobile: '28.125rem' },
};
