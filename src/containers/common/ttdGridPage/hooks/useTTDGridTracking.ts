import { useCallback, useEffect, useRef } from 'react';

import type {
	TGridCardClickParams,
	TUseTTDGridTrackingParams,
} from 'Containers/common/ttdGridPage/types';

import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import { getProductSourceCounts } from 'Utils/ttdUtils';

import { getExperimentTracked } from 'Reducers/experiments';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { PAGE_TYPE } from 'Constants/constants';
import { EXPERIMENT_NAMES } from 'Constants/experiments';

export const useTTDGridTracking = ({
	products,
	highlightedProductId,
	cityCode,
	clusterId,
}: TUseTTDGridTrackingParams) => {
	const showMoreClickCountRef = useRef(0);
	const hasTrackedPageViewRef = useRef(false);
	const tracked = useAppSelector(state =>
		getExperimentTracked(state, EXPERIMENT_NAMES.TTD_GRID),
	);

	useEffect(() => {
		if (hasTrackedPageViewRef.current || !tracked) return;
		hasTrackedPageViewRef.current = true;

		const {
			numProductsReturnedByRankingApi,
			numProductsReturnedByCityApi,
		} = getProductSourceCounts(products);

		trackEvent({
			eventName: ANALYTICS_EVENTS.TTD_GRID.PAGE_VIEWED,
			[ANALYTICS_PROPERTIES.CITY]: cityCode,
			[ANALYTICS_PROPERTIES.TTD_GRID
				.NUM_PRODUCTS_RETURNED_BY_RANKING_API]:
				numProductsReturnedByRankingApi,
			[ANALYTICS_PROPERTIES.TTD_GRID.NUM_PRODUCTS_RETURNED_BY_CITY_API]:
				numProductsReturnedByCityApi,
			[ANALYTICS_PROPERTIES.TGID]: highlightedProductId,
			...(clusterId !== null &&
				clusterId !== undefined && {
					[ANALYTICS_PROPERTIES.CLUSTER_ID]: clusterId,
				}),
		});
	}, [products, highlightedProductId, cityCode, clusterId, tracked]);

	const onCardClick = useCallback(
		({
			productId,
			productSource,
			experienceName,
			averageRating,
			totalRatingCount,
			price,
			ranking,
		}: TGridCardClickParams) => {
			trackEvent({
				eventName: ANALYTICS_EVENTS.EXPERIENCE_CARD_CLICKED,
				[ANALYTICS_PROPERTIES.AVERAGE_RATING]: averageRating,
				[ANALYTICS_PROPERTIES.EXPERIENCE_NAME]: experienceName,
				[ANALYTICS_PROPERTIES.PAGE_TYPE]: PAGE_TYPE.TTD_LANDING_PAGE,
				...(price != null && { [ANALYTICS_PROPERTIES.PRICE]: price }),
				[ANALYTICS_PROPERTIES.RANKING]: ranking,
				[ANALYTICS_PROPERTIES.NUMBER_OF_RATINGS]: totalRatingCount,
				[ANALYTICS_PROPERTIES.TGID]: productId,
				[ANALYTICS_PROPERTIES.TTD_GRID.IS_AD_PRODUCT]:
					productId === highlightedProductId,
				[ANALYTICS_PROPERTIES.TTD_GRID.PRODUCT_SOURCE]: productSource,
				[ANALYTICS_PROPERTIES.CITY]: cityCode,
			});
		},
		[highlightedProductId, cityCode],
	);

	const onShowMoreClick = useCallback(() => {
		showMoreClickCountRef.current += 1;

		trackEvent({
			eventName: ANALYTICS_EVENTS.SHOW_MORE_CLICKED,
			[ANALYTICS_PROPERTIES.CLICK_COUNT]: showMoreClickCountRef.current,
			[ANALYTICS_PROPERTIES.CITY]: cityCode,
			[ANALYTICS_PROPERTIES.PAGE_TYPE]: PAGE_TYPE.TTD_LANDING_PAGE,
		});
	}, [cityCode]);

	return {
		onCardClick,
		onShowMoreClick,
	};
};
