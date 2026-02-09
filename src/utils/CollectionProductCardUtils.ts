import type { TProduct } from '@headout/espeon/types';

import { getProductCommonProperties, trackEvent } from 'Utils/analytics';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	BOOLEAN_VALUES,
} from 'Constants/analytics';
import { strings } from 'Constants/strings';

export enum PRODUCT_CARD_EVENTS {
	MORE_DETAILS = 'MORE_DETAILS',
	CHECK_AVAILABILITY = 'CHECK_AVAILABILITY',
}

export const trackProductCardEvent = (
	eventType: PRODUCT_CARD_EVENTS,
	productCardInfo: TProduct,
	productCardPosition: number,
	lang: string,
	hasBooster?: boolean,
	boosterTimeframe?: string,
	boosterVolume?: string,
) => {
	const baseProperties = {
		[ANALYTICS_PROPERTIES.TGID]: Number(productCardInfo?.id),
		[ANALYTICS_PROPERTIES.POSITION]: productCardPosition,
		...getProductCommonProperties({
			primaryCategory: productCardInfo?.primaryCategory,
			primaryCollection: productCardInfo?.primaryCollection,
			primarySubCategory: productCardInfo?.primarySubCategory,
			reviewsDetails: productCardInfo?.reviewsDetails,
		}),
		...(hasBooster !== undefined && {
			[ANALYTICS_PROPERTIES.HAS_BOOSTER]: hasBooster
				? BOOLEAN_VALUES.TRUE
				: BOOLEAN_VALUES.FALSE,
		}),
		...(boosterTimeframe && {
			[ANALYTICS_PROPERTIES.BOOSTER_TIMEFRAME]: boosterTimeframe,
		}),
		...(boosterVolume && {
			[ANALYTICS_PROPERTIES.BOOSTER_VOLUME]: boosterVolume,
		}),
	};

	switch (eventType) {
		case PRODUCT_CARD_EVENTS.MORE_DETAILS:
			trackEvent({
				eventName: ANALYTICS_EVENTS.EXPERIENCE_MORE_DETAILS_VIEWED,
				...baseProperties,
				[ANALYTICS_PROPERTIES.CARD_TYPE]:
					ANALYTICS_PROPERTIES.PRODUCT_CARD,
				[ANALYTICS_PROPERTIES.SECTION]:
					ANALYTICS_PROPERTIES.PRODUCT_LIST,
			});
			break;

		case PRODUCT_CARD_EVENTS.CHECK_AVAILABILITY:
			trackEvent({
				eventName: ANALYTICS_EVENTS.CHECK_AVAILABILITY_CLICKED,
				...baseProperties,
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
				[ANALYTICS_PROPERTIES.EXPERIENCE_NAME]: String(
					productCardInfo?.name,
				),
				[ANALYTICS_PROPERTIES.CITY]: String(productCardInfo?.cityCode),
			});
	}
};

export const getProductCardLabels = () => ({
	mainCta: strings.CBB_CHECK_AVAIL,
	highlightsMoreDetails:
		strings.COLLECTIONS_PAGE.COMPARISON_TABLE.MORE_DETAILS,
	ratingsNew: strings.CMN_NEW,
	pricing: {
		from: strings.FROM,
		offPercentage: strings.HOHO.OFF_PERCENT,
		cashbackText: strings.GET_CASHBACK,
		priceVariesByGroupSize: strings.PRICE_VARIES_BY_GROUP_SIZE,
	},
	more: strings.MORE,
	yourPick: strings.PRODUCT_CARD.YOUR_PICK,
	descriptors: {
		FREE_CANCELLATION: strings.PPD_FREE_CANCEL,
		BOOK_NOW_PAY_LATER: strings.RESERVE_NOW_PAY_LATER.BOOK_NOW_PAY_LATER,
		EXTENDED_VALIDITY: strings.PPD_VALIDITY,
		DURATION: strings.DURATION,
		FLEXIBLE_DURATION: strings.PPD_FLEXIBLE_DURATION,
		FLEXIBLE_DURATION_LABEL: strings.FLEXIBLE_DURATION,
		AUDIO_GUIDE: strings.PPD_AUDIO_GUIDE,
		GUIDED_TOUR: strings.PPD_GUIDED_TOUR,
		TRANSFERS: strings.PPD_RETURN_TRANSFERS,
		HOTEL_PICKUP: strings.PPD_HOTEL_PICKUP,
		MEALS_INCLUDED: strings.PPD_MEALS_INCLUDED,
	},
	longDescriptorTexts: {
		FREE_CANCELLATION_HOURS:
			strings.FREE_CANCELLATION_BANNER.CANCELLATION_BEFORE_X_HOURS,
		FREE_CANCELLATION_DAYS:
			strings.FREE_CANCELLATION_BANNER.CANCELLATION_BEFORE_X_DAYS,
		EXTENDED_VALIDITY: strings.PPD_EXTENDED_VALIDITY,
		FLEXIBLE_DURATION: strings.PPD_FLEXIBLE_DURATION_SUBTEXT,
		BOOK_NOW_PAY_LATER_SUBTEXT:
			strings.RESERVE_NOW_PAY_LATER.BOOK_NOW_PAY_LATER_DESCRIPTOR_SUBTEXT,
	},
});
