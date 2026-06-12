import {
	CARD_TYPE_STANDARD,
	FILTER_TYPE_BY_ID,
	PRODUCT_SOURCE_LABEL,
	SRP_ZONE,
} from 'Containers/common/searchPageV2/constants';
import type {
	TCollectionCardClickArgs,
	TFilterPillClickArgs,
	TOverallFilterAppliedArgs,
	TProductCardClickArgs,
	TSearchContext,
	TShowMoreClickArgs,
} from 'Containers/common/searchPageV2/types';

import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { PAGE_TYPE } from 'Constants/constants';

export const trackSrpProductCardClicked = ({
	product,
	index,
	zone,
	query,
	cityContext,
}: TProductCardClickArgs) => {
	trackEvent({
		eventName: ANALYTICS_EVENTS.EXPERIENCE_CARD_CLICKED,
		[ANALYTICS_PROPERTIES.TGID]: product.id,
		[ANALYTICS_PROPERTIES.EXPERIENCE_NAME]: product.displayName,
		[ANALYTICS_PROPERTIES.COLLECTION_ID]: product.primaryCollection?.id,
		[ANALYTICS_PROPERTIES.COLLECTION_NAME]:
			product.primaryCollection?.displayName,
		[ANALYTICS_PROPERTIES.CATEGORY_ID]: product.primaryCategory?.id,
		[ANALYTICS_PROPERTIES.CATEGORY_NAME]:
			product.primaryCategory?.displayName,
		[ANALYTICS_PROPERTIES.SUB_CATEGORY_ID]: product.primarySubCategory?.id,
		[ANALYTICS_PROPERTIES.SUB_CATEGORY_NAME]:
			product.primarySubCategory?.displayName,
		[ANALYTICS_PROPERTIES.POSITION]: index,
		[ANALYTICS_PROPERTIES.RANKING]: index + 1,
		[ANALYTICS_PROPERTIES.CITY]: product.primaryCity?.code,
		...(product.source && {
			[ANALYTICS_PROPERTIES.SOURCE]: PRODUCT_SOURCE_LABEL[product.source],
		}),
		[ANALYTICS_PROPERTIES.QUERY]: query,
		[ANALYTICS_PROPERTIES.CITY_CONTEXT]: cityContext,
		[ANALYTICS_PROPERTIES.ZONE]: zone,
		[ANALYTICS_PROPERTIES.PAGE_TYPE]: PAGE_TYPE.SEARCH_LIST,
	});
};

export const trackSrpCollectionCardClicked = ({
	collection,
	index,
	zone,
	query,
	cityContext,
}: TCollectionCardClickArgs) => {
	trackEvent({
		eventName: ANALYTICS_EVENTS.COLLECTION_CARD_CLICKED,
		[ANALYTICS_PROPERTIES.COLLECTION_ID]: collection.id,
		[ANALYTICS_PROPERTIES.COLLECTION_NAME]: collection.displayName,
		[ANALYTICS_PROPERTIES.CARD_TYPE]: CARD_TYPE_STANDARD,
		[ANALYTICS_PROPERTIES.POSITION]: index,
		[ANALYTICS_PROPERTIES.RANKING]: index + 1,
		[ANALYTICS_PROPERTIES.QUERY]: query,
		[ANALYTICS_PROPERTIES.CITY_CONTEXT]: cityContext,
		[ANALYTICS_PROPERTIES.PAGE_TYPE]: PAGE_TYPE.SEARCH_LIST,
		[ANALYTICS_PROPERTIES.ZONE]: zone,
	});
};

export const trackSrpFilterPillClicked = ({
	filterId,
	item,
	query,
	cityContext,
}: TFilterPillClickArgs) => {
	trackEvent({
		eventName: ANALYTICS_EVENTS.FILTER_PILL_CLICKED,
		[ANALYTICS_PROPERTIES.FILTER_TYPE]: FILTER_TYPE_BY_ID[filterId],
		[ANALYTICS_PROPERTIES.FILTER_VALUE]: item.label,
		...(item.isSelected !== undefined && {
			[ANALYTICS_PROPERTIES.IS_SELECTED]: item.isSelected,
		}),
		[ANALYTICS_PROPERTIES.QUERY]: query,
		[ANALYTICS_PROPERTIES.CITY_CONTEXT]: cityContext,
		[ANALYTICS_PROPERTIES.PAGE_TYPE]: PAGE_TYPE.SEARCH_LIST,
		[ANALYTICS_PROPERTIES.ZONE]: SRP_ZONE.GRID,
	});
};

