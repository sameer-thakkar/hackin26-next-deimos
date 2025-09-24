import { useCallback, useMemo } from 'react';

import type { TProductInfo } from '@headout/espeon/components/MiniProductCard';

import { trackEvent } from 'Utils/analytics';
import { createSanitisedIdentifer, throttle } from 'Utils/gen';
import { getHumanReadableStringFromSanitizedIdentifier } from 'Utils/stringUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

import type { TCollectionInfo, TUseAnalyticsTrackingProps } from './types';

export const useAnalyticsTracking = ({
	cityCode,
	sectionHeading,
	lang,
}: TUseAnalyticsTrackingProps) => {
	const createBaseCollectionAnalyticsPayload = useCallback(
		(collectionInfo: TCollectionInfo, rank: number) => ({
			[ANALYTICS_PROPERTIES.COLLECTION_ID]: collectionInfo.id,
			[ANALYTICS_PROPERTIES.COLLECTION_NAME]:
				collectionInfo.displayName || collectionInfo.collectionName,
			[ANALYTICS_PROPERTIES.CITY]: cityCode,
			[ANALYTICS_PROPERTIES.CARD_TYPE]: 'Vertical Collection Card',
			[ANALYTICS_PROPERTIES.RANKING]: rank,
			...(createSanitisedIdentifer(sectionHeading)
				? {
						[ANALYTICS_PROPERTIES.SECTION]:
							getHumanReadableStringFromSanitizedIdentifier(
								createSanitisedIdentifer(sectionHeading),
							),
				  }
				: {}),
		}),
		[cityCode, sectionHeading],
	);

	const createBaseProductAnalyticsPayload = (
		productInfo: TProductInfo,
		productRank: number,
		collectionRank: number,
	) => ({
		[ANALYTICS_PROPERTIES.TGID]: productInfo.id,
		[ANALYTICS_PROPERTIES.EXPERIENCE_NAME]: productInfo.displayName,
		[ANALYTICS_PROPERTIES.RANKING]: productRank,
		...(collectionRank !== undefined && {
			[ANALYTICS_PROPERTIES.COLLECTION_RANKING]: collectionRank,
		}),
	});

	const trackAnalyticsEvent = useCallback(
		(
			eventName: string,
			collectionInfo: TCollectionInfo,
			collectionRank: number,
			productInfo?: TProductInfo,
			productRank?: number,
		) => {
			const basePayload = createBaseCollectionAnalyticsPayload(
				collectionInfo,
				collectionRank,
			);
			trackEvent({
				eventName,
				...basePayload,
				...(productInfo &&
					productRank &&
					createBaseProductAnalyticsPayload(
						productInfo,
						productRank,
						collectionRank,
					)),
			});
		},
		[createBaseCollectionAnalyticsPayload],
	);

	const onCollectionCardClickEvent = useCallback(
		(collectionInfo: TCollectionInfo, rank: number) =>
			trackAnalyticsEvent(
				ANALYTICS_EVENTS.COLLECTION_CARD_CLICKED,
				collectionInfo,
				rank,
			),
		[trackAnalyticsEvent],
	);

	const onCollectionCardView = useCallback(
		(collectionInfo: TCollectionInfo, rank: number) =>
			trackAnalyticsEvent(
				ANALYTICS_EVENTS.COLLECTION_CARD_VIEWED,
				collectionInfo,
				rank,
			),
		[trackAnalyticsEvent],
	);

	const onExpand = useCallback(
		(collectionInfo: TCollectionInfo, rank: number) =>
			trackAnalyticsEvent(
				ANALYTICS_EVENTS.EXPERIENCE_LIST_EXPANDED,
				collectionInfo,
				rank,
			),
		[trackAnalyticsEvent],
	);

	const onSeeAllClick = useCallback(
		(collectionInfo: TCollectionInfo, rank: number) =>
			trackAnalyticsEvent(
				ANALYTICS_EVENTS.SEE_ALL_EXPERIENCES_CTA_CLICKED,
				collectionInfo,
				rank,
			),
		[trackAnalyticsEvent],
	);

	const onExperienceCardsVisbilityChange = useCallback(
		(collectionInfo: TCollectionInfo, isVisible: boolean, rank: number) => {
			if (!isVisible) return;
			trackAnalyticsEvent(
				ANALYTICS_EVENTS.EXPERIENCE_LIST_EXPANDED,
				collectionInfo,
				rank,
			);
		},
		[trackAnalyticsEvent],
	);

	const onExperiencesScrolled = useCallback(
		(collectionInfo: TCollectionInfo, rank: number) => () =>
			trackAnalyticsEvent(
				ANALYTICS_EVENTS.COLLECTION_EXPERIENCE_LIST_SCROLLED,
				collectionInfo,
				rank,
			),
		[trackAnalyticsEvent],
	);

	const throttledScrollTracking = useMemo(
		() =>
			throttle(
				(collectionInfo: TCollectionInfo, rank: number) =>
					onExperiencesScrolled(collectionInfo, rank)(),
				400,
			),
		[onExperiencesScrolled],
	);

	const onProductClick = useCallback(
		(
			collectionInfo: TCollectionInfo,
			product: TProductInfo,
			productRank: number,
			collectionRank: number,
		) => {
			trackAnalyticsEvent(
				ANALYTICS_EVENTS.EXPERIENCE_CARD_CLICKED,
				collectionInfo,
				collectionRank,
				product,
				productRank,
			);
		},
		[trackAnalyticsEvent],
	);

	const onSeeAllCtaView = useCallback(() => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.SEE_MORE_COLLECTIONS_CTA_VIEWED,
			[ANALYTICS_PROPERTIES.CITY]: cityCode,
			[ANALYTICS_PROPERTIES.LANGUAGE]: lang,
		});
	}, [cityCode, lang]);

	const trackingContext = useMemo(
		() => ({
			onCollectionCardClick: onCollectionCardClickEvent,
			onCollectionCardView: onCollectionCardView,
			onExpand: onExpand,
			onSeeAllClick: onSeeAllClick,
			onExperinceCardsVisbilityChange: onExperienceCardsVisbilityChange,
			onExperiencesScrolled: throttledScrollTracking,
			onProductClick: onProductClick,
			onSeeAllCtaView: onSeeAllCtaView,
		}),
		[
			onCollectionCardClickEvent,
			onCollectionCardView,
			onExpand,
			onSeeAllClick,
			onExperienceCardsVisbilityChange,
			throttledScrollTracking,
			onProductClick,
			onSeeAllCtaView,
		],
	);

	return {
		trackingContext,
	};
};
