import React, { createContext, useCallback, useMemo, useState } from 'react';
import { shallowEqual, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import cookie from 'nookies';

import { trackEvent } from 'Utils/analytics';
import {
	getCartExperimentName,
	getCartExperimentVariant,
} from 'Utils/crossSell/baseUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { debounce } from 'Utils/gen';
import { getBookingTgids } from 'Utils/stateUtils';
import { getQueryObjectFromUrl } from 'Utils/urlUtils';

import { COOKIE } from 'Constants/constants';
import { EXPERIMENT_NAMES } from 'Constants/experiments';

enum EVENT_NAMES {
	EXPERIMENT_VIEWED = 'Experiment Viewed',
	CROSS_SELL_PAGE_VIEWED = 'Cross-Sell Page Viewed',
	CROSS_SELL_PAGE_CTA_CLICKED = 'Cross-Sell Page CTA Clicked',
	EXPERIENCE_CARD_CLICKED = 'Experience Card Clicked',
	EXPANDED_EXPERIENCE_CARD_VIEWED = 'Expanded Experience Card Viewed',
	EXPERIENCE_VARIANT_SELECTED = 'Experience Variant Selected',
	EXPERIENCE_DATE_SELECTED = 'Experience Date Selected',
	MORE_DATES_CLICKED = 'More Dates Clicked',
	EXPERIENCE_PAX_UPDATED = 'Experience PAX Updated',
	ADD_TO_ORDER_CTA_CLICKED = 'Add to Order CTA Clicked',
	ERROR_VIEWED = 'Error Viewed',
	SWIPESHEET_VIEWED = 'Swipesheet Viewed',
	SWIPESHEET_CLOSED = 'Swipesheet Closed',
	CALENDAR_OPENED = 'Calendar Opened',
	CALENDAR_CLOSED = 'Calendar Closed',
	ORDER_DETAILS_CTA_CLICKED = 'Order Details CTA Clicked',
	NEXT_CTA_CLICKED = 'Next CTA Clicked',
	CHECKOUT_STARTED = 'Checkout Started',
	CHECKOUT_PAGE_CTA_CLICKED = 'Checkout Page CTA Clicked',
	ORDER_COMPLETED = 'Order Completed',
	CONFIRM_DELETION_CTA_CLICKED = 'Confirm Deletion CTA Clicked',
	KEEP_EXPERIENCE_CTA_CLICKED = 'Keep Experience CTA Clicked',
	RECOMMENDATION_CARD_VIEWED = 'Recommendation Card Viewed',
	ADD_ON_PAGE_VIEWED = 'Add On Page Viewed',
	ADD_ON_ADDED = 'Add On Added',
	ADD_ON_PAX_UPDATED = 'Add On Pax Updated',
	ADD_ON_CTA_CLICKED = 'Add On CTA Clicked',
}

export enum CROSS_SELL_EVENT_PROPERTIES {
	RECOMMENDATIONS_PRESENT = 'Number of Recommendations Present',
	CART_ITEMS = 'Number of TGIDs in Cart',
	ADD_TO_ORDER = 'Add to Order',
	ORDER_DETAILS = 'Order Details',
	DELETE = 'DELETE',
	EXPAND_ORDER_SUMMARY = 'EXPAND_ORDER_SUMMARY',
	EXPAND_DETAILS = 'EXPAND_DETAILS',
	CTA_TYPES = 'CTA Type',
	TGID = 'TGID',
	RANK_OF_TGID = 'Rank of TGID',
	PRICE = 'Price',
	AVG_RATING = 'Average Rating',
	SWIPESHEET_TYPE = 'Swipesheet Type',
	NUMBER_OF_VARIANTS = 'Number of Variants',
	TRIGGERED_BY = 'Triggered By',
	ERROR = 'Error Message',
	EXPERIMENT_NAME = 'Experiment Name',
	EXPERIMENT_VARIANT = 'Experiment Variant',
	CATEGORY = 'Category of the TGID',
	TOUR_ID = 'Tour Id',
	VARIANT_ID = 'Variant Id',
	PAX_TYPE = 'Pax Type',
	PAX_COUNT = 'Pax Count',
	EXPERIENCE_DATE_TIME = 'Experience Date Time',
	CART_VALUE = 'Cart Value',
	FLOW_TYPE = 'Flow Type',
	IS_GROUP = 'Is Group',
	LEAD_TIME_DAYS = 'Lead Time Days',
	TOUR_GROUP_ID = 'Tour Group ID',
	IS_BASE_TGID = 'Is Base Tgid',
	CATEGORY_ID = 'Category ID',
	CATEGORY_NAME = 'Category Name',
	SUB_CATEGORY_ID = 'Sub-Category ID',
	SUB_CATEGORY_NAME = 'Sub-Category Name',
	CITY = 'City',
	EXPERIENCE_NAME = 'Experience Name',
	EXPERIENCE_DATE = 'Experience Date',
	TIMESLOTS_AVAILABLE = 'Timeslots Available',
	AVAILABLE_TOURS = 'Available Tours',
	NUMBER_OF_TOURS = 'No of Tours',
}

export enum CROSS_SELL_CTA_TYPES {
	NEXT = 'Next',
	SKIP_TO_PAYMENT = 'Skip to Payment',
	MORE_DETAILS = 'More Details',
	ORDER_DETAILS = 'Order Details',
}

export enum CROSS_SELL_SWIPESHEET_TYPES {
	DATE_SELECTION = 'Date Selection',
	VARIANT_SELECTION = 'Variant Selection',
	TIME_SELECTION = 'Time Selection',
	PAX_SELECTION = 'Pax Selection',
	ORDER_DETAILS = 'Order Details',
}

export interface ICrossSellAnalyticsContext {
	trackRecommendationsPageViewed: (
		recommendations: number,
		isAddOnFlow: boolean,
	) => void;
	trackAddOnCTAClicked: (
		ctaType: CROSS_SELL_CTA_TYPES,
		customProps?: Record<string, string | number>,
	) => void;
	trackCrossSellCTAClicked: (
		ctaType: CROSS_SELL_CTA_TYPES,
		customProps?: Record<string, string | number>,
	) => void;
	trackSkipToPaymentClicked: (
		isAddOnFlow: boolean,
		customProperties: Record<string, string | number | boolean>,
	) => void;
	trackExperienceCardClicked: (
		customProps?: Record<string, string | number>,
	) => void;
	trackExpandedCardViewed: (
		customProps?: Record<string, string | number>,
	) => void;
	trackSwipeSheetViewed: (
		type: CROSS_SELL_SWIPESHEET_TYPES,
		customProps?: Record<string, string | number>,
		variantCount?: number,
	) => void;
	trackSwipeSheetClosed: (
		type: CROSS_SELL_SWIPESHEET_TYPES,
		customProps?: Record<string, string | number>,
		variantCount?: number,
	) => void;
	trackExperienceVariantSelected: (
		customProps?: Record<string, string | number>,
	) => void;
	trackExperienceDateSelected: (
		customProps?: Record<string, string | number>,
		triggeredBy?: 'User' | 'Automatic',
	) => void;
	trackMoreDatesClicked: (
		customProperties?: Record<string, string | number>,
	) => void;
	trackExperiencePaxUpdated: (
		customProperties?: Record<string, string | number | undefined>,
	) => void;
	trackAddToOrderClicked: (
		customProperties?: Record<string, string | number>,
	) => void;
	trackErrorViewed: (
		customProperties?: Record<string, string | number>,
	) => void;
	trackOrderDetailsCTAClicked: (
		ctaType: 'Delete' | 'Expand Order Summary',
		customProperties?: Record<string, string | number>,
	) => void;
	trackConfirmDeletionCTAClicked: (
		customProperties?: Record<string, string | number>,
	) => void;
	trackKeepExperienceCTAClicked: (
		customProperties?: Record<string, string | number>,
	) => void;
	trackNextCTAClicked: (
		isAddOnFlow: boolean,
		customProperties: Record<string, string | number | boolean>,
	) => void;
	trackCheckoutStarted: (
		customProperties?: Record<string, string | number | boolean>,
	) => void;
	trackCheckoutPageCTAClicked: () => void;
	trackCalendarOpened: (
		customProperties?: Record<string, string | number | boolean>,
	) => void;
	trackCalendarClosed: (
		customProperties?: Record<string, string | number | boolean>,
	) => void;
	trackScrollIntoView: (tourGroupId: number) => void;
	trackAddOnProductAdded: (
		customProperties: Record<string, string | number | boolean>,
	) => void;
}

const ANALYTICS_CONTEXT_DEFAULT_VALUE: ICrossSellAnalyticsContext = {
	trackRecommendationsPageViewed: () => {},
	trackAddOnCTAClicked: () => {},
	trackCrossSellCTAClicked: () => {},
	trackSkipToPaymentClicked: () => {},
	trackExperienceCardClicked: () => {},
	trackExpandedCardViewed: () => {},
	trackSwipeSheetViewed: () => {},
	trackSwipeSheetClosed: () => {},
	trackExperienceVariantSelected: () => {},
	trackExperienceDateSelected: () => {},
	trackMoreDatesClicked: () => {},
	trackExperiencePaxUpdated: () => {},
	trackAddToOrderClicked: () => {},
	trackErrorViewed: () => {},
	trackOrderDetailsCTAClicked: () => {},
	trackConfirmDeletionCTAClicked: () => {},
	trackKeepExperienceCTAClicked: () => {},
	trackNextCTAClicked: () => {},
	trackCheckoutStarted: () => {},
	trackCheckoutPageCTAClicked: () => {},
	trackScrollIntoView: () => {},
	trackCalendarOpened: () => {},
	trackCalendarClosed: () => {},
	trackAddOnProductAdded: () => {},
};

const AnalyticsContext = createContext<ICrossSellAnalyticsContext>(
	ANALYTICS_CONTEXT_DEFAULT_VALUE,
);

const CrossSellAnalyticsProvider: React.FC<React.PropsWithChildren<{}>> = ({
	children,
}) => {
	const cookies = cookie.get();
	const hsid = cookies[COOKIE.SANDBOX_ID];

	const [numberOfRecommendationsPresent, setRecommendationsPresent] =
		useState<number>(0);
	const { numberOfCartItems } = useSelector(
		state => ({
			numberOfCartItems: (getBookingTgids(state) ?? []).length,
		}),
		shallowEqual,
	);
	const router = useRouter();
	const { isAddOnFlow } = getQueryObjectFromUrl(router.asPath) as Record<
		string,
		string
	>;

	const commonEventProperties = useMemo(() => {
		const experimentName = getCartExperimentName(
			true,
			Boolean(isAddOnFlow),
		);
		const experimentVariant = getCartExperimentVariant(
			hsid,
			true,
			Boolean(isAddOnFlow),
		);

		return {
			[CROSS_SELL_EVENT_PROPERTIES.EXPERIMENT_NAME]: experimentName,
			[CROSS_SELL_EVENT_PROPERTIES.EXPERIMENT_VARIANT]: experimentVariant,
		};
	}, [hsid]);

	const trackRecommendationsPageViewed = useCallback(
		(recommendationsPresent: number, isAddOnFlow: boolean = false) => {
			setRecommendationsPresent(recommendationsPresent);
			const eventName = isAddOnFlow
				? EVENT_NAMES.ADD_ON_PAGE_VIEWED
				: EVENT_NAMES.CROSS_SELL_PAGE_VIEWED;

			trackEvent({
				eventName,
				[CROSS_SELL_EVENT_PROPERTIES.RECOMMENDATIONS_PRESENT]:
					recommendationsPresent,
				[CROSS_SELL_EVENT_PROPERTIES.CART_ITEMS]: numberOfCartItems,
				...commonEventProperties,
			});
		},
		[numberOfCartItems, commonEventProperties],
	);

	const trackCrossSellCTAClicked = useCallback(
		(
			ctaType: CROSS_SELL_CTA_TYPES,
			customProperties: Record<string, number | string> = {},
		) => {
			trackEvent({
				eventName: EVENT_NAMES.CROSS_SELL_PAGE_CTA_CLICKED,
				[CROSS_SELL_EVENT_PROPERTIES.CTA_TYPES]: ctaType,
				[CROSS_SELL_EVENT_PROPERTIES.CART_ITEMS]: numberOfCartItems,
				...commonEventProperties,
				...customProperties,
			});
		},
		[commonEventProperties, numberOfCartItems],
	);

	const trackAddOnCTAClicked = useCallback(
		(
			ctaType: CROSS_SELL_CTA_TYPES,
			customProperties: Record<string, number | string> = {},
		) => {
			trackEvent({
				eventName: EVENT_NAMES.ADD_ON_CTA_CLICKED,
				[CROSS_SELL_EVENT_PROPERTIES.CTA_TYPES]: ctaType,
				[CROSS_SELL_EVENT_PROPERTIES.CART_ITEMS]: numberOfCartItems,
				...commonEventProperties,
				...customProperties,
			});
		},
		[numberOfCartItems, commonEventProperties],
	);

	const trackSkipToPaymentClicked = useCallback(
		(
			isAddOnFlow: boolean,
			customProperties: Record<string, string | number | boolean>,
		) => {
			if (isAddOnFlow) {
				trackAddOnCTAClicked(CROSS_SELL_CTA_TYPES.SKIP_TO_PAYMENT, {
					[CROSS_SELL_EVENT_PROPERTIES.RECOMMENDATIONS_PRESENT]:
						numberOfRecommendationsPresent,
					[CROSS_SELL_EVENT_PROPERTIES.CART_ITEMS]: numberOfCartItems,
					...customProperties,
				});
			} else {
				trackCrossSellCTAClicked(CROSS_SELL_CTA_TYPES.SKIP_TO_PAYMENT, {
					[CROSS_SELL_EVENT_PROPERTIES.RECOMMENDATIONS_PRESENT]:
						numberOfRecommendationsPresent,
					[CROSS_SELL_EVENT_PROPERTIES.CART_ITEMS]: numberOfCartItems,
				});
			}
		},
		[
			numberOfCartItems,
			numberOfRecommendationsPresent,
			trackCrossSellCTAClicked,
		],
	);

	const trackExperienceCardClicked = useCallback(
		(customProperties: Record<string, string | number> = {}) => {
			trackEvent({
				eventName: EVENT_NAMES.EXPERIENCE_CARD_CLICKED,
				[CROSS_SELL_EVENT_PROPERTIES.CART_ITEMS]: numberOfCartItems,
				...commonEventProperties,
				...customProperties,
			});
		},
		[commonEventProperties, numberOfCartItems],
	);

	const trackExpandedCardViewed = useCallback(
		(customProperties: Record<string, string | number> = {}) => {
			trackEvent({
				eventName: EVENT_NAMES.EXPANDED_EXPERIENCE_CARD_VIEWED,
				[CROSS_SELL_EVENT_PROPERTIES.CART_ITEMS]: numberOfCartItems,
				...commonEventProperties,
				...customProperties,
			});
		},
		[commonEventProperties, numberOfCartItems],
	);

	const trackSwipeSheetViewed = useCallback(
		(
			swipesheetType: CROSS_SELL_SWIPESHEET_TYPES,
			customProperties: Record<string, string | number> = {},
			numberOfVariants?: number,
		) => {
			trackEvent({
				eventName: EVENT_NAMES.SWIPESHEET_VIEWED,
				[CROSS_SELL_EVENT_PROPERTIES.CART_ITEMS]: numberOfCartItems,
				[CROSS_SELL_EVENT_PROPERTIES.SWIPESHEET_TYPE]: swipesheetType,
				[CROSS_SELL_EVENT_PROPERTIES.NUMBER_OF_VARIANTS]:
					numberOfVariants,
				...commonEventProperties,
				...customProperties,
			});
		},
		[commonEventProperties, numberOfCartItems],
	);

	const trackCalendarOpened = useCallback(
		(customProperties: Record<string, string | number | boolean> = {}) => {
			trackEvent({
				eventName: EVENT_NAMES.CALENDAR_OPENED,
				[CROSS_SELL_EVENT_PROPERTIES.CART_ITEMS]: numberOfCartItems,
				'Calendar Type': 'Regular Calendar',
				...commonEventProperties,
				...customProperties,
			});
		},
		[commonEventProperties, numberOfCartItems],
	);

	const trackCalendarClosed = useCallback(
		(customProperties: Record<string, string | number | boolean> = {}) => {
			trackEvent({
				eventName: EVENT_NAMES.CALENDAR_CLOSED,
				[CROSS_SELL_EVENT_PROPERTIES.CART_ITEMS]: numberOfCartItems,
				'Calendar Type': 'Regular Calendar',
				...commonEventProperties,
				...customProperties,
			});
		},
		[commonEventProperties, numberOfCartItems],
	);

	const trackSwipeSheetClosed = useCallback(
		(
			swipesheetType: CROSS_SELL_SWIPESHEET_TYPES,
			customProperties: Record<string, string | number> = {},
			numberOfVariants?: number,
		) => {
			trackEvent({
				eventName: EVENT_NAMES.SWIPESHEET_CLOSED,
				[CROSS_SELL_EVENT_PROPERTIES.CART_ITEMS]: numberOfCartItems,
				[CROSS_SELL_EVENT_PROPERTIES.SWIPESHEET_TYPE]: swipesheetType,
				...commonEventProperties,
				...customProperties,
				...(numberOfVariants !== undefined
					? {
							[CROSS_SELL_EVENT_PROPERTIES.NUMBER_OF_VARIANTS]:
								numberOfVariants,
					  }
					: {}),
			});
		},
		[commonEventProperties, numberOfCartItems],
	);

	const trackExperienceVariantSelected = useCallback(
		(customProperties: Record<string, string | number> = {}) => {
			trackEvent({
				eventName: EVENT_NAMES.EXPERIENCE_VARIANT_SELECTED,
				[CROSS_SELL_EVENT_PROPERTIES.CART_ITEMS]: numberOfCartItems,
				...commonEventProperties,
				...customProperties,
			});
		},
		[commonEventProperties, numberOfCartItems],
	);

	const trackExperienceDateSelected = useCallback(
		(
			customProperties: Record<string, string | number> = {},
			triggeredBy: 'User' | 'Automatic' = 'User',
		) => {
			trackEvent({
				eventName: EVENT_NAMES.EXPERIENCE_DATE_SELECTED,
				[CROSS_SELL_EVENT_PROPERTIES.CART_ITEMS]: numberOfCartItems,
				[CROSS_SELL_EVENT_PROPERTIES.TRIGGERED_BY]: triggeredBy,
				...commonEventProperties,
				...customProperties,
			});
		},
		[commonEventProperties, numberOfCartItems],
	);

	const trackMoreDatesClicked = useCallback(
		(customProperties: Record<string, string | number> = {}) => {
			trackEvent({
				eventName: EVENT_NAMES.MORE_DATES_CLICKED,
				[CROSS_SELL_EVENT_PROPERTIES.CART_ITEMS]: numberOfCartItems,
				...commonEventProperties,
				...customProperties,
			});
		},
		[commonEventProperties, numberOfCartItems],
	);

	const trackExperiencePaxUpdated = useCallback(
		(
			customProperties: Record<string, string | number | undefined> = {},
		) => {
			trackEvent({
				eventName: EVENT_NAMES.EXPERIENCE_PAX_UPDATED,
				[CROSS_SELL_EVENT_PROPERTIES.CART_ITEMS]: numberOfCartItems,
				...commonEventProperties,
				...customProperties,
			});
		},
		[commonEventProperties, numberOfCartItems],
	);

	const trackAddToOrderClicked = useCallback(
		(customProperties: Record<string, string | number> = {}) => {
			trackEvent({
				eventName: EVENT_NAMES.ADD_TO_ORDER_CTA_CLICKED,
				[CROSS_SELL_EVENT_PROPERTIES.CART_ITEMS]: numberOfCartItems,
				...commonEventProperties,
				...customProperties,
			});
		},
		[commonEventProperties, numberOfCartItems],
	);

	const trackErrorViewed = useCallback(
		(customProperties: Record<string, string | number> = {}) => {
			trackEvent({
				eventName: EVENT_NAMES.ERROR_VIEWED,
				[CROSS_SELL_EVENT_PROPERTIES.CART_ITEMS]: numberOfCartItems,
				...commonEventProperties,
				...customProperties,
			});
		},
		[commonEventProperties, numberOfCartItems],
	);

	const trackOrderDetailsCTAClicked = useCallback(
		(
			ctaType: 'Delete' | 'Expand Order Summary',
			customProperties: Record<string, string | number> = {},
		) => {
			trackEvent({
				eventName: EVENT_NAMES.ORDER_DETAILS_CTA_CLICKED,
				[CROSS_SELL_EVENT_PROPERTIES.CTA_TYPES]: ctaType,
				[CROSS_SELL_EVENT_PROPERTIES.CART_ITEMS]: numberOfCartItems,
				...commonEventProperties,
				...customProperties,
			});
		},
		[commonEventProperties, numberOfCartItems],
	);

	const trackConfirmDeletionCTAClicked = useCallback(
		(customProperties: Record<string, string | number> = {}) => {
			trackEvent({
				eventName: EVENT_NAMES.CONFIRM_DELETION_CTA_CLICKED,
				[CROSS_SELL_EVENT_PROPERTIES.CART_ITEMS]: numberOfCartItems,
				...commonEventProperties,
				...customProperties,
			});
		},
		[commonEventProperties, numberOfCartItems],
	);

	const trackKeepExperienceCTAClicked = useCallback(
		(customProperties: Record<string, string | number> = {}) => {
			trackEvent({
				eventName: EVENT_NAMES.KEEP_EXPERIENCE_CTA_CLICKED,
				[CROSS_SELL_EVENT_PROPERTIES.CART_ITEMS]: numberOfCartItems,
				...commonEventProperties,
				...customProperties,
			});
		},
		[commonEventProperties, numberOfCartItems],
	);

	const trackNextCTAClicked = useCallback(
		(
			isAddOnFlow: boolean,
			customProperties: Record<string, string | number | boolean>,
		) => {
			if (isAddOnFlow) {
				trackAddOnCTAClicked(CROSS_SELL_CTA_TYPES.NEXT, {
					[CROSS_SELL_EVENT_PROPERTIES.RECOMMENDATIONS_PRESENT]:
						numberOfRecommendationsPresent,
					[CROSS_SELL_EVENT_PROPERTIES.CART_ITEMS]: numberOfCartItems,
					...customProperties,
				});
			} else {
				trackEvent({
					eventName: EVENT_NAMES.NEXT_CTA_CLICKED,
					[CROSS_SELL_EVENT_PROPERTIES.CART_ITEMS]: numberOfCartItems,
					...commonEventProperties,
				});
			}
		},
		[commonEventProperties, numberOfCartItems],
	);

	const trackCheckoutStarted = useCallback(
		(customProperties: Record<string, string | number | boolean> = {}) => {
			trackEvent({
				eventName: EVENT_NAMES.CHECKOUT_STARTED,
				[CROSS_SELL_EVENT_PROPERTIES.CART_ITEMS]: numberOfCartItems,
				...commonEventProperties,
				...customProperties,
			});
		},
		[commonEventProperties, numberOfCartItems],
	);

	const trackCheckoutPageCTAClicked = useCallback(() => {
		trackEvent({
			eventName: EVENT_NAMES.CHECKOUT_PAGE_CTA_CLICKED,
			[CROSS_SELL_EVENT_PROPERTIES.CART_ITEMS]: numberOfCartItems,
			...commonEventProperties,
		});
	}, [commonEventProperties, numberOfCartItems]);

	const trackScrollIntoView = useCallback(
		(tourGroupId: string | number) => {
			const debouncedTrack = debounce(() => {
				trackEvent({
					eventName: EVENT_NAMES.RECOMMENDATION_CARD_VIEWED,
					[CROSS_SELL_EVENT_PROPERTIES.CART_ITEMS]: numberOfCartItems,
					[CROSS_SELL_EVENT_PROPERTIES.TGID]: tourGroupId,
					...commonEventProperties,
				});
			}, 300);

			debouncedTrack();
		},
		[commonEventProperties, numberOfCartItems],
	);

	const trackAddOnProductAdded = useCallback(
		(customProperties: Record<string, string | number | boolean>) => {
			trackEvent({
				eventName: EVENT_NAMES.ADD_ON_ADDED,
				[CROSS_SELL_EVENT_PROPERTIES.CART_ITEMS]: numberOfCartItems,
				...commonEventProperties,
				...customProperties,
			});
		},
		[numberOfCartItems, commonEventProperties],
	);

	return (
		<AnalyticsContext.Provider
			value={{
				trackRecommendationsPageViewed,
				trackCrossSellCTAClicked,
				trackSkipToPaymentClicked,
				trackExperienceCardClicked,
				trackExpandedCardViewed,
				trackSwipeSheetViewed,
				trackSwipeSheetClosed,
				trackExperienceVariantSelected,
				trackExperienceDateSelected,
				trackCheckoutPageCTAClicked,
				trackCheckoutStarted,
				trackNextCTAClicked,
				trackKeepExperienceCTAClicked,
				trackConfirmDeletionCTAClicked,
				trackOrderDetailsCTAClicked,
				trackMoreDatesClicked,
				trackErrorViewed,
				trackAddToOrderClicked,
				trackExperiencePaxUpdated,
				trackScrollIntoView,
				trackCalendarOpened,
				trackCalendarClosed,
				trackAddOnCTAClicked,
				trackAddOnProductAdded,
			}}
		>
			{children}
		</AnalyticsContext.Provider>
	);
};

export { AnalyticsContext };
export default CrossSellAnalyticsProvider;