export const trackSrpOverallFilterApplied = ({
	filterId,
	selectedItems,
	query,
	cityContext,
}: TOverallFilterAppliedArgs) => {
	const appliedValues = selectedItems
		.filter(i => i.isSelected)
		.map(i => i.label)
		.join(', ');
	trackEvent({
		eventName: ANALYTICS_EVENTS.OVERALL_FILTER_APPLIED,
		[ANALYTICS_PROPERTIES.FILTER_TYPE]: FILTER_TYPE_BY_ID[filterId],
		[ANALYTICS_PROPERTIES.FILTER_VALUE]: appliedValues,
		[ANALYTICS_PROPERTIES.QUERY]: query,
		[ANALYTICS_PROPERTIES.CITY_CONTEXT]: cityContext,
		[ANALYTICS_PROPERTIES.PAGE_TYPE]: PAGE_TYPE.SEARCH_LIST,
		[ANALYTICS_PROPERTIES.ZONE]: SRP_ZONE.GRID,
	});
};

export const trackSrpShowMoreClicked = ({
	offset,
	query,
	cityContext,
}: TShowMoreClickArgs) => {
	trackEvent({
		eventName: ANALYTICS_EVENTS.SHOW_MORE_CLICKED,
		[ANALYTICS_PROPERTIES.OFFSET]: offset,
		[ANALYTICS_PROPERTIES.QUERY]: query,
		[ANALYTICS_PROPERTIES.CITY_CONTEXT]: cityContext,
		[ANALYTICS_PROPERTIES.PAGE_TYPE]: PAGE_TYPE.SEARCH_LIST,
		[ANALYTICS_PROPERTIES.ZONE]: SRP_ZONE.GRID,
	});
};

export const trackSrpSeeAllClicked = ({
	query,
	cityContext,
}: TSearchContext) => {
	trackEvent({
		eventName: ANALYTICS_EVENTS.CITY_PAGE.SEE_ALL_CLICKED,
		[ANALYTICS_PROPERTIES.QUERY]: query,
		[ANALYTICS_PROPERTIES.CITY_CONTEXT]: cityContext,
		[ANALYTICS_PROPERTIES.PAGE_TYPE]: PAGE_TYPE.SEARCH_LIST,
		[ANALYTICS_PROPERTIES.ZONE]: SRP_ZONE.WORLDWIDE_CAROUSEL,
	});
};

export const trackSrpProductCarouselScrolled = ({
	query,
	cityContext,
}: TSearchContext) => {
	trackEvent({
		eventName: ANALYTICS_EVENTS.PRODUCT_CAROUSEL_SCROLLED,
		[ANALYTICS_PROPERTIES.QUERY]: query,
		[ANALYTICS_PROPERTIES.CITY_CONTEXT]: cityContext,
		[ANALYTICS_PROPERTIES.PAGE_TYPE]: PAGE_TYPE.SEARCH_LIST,
		[ANALYTICS_PROPERTIES.ZONE]: SRP_ZONE.WORLDWIDE_CAROUSEL,
	});
};

export const trackSrpCollectionCarouselScrolled = ({
	query,
	cityContext,
}: TSearchContext) => {
	trackEvent({
		eventName: ANALYTICS_EVENTS.COLLECTION_CAROUSEL_SCROLLED,
		[ANALYTICS_PROPERTIES.QUERY]: query,
		[ANALYTICS_PROPERTIES.CITY_CONTEXT]: cityContext,
		[ANALYTICS_PROPERTIES.PAGE_TYPE]: PAGE_TYPE.SEARCH_LIST,
		[ANALYTICS_PROPERTIES.ZONE]: SRP_ZONE.COLLECTIONS_CAROUSEL,
	});
};
