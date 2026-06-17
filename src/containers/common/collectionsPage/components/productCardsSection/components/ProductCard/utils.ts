import type { TProduct } from 'Zustand/entityTypes/product';

import type { TProductCardEvents } from 'Containers/common/collectionsPage/components/productCardsSection/components/ProductCard/types';

import { trackEvent } from 'Utils/analytics';
import { isDevelopmentEnvironment } from 'Utils/envUtils';
import { getBaseUrl } from 'Utils/urlUtils';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	BOOLEAN_VALUES,
} from 'Constants/analytics';

export const getProductCardClickUrl = ({
	product,
}: {
	product: Pick<TProduct, 'urlSlug'>;
}) => {
	const isDev = isDevelopmentEnvironment();

	const baseUrl = isDev ? '' : getBaseUrl();
	return `${baseUrl}${product.urlSlug}`;
};

export const trackProductCardEvent = ({
	eventType,
	productCardInfo,
	productCardPosition,
	lang,
	hasBooster,
	boosterVolume,
}: {
	eventType: TProductCardEvents;
	productCardInfo: TProduct;
	productCardPosition?: number;
	lang: string;
	hasBooster?: boolean;
	boosterVolume?: string;
}) => {
	const price = productCardInfo?.listingPrice?.finalPrice;

	const commonProperties = {
		[ANALYTICS_PROPERTIES.TGID]: Number(productCardInfo?.id),
		[ANALYTICS_PROPERTIES.POSITION]: productCardPosition,
		[ANALYTICS_PROPERTIES.RANKING]: productCardPosition,
		[ANALYTICS_PROPERTIES.AVERAGE_RATING]:
			productCardInfo?.ratings?.value ?? 0,
		[ANALYTICS_PROPERTIES.NUMBER_OF_RATINGS]:
			productCardInfo?.ratings?.count ?? 0,
		[ANALYTICS_PROPERTIES.EXPERIENCE_NAME]: productCardInfo?.displayName,
		[ANALYTICS_PROPERTIES.CITY]: productCardInfo?.primaryCity?.code,
		...(price != null && {
			[ANALYTICS_PROPERTIES.PRICE]: price,
		}),
		...(hasBooster !== undefined && {
			[ANALYTICS_PROPERTIES.HAS_BOOSTER]: hasBooster
				? BOOLEAN_VALUES.TRUE
				: BOOLEAN_VALUES.FALSE,
		}),
		...(boosterVolume && {
			[ANALYTICS_PROPERTIES.BOOSTER_VOLUME]: boosterVolume,
		}),
	};

	switch (eventType) {
		case 'MORE_DETAILS':
			trackEvent({
				eventName: ANALYTICS_EVENTS.EXPERIENCE_MORE_DETAILS_VIEWED,
				...commonProperties,
				[ANALYTICS_PROPERTIES.CARD_TYPE]:
					ANALYTICS_PROPERTIES.PRODUCT_CARD,
				[ANALYTICS_PROPERTIES.SECTION]:
					ANALYTICS_PROPERTIES.PRODUCT_LIST,
			});
			break;

		case 'CHECK_AVAILABILITY':
			trackEvent({
				eventName: ANALYTICS_EVENTS.CHECK_AVAILABILITY_CLICKED,
				...commonProperties,
				[ANALYTICS_PROPERTIES.DISCOUNT]:
					Number(productCardInfo?.listingPrice?.originalPrice) >
					Number(productCardInfo?.listingPrice?.finalPrice),
				[ANALYTICS_PROPERTIES.DISPLAY_CURRENCY]: String(
					productCardInfo?.listingPrice?.currencyCode,
				),
				[ANALYTICS_PROPERTIES.PLACEMENT]:
					ANALYTICS_PROPERTIES.PRODUCT_CARD,
				[ANALYTICS_PROPERTIES.DISPLAY_PRICE]: Number(
					productCardInfo?.listingPrice?.finalPrice,
				),
				[ANALYTICS_PROPERTIES.LANGUAGE]: lang,
			});
			break;
	}
};
