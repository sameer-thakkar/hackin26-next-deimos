import { trackSectionViews } from 'Utils/analytics';

import { ANALYTICS_EVENTS, CITY_PAGE } from 'Constants/analytics';

export const topCollectionsSectionTracking = trackSectionViews(
	ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
	CITY_PAGE.TOP_10_TRENDING_THINGS_TO_DO,
);

export const itinerariesSectionTracking = trackSectionViews(
	ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
	CITY_PAGE.MOST_LOVED_ITINERARIES,
);

export const topOffersSectionTracking = trackSectionViews(
	ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
	CITY_PAGE.DEAL_OR_NO_DEAL,
);

export const personaSectionTracking = trackSectionViews(
	ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
	CITY_PAGE.PERSONA_AFFINITY,
);

export const productListSectionTracking = trackSectionViews(
	ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
	CITY_PAGE.CITY_VERTICAL_PRODUCT_FEED,
);

export const browseByThemesSectionTracking = trackSectionViews(
	ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
	CITY_PAGE.BROWSE_BY_THEMES,
);

export const nearbyCitiesSectionTracking = trackSectionViews(
	ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
	CITY_PAGE.NEARBY_CITIES,
);

export const experiencesSectionTracking = (ref: any, sectionTitle: string) =>
	trackSectionViews(
		ANALYTICS_EVENTS.CITY_PAGE.SECTION_VIEWED,
		sectionTitle,
	)(ref);
