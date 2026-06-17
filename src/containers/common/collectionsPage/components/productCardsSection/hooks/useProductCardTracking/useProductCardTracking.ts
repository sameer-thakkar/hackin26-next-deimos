import { useCallback, useRef } from 'react';
import type { TProduct } from 'Zustand/entityTypes/product';

import type { TLanguages } from '@headout/espeon/constants/localisation';

import { trackEvent } from 'Utils/analytics';
import { scheduleIdleTask } from 'Utils/deferUtils';
import { getProductBoosterPresentation } from 'Utils/productBoostersUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	BOOLEAN_VALUES,
} from 'Constants/analytics';
import { PAGE_TYPE } from 'Constants/constants';

import type { UseProductCardTrackingProps } from './types';

/**
 * Custom hook to handle all product card tracking and navigation
 */
export const useProductCardTracking = ({
	lang,
}: UseProductCardTrackingProps) => {
	const intl = useIntlAdapter();
	const carouselTrackingRefs = useRef<Map<number, boolean[]>>(new Map());

	const handleCardView = useCallback(
		(product: TProduct & { position: number }) => {
			scheduleIdleTask(() => {
				const { hasBooster, boosterVolume } =
					getProductBoosterPresentation(
						intl,
						product.guestCount,
						lang as TLanguages,
					);

				trackEvent({
					eventName: ANALYTICS_EVENTS.EXPERIENCE_CARD_VIEWED,
					[ANALYTICS_PROPERTIES.TGID]: Number(product.id),
					[ANALYTICS_PROPERTIES.PAGE_TYPE]: PAGE_TYPE.COLLECTION,
					[ANALYTICS_PROPERTIES.POSITION]: product.position,
					...(hasBooster !== undefined && {
						[ANALYTICS_PROPERTIES.HAS_BOOSTER]: hasBooster
							? BOOLEAN_VALUES.TRUE
							: BOOLEAN_VALUES.FALSE,
					}),
					...(boosterVolume && {
						[ANALYTICS_PROPERTIES.BOOSTER_VOLUME]: boosterVolume,
					}),
				});
			});
		},
		[intl, lang],
	);

	const handleCardClick = useCallback(
		(product: TProduct & { position: number }) => {
			const price = product.listingPrice?.finalPrice;

			scheduleIdleTask(() =>
				trackEvent({
					eventName: ANALYTICS_EVENTS.EXPERIENCE_CARD_CLICKED,
					[ANALYTICS_PROPERTIES.AVERAGE_RATING]:
						product.ratings?.value ?? 0,
					[ANALYTICS_PROPERTIES.EXPERIENCE_NAME]: product.displayName,
					[ANALYTICS_PROPERTIES.PAGE_TYPE]: PAGE_TYPE.COLLECTION,
					...(price != null && {
						[ANALYTICS_PROPERTIES.PRICE]: price,
					}),
					[ANALYTICS_PROPERTIES.RANKING]: product.position,
					[ANALYTICS_PROPERTIES.NUMBER_OF_RATINGS]:
						product.ratings?.count ?? 0,
					[ANALYTICS_PROPERTIES.TGID]: Number(product.id),
					[ANALYTICS_PROPERTIES.POSITION]: product.position,
					[ANALYTICS_PROPERTIES.CITY]: product.primaryCity?.code,
				}),
			);
		},
		[],
	);

	const handleMediaChange = useCallback(
		(product: TProduct, index: number) => {
			const productId = Number(product.id);

			if (!carouselTrackingRefs.current.has(productId)) {
				const imageCount = product.medias?.length || 0;
				carouselTrackingRefs.current.set(
					productId,
					Array(imageCount).fill(false),
				);
			}

			const trackingArray = carouselTrackingRefs.current.get(productId);

			if (trackingArray && !trackingArray[index]) {
				scheduleIdleTask(() =>
					trackEvent({
						eventName:
							ANALYTICS_EVENTS.PRODUCT_CARD_IMAGE_CAROUSEL_CLICKED,
						[ANALYTICS_PROPERTIES.PAGE_TYPE]: PAGE_TYPE.COLLECTION,
						[ANALYTICS_PROPERTIES.RANKING]: index + 1,
						[ANALYTICS_PROPERTIES.TGID]: productId,
						[ANALYTICS_PROPERTIES.LANGUAGE]: lang,
					}),
				);
				trackingArray[index] = true;
			}
		},
		[lang],
	);

	const handleDescriptorsHover = useCallback((descriptorsLength: number) => {
		scheduleIdleTask(() =>
			trackEvent({
				eventName:
					ANALYTICS_EVENTS.CATEGORY_SUBCATEGORY_PAGE
						.COLLECTION_CARD_DESCRIPTORS_HOVERED,
				'Number of descriptors shown': descriptorsLength,
			}),
		);
	}, []);

	return {
		handleCardView,
		handleCardClick,
		handleMediaChange,
		handleDescriptorsHover,
	};
};
