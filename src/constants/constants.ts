/**
 * Generic constants used throughout
 */
import type { TCityLastMonthBookingsData } from 'Components/mobile/topAttractionSectionV2/components/verticalCollectionCard/types';

import { strings } from './strings';

// @NOTE: IMPORTANT. If you are changing the versions.
// All of our users current store data is cleared. We need to do this ONLY when
// previous store schema is not supported anymore. not for additions.
// Make sure you are clear on that before bumping up the number
export const STORE_JS_VERSION = '0.2.3';

export const DATA_SOURCE_TYPE = {
	API: 'API',
	STORE: 'STORE',
	LOCAL_STORAGE: 'LOCAL_STORAGE',
};

export const PRICE_RANGE_DELIMETER = '~';

export const PRICE_FETCH_STATUS = {
	IN_PROGRESS: 'IN_PROGRESS',
	NOT_FETCHED: 'NOT_FETCHED',
	COMPLETE: 'COMPLETE',
};

export const TOUR_TYPE = {
	TOUR: 'TOUR',
	ACTIVITY: 'ACTIVITY',
	TRANSFER: 'TRANSFER',
	EVENT: 'EVENT',
	ATTRACTION: 'ATTRACTION',
	ONE_TIME: 'ONE_TIME',
};

export const DROPDOWN_TYPES = {
	CUSTOMER_FIELD: 'Customer Field',
	PAYMENT_OPTIONS: 'Payment Options',
	PAYMENT_FIELD: 'Payment Field',
};

export const STORE_ENTITY_TYPE = {
	CITIES_LIST: 'CITIES_LIST',
	CURRENT_CITY_CODE: 'CURRENT_CITY_CODE',
	CURRENT_CURRENCY: 'CURRENT_CURRENCY',
	LOCATION_CURRENCY: 'LOCATION_CURRENCY',
	CART_ABANDONMENT_TRACKER: 'CART_ABANDONMENT_TRACKER',
	PRODUCT_LIST: 'PRODUCT_LIST',
	CATEGORIES_LIST: 'CATEGORIES_LIST',
	PRODUCT: 'PRODUCT',
	BOOKINGS: 'BOOKINGS',
	SEAT_SVG: 'SEAT_SVG',
	USER: 'USER',
	STORE_VERSION: 'STORE_VERSION',
};

export const BANNER_IMAGE_SIZE = {
	DESKTOP: {
		HEIGHT: 500,
		WIDTH: 1200,
	},
	MOBILE: {
		HEIGHT: 400,
		WIDTH: 343,
	},
};

export const PRODUCT_BANNER_SIZE = {
	DESKTOP: {
		HEIGHT: 450,
		WIDTH: 720,
	},
	MOBILE: {
		HEIGHT: 310,
		WIDTH: 496,
	},
};

export const BOOKING_FLOW_TYPE = {
	SEATMAP: 'SEATMAP',
	SVG: 'SVG',
	COMBO: 'COMBO',
	NORMAL: 'NORMAL',
	RESERVATION: 'RESERVE',
	OPEN_DATED: 'OPEN_DATED',
	PRIVATE_AIRPORT_TRANSFER: 'PRIVATE_AIRPORT_TRANSFER',
	SHARED_AIRPORT_TRANSFER: 'SHARED_AIRPORT_TRANSFER',
	HOP_ON_HOP_OFF: 'HOP_ON_HOP_OFF',
	PROPERTY_SELECTION: 'PROPERTY_SELECTION',
	GUIDED_TOUR_PROPERTY_SELECTION: 'GUIDED_TOUR_PROPERTY_SELECTION',
};

export const BOOKING_FLOW_STAGE = {
	CONTENT: 'content',
	SELECT: 'select',
	CHECKOUT: 'checkout',
	COMBO_UPSELL: 'upgrade-your-experience',
	/* SVG FLOW */
	SVG_SELECT: 'svg-select',
	SVG_VARIANT: 'svg-variant',
	/* SEATMAP FLOW */
	EXTERNAL_SEATMAP_SELECT: 'seatmap-iframe-select',
	SEATMAP_SELECT: 'seatmap-select',
	SEATMAP_VARIANT: 'seatmap-variant',
	SEATMAP_CHECKOUT: 'seatmap-checkout',
	/* POST-CHECKOUT */
	CONFIRMATION: 'confirmation',
	/* SEPARATED-ROUTES */
	RECOMMENDATIONS: 'recommendations',
};

export const POST_CHECKOUT_STAGES = [BOOKING_FLOW_STAGE.CONFIRMATION];

export const TGID_INDEPENDENT_BOOKING_FLOW_STAGES = [
	BOOKING_FLOW_STAGE.RECOMMENDATIONS,
	BOOKING_FLOW_STAGE.CHECKOUT,
];

export const BOOKING_FLOW_CHECKOUT_STAGES = [
	BOOKING_FLOW_STAGE.CHECKOUT,
	BOOKING_FLOW_STAGE.SEATMAP_CHECKOUT,
];

export const BOOKING_FLOW_TOP_LEVEL_ROUTES = ['book', ...POST_CHECKOUT_STAGES];

export const BOOKING_FLOW_SUBSTAGE = {
	TIME: 'time',
	PAX: 'pax',
	RESERVATION_DETAILS: 'reservation-details',
};

export const BOOKING_STATUS = {
	ON_REQUEST: 'ON_REQUEST',
	PENDING: 'PENDING',
	SUCCESSFUL: 'SUCCESSFUL',
	ERROR: 'ERROR',
	UNCAPTURED: 'UNCAPTURED',
};

export const ORDER_STATUS_TYPES = {
	PENDING: 'PENDING',
	COMPLETED: 'COMPLETED',
	CANCELLED: 'CANCELLED',
	UNCAPTURED: 'UNCAPTURED',
};

export const PAYMENT_POLLING_STATE = {
	CONTINUE: 'CONTINUE',
	STOP: 'STOP',
};

export const PAGE_TYPE = {
	HOME: 'Home Page',
	CITY: 'City Page',
	CITY_CONTENT: 'City Content Page',
	PERSONA: 'Persona Page',
	SEARCH_LIST: 'Search Results Page',
	TOUR_LIST: 'TOUR_LIST',
	COLLECTION: 'Collection Page',
	DAY_TRIPS_COLLECTION: 'Day Trips Collection Page',
	CATEGORY: 'Category Page',
	SUB_CATEGORY: 'Sub Category Page',
	CATEGORY_TAB: 'Category Tab Page',
	EXPERIENCE: 'Experience Page',
	REVIEW: 'Review Page',
	CITIES_SITEMAP: 'Cities Sitemap Page',
	COLLECTIONS_SITEMAP: 'Collections Sitemap Page',
	PRODUCT_CARD: 'Product Card Page',
	PRODUCT_CARD_LIST: 'Product Card List Page',
	ORDER_STATUS: 'Order Status Page',
	ABOUT_US: 'About Us Page',
	ACCOUNT: 'Account Page',
	PRIVACY_POLICY: 'Privacy Policy Page',
	TERMS_OF_USE: 'Terms Of Use Page',
	CANCELLATION_POLICY: 'Cancellation Policy Page',
	APP_SHOWCASE: 'App Showcase Page',
	EMBED_CREATE: 'Embed Create Page',
	HELP: 'Help Page',
	BOOKING: 'Booking Page',
	SELECT: 'Select Page',
	TOURS: 'Tours Page',
	CHECKOUT: 'Checkout Page',
	ORDER_CONFIRMATION: 'Bookings Confirmation Page',
	REFERRAL: 'Referral Page',
	SCHOLARSHIP: 'Scholarship Page',
	ERROR: 'Error Page',
	NOT_FOUND: 'Page Not Found',
	PLACES_TO_VISIT: 'Places to visit Page',
	SEATS: 'Seats Page',
	STUDENT_GRADUATE_DISCOUNT: 'Student & Graduate Discount Page',
	VOUCHER: 'Vouchers',
	MANAGE_BOOKING: 'Manage Booking',
	COMBO_UPSELL: 'Combo Upsell',
	APP_PUSH_PAGE: 'App Download Nudge Page',
	RECOMMENDATIONS: 'Recommendations Page',
};

export const COLLECTION_TYPE = {
	POI: 'POI',
	DAY_TRIPS: 'Day Trips',
};

export const CATEGORY_TYPE = {
	CATEGORY: 'Category',
	SUB_CATEGORY: 'Sub-Category',
};

export const PROFILE_TYPE = {
	PER_PERSON: 'PER_PERSON',
	PER_GROUP: 'PER_GROUP',
} as const;

export const NODE_ENV = {
	DEV: 'development',
	TEST: 'test',
	STAGE: 'stage',
	PROD: 'production',
	ONDEMAND: 'ondemand',
};

export const CDN_IMGIX_BASE_SERVER = 'cdn-imgix.headout.com';

export const CDN_IMGIX_OPEN_BASE_SERVER = 'cdn-imgix-open.headout.com';

export const CDN_IMGIX_PRISMIC = 'images.prismic.io';

export const INVENTORY_TYPE = {
	FIXED_START_FIXED_DURATION: 'FIXED_START_FIXED_DURATION',
	FIXED_START_FLEXIBLE_DURATION: 'FIXED_START_FLEXIBLE_DURATION',
	FLEXIBLE_START_FIXED_DURATION: 'FLEXIBLE_START_FIXED_DURATION',
	FLEXIBLE_START_FLEXIBLE_DURATION: 'FLEXIBLE_START_FLEXIBLE_DURATION',
};

export const INVENTORY_START_TYPE = {
	FIXED_START: 'FIXED_START',
	FLEXIBLE_START: 'FLEXIBLE_START',
};

export const INVENTORY_DURATION_TYPE = {
	FIXED_DURATION: 'FIXED_DURATION',
	FLEXIBLE_DURATION: 'FLEXIBLE_DURATION',
};

export const AVAILABILITY_TYPE = {
	LIMITED: 'LIMITED',
	UNLIMITED: 'UNLIMITED',
};

export const PAX_TYPES = {
	GROUP: 'GROUP',
	ADULT: 'ADULT',
};

export const TIME = {
	SECONDS_IN_YEARS: 365 * 24 * 60 * 60,
	SECONDS_IN_MONTH: 24 * 60 * 60 * 30,
	SECONDS_IN_DAY: 24 * 60 * 60,
	SECONDS_IN_HOUR: 60 * 60,
	SECONDS_IN_MINUTE: 60,
	IN_YEARS: 365 * 24 * 60 * 60 * 1000,
	IN_DAYS: 24 * 60 * 60 * 1000,
	IN_HOURS: 60 * 60 * 1000,
	IN_MINUTES: 60 * 1000,
	IN_SECONDS: 1000,
};

export const DEVICE_TYPE = {
	DESKTOP: 'DESKTOP',
	MOBILE: 'MOBILE',
	COMMON: 'COMMON',
};

export const EVENTS = {
	WINDOW: {
		MESSAGE: 'message',
	},
};

export const GTM_KEY_PROD = {
	COMMON: 'GTM-NPMNPB',
};

export const GTM_KEY_TEST = {
	COMMON: 'GTM-5NXSKCP',
};

export const GTM_AUTH_DEV = '8pwO-VJc8ITZdfyLd4gB9g';
export const GTM_AUTH_PROD = 'gjKqx84Vs2f3zwF3HUVSdg';
export const GTM_PREVIEW_DEV = 'env-305';
export const GTM_PREVIEW_PROD = 'env-1';

export const GTM_KEY_EXT = {
	LTD: 'GTM-KRXWM4G',
	BRITISH_THEATRE: 'GTM-MVRNRPH4',
};

export const SMARTLOOK_KEY = '17ca818c8a439f21ae5591ffe88899bdd1b690e3';

export const GCLOUD_KEY = {
	PROD: 'AIzaSyASJdYx_PaF1NYURepT0FuEgqJIgy0wt30',
	TEST: 'AIzaSyAOiMzGkoNkmH9nBDyXxBi_HMEcVQEDyAI',
	DEV: 'AIzaSyBmvsC5WXgrpLMSYDt7VCF1IiIKpUQS818',
};

export const AMPLITUDE_KEY = {
	PROD: '0d0bf3b04d91a9a79926398eca5cac45',
	SANDBOX: '9d33325a1028921e1dc2174dc0527722',
};

const FINGERPRINT_PUBLIC_API_KEY = {
	LIVE: 'FKrnFQBPaWEB22nmjlmq',
	TEST: 'BFaaW5eyryIPB37yAwdm',
} as const;

export const FINGERPRINT_CONFIG = {
	LIVE: {
		PUBLIC_KEY: FINGERPRINT_PUBLIC_API_KEY.LIVE,
		SCRIPT_PATTERN: `https://metrics.headout.com/web/v3/${FINGERPRINT_PUBLIC_API_KEY.LIVE}/loader_v3.8.1.js`,
		ENDPOINT: 'https://metrics.headout.com',
	},
	TEST: {
		PUBLIC_KEY: FINGERPRINT_PUBLIC_API_KEY.TEST,
		SCRIPT_PATTERN: `https://fpjscdn.net/v3/${FINGERPRINT_PUBLIC_API_KEY.TEST}/loader_v3.8.1.js`,
		ENDPOINT: 'https://fpjscdn.net',
	},
} as const;

export const BANNER_NON_CITY_KEY = 'NON_CITY_SPECIFIC';

export const OPENGRAPH_VIDEO_URL =
	'https://cdn-imgix-open.headout.com/opengraph/headout.mp4';

export const BANNER_HOMEPAGE = {
	imageUrl:
		'https://cdn-imgix-open.headout.com/flaps/non-city-specific/desktop/headout-default-banner-desktop.png',
	redirectUrl: '',
};

export const BANNER_HOMEPAGE_MOBILE = {
	imageUrl:
		'https://cdn-imgix-open.headout.com/flaps/non-city-specific/web/headout-default-banner-mobile-1.png',
	alt: '',
	imageHtml: '',
	redirectUrl: '',
};

export const BANNER_IMAGE_URLS = [
	'https://cdn-imgix-open.headout.com/flaps/non-city-specific/desktop/headout-default-banner-desktop.png',
];

export const BANNER_IMAGE_URLS_CITY_PAGE_DESKTOP = [
	'https://cdn-imgix-open.headout.com/flaps/non-city-specific/desktop/headout-default-banner-desktop-1.png',
];

export const BANNER_IMAGE_URLS_MOBILE = [
	'https://cdn-imgix-open.headout.com/flaps/non-city-specific/web/headout-default-banner-mobile.png',
];

export const BANNER_IMAGE_URLS_CITY_PAGE_MOBILE = [
	'https://cdn-imgix-open.headout.com/flaps/non-city-specific/web/headout-default-banner-mobile-1.png',
];

export const ACTIVITY_TYPES = {
	KEY_PRESS: 'Key Press',
	SCROLL: 'Scroll',
	CLICK: 'Click',
	TAP: 'Tap',
	MOUNT: 'Mount',
	BLUR: 'Blur',
	FOCUS: 'Focus',
};

export const COOKIE = {
	GOOGLE_TRANSLATE: 'googtrans',
	CURRENT_CITY_CODE: 'currentCityCode',
	CURRENT_CURRENCY: 'currentCurrency',
	LOCATION_CURRENCY: 'locationCurrency',
	IS_SIGNED_IN: 'is-signed-in',
	HEADOUT_ACCESS_TOKEN: 'h-at',
	CONCIERGE_USER_TOKEN: 'user.token',
	USER_PROFILE_TYPE: 'user-profile-type',
	SANDBOX_ID: 'h-sid',
	CURRENT_CHANNEL: 'currentChannel',
	IS_DISPLAY_TRAFFIC: 'isDisplayTraffic',
	LOCATION_POPUP: 'locationPopup',
	CONTENT_LANG: 'content_lang',
	USER_AGENT: 'user-agent',
	REDIRECTION_TO_NEXT_JS: 'redirection_to_nextjs',
	DEBUG_MODE: 'debug_mode',
	ORIGINAL_HOST_URL: 'original_host_url',
	BOOKING_FLOW_SERVER_REDIRECTION: 'booking-flow-server-redirection',
	AFFILIATE_CODE: 'affiliate_code',
	AFFILIATE_UTM_INFO: 'affiliate_utm_info',
	TRAVELPAYOUTS_SUB_ID: 'sub_id',
	TIME_URGENCY_SHOWN: 'time-urgency-shown',
	CLARITY_PROJECT_ID: 'clarity-pid',
	LOGIN_SUCCESS_TRACKER: 'magic-signin-success',
	CASHBACK_EXP_VIEWED: 'cshbck-exp',
	IMPACT_CLICK_ID: 'irclickid',
	EXPERIMENT_OVERRIDE: 'experimentOverride',
	LIVE_INVENTORY: 'live-inventory',
	CONSENT_POLICY_STATE: 'consent-state',
	HEADOUT_ATTRIBUTION_TRACKER: 'h-attr',
	TTD_TGIDS: 'ttd-tgids',
	PARTNER_TRACE_ID: 'partner-trace-id',
	USER_PREFERENCES: 'user-preferences',
	COUNTRY_CODE: 'countryCode',
};

export const PROMOTION_TYPES = {
	TTD: 'ttd',
	BAC: 'bac',
} as const;

export const IMPACT_AFFILIATE_CODE = 'V8ODIn';

export const CUSTOM_HEADER = {
	ORIGIN: 'h-origin',
	AFFILIATE_CODE: 'affiliate-code',
	FORWARDED_COUNTRY_CODE: 'X-Forwarded-Country-Code',
	PROMO_DETAILS: 'X-Promo-Details',
	PARTNER_TRACE_ID: 'partner-trace-id',
	HEADOUT_FEES: 'X-Headout-Fee-Experiment-Bucket',
	FINGERPRINT: 'x-headout-fingerprint',
	TGID: 'X-headout-tgid',
	CHANNEL: 'x-channel',
};

export const CHANNEL_NAME_ID_MAP = {
	TTD: '6',
};

export const HEADER = {
	SANDBOX_ID: 'X-H-SID',
	BACKEND_EXPERIMENT: 'SERVER-EXP',
	CLOUDFRONT_COUNTRY_CODE: 'cloudfront-viewer-country',
};

export const SESSION_TIME = {
	START_TIME: 'start_time',
	LAST_UPDATE_TIME: 'last_update_time',
};

export const SEO_META_DESC =
	'✔ Best Price Guaranteed ✔ Last-minute deals ✔ User reviews ✔ Hassle-free booking process ✔ 24x7 Customer Support';

export const HASOFFER_TRANSACTION_ID_KEY = 'transaction_id';

export const HASOFFER_OFFER_ID_KEY = 'offer_id';

export const HASOFFER_TRANSACTION_ID_COOKIE_KEY = 'hasoffer_transaction_id';

export const HASOFFER_OFFER_ID_COOKIE_KEY = 'hasoffer_offer_id';

export const COUNTRY_CODES = {
	US: {
		NAME: 'United States of America',
		ISO2: 'US',
		ISO3: 'USA',
	},
	FR: {
		NAME: 'France',
		ISO2: 'FR',
		ISO3: 'FRA',
	},
	IT: {
		NAME: 'Italy',
		ISO2: 'IT',
		ISO3: 'ITA',
	},
	AU: {
		NAME: 'Australia',
		ISO2: 'AU',
		ISO3: 'AUS',
	},
	SG: {
		NAME: 'Singapore',
		ISO2: 'SG',
		ISO3: 'SGP',
	},
	NL: {
		NAME: 'Nederlands',
		ISO2: 'NL',
		ISO3: 'NLD',
	},
	AT: {
		NAME: 'Austria',
		ISO2: 'AT',
		ISO3: 'AUT',
	},
	DE: {
		NAME: 'Germany',
		ISO2: 'DE',
		ISO3: 'DEU',
	},
};
export const CITIES = {
	NEW_YORK: 'NEW_YORK',
	LAS_VEGAS: 'LAS_VEGAS',
	SAN_FRANCISCO: 'SAN_FRANCISCO',
	DUBAI: 'DUBAI',
	ABU_DHABI: 'ABU_DHABI',
	SINGAPORE: 'SINGAPORE',
	BANGKOK: 'BANGKOK',
	LONDON: 'LONDON',
	EDINBURGH: 'EDINBURGH',
	SYDNEY: 'SYDNEY',
	MELBOURNE: 'MELBOURNE',
	HONG_KONG: 'HONG_KONG',
	PARIS: 'PARIS',
	ROME: 'ROME',
	AMSTERDAM: 'AMSTERDAM',
	BARCELONA: 'BARCELONA',
	MADRID: 'MADRID',
	VENICE: 'VENICE',
	NAPLES: 'NAPLES',
	MILAN: 'MILAN',
	BUDAPEST: 'BUDAPEST',
	FLORENCE: 'FLORENCE',
	SEVILLE: 'SEVILLE',
	BERLIN: 'BERLIN',
	GRANADA: 'GRANADA',
	PATTAYA: 'PATTAYA',
	SEOUL: 'SEOUL',
	OSAKA: 'OSAKA',
	TOKYO: 'TOKYO',
	TENERIFE: 'TENERIFE',
	HAMBURG: 'HAMBURG',
	PRAGUE: 'PRAGUE',
	REYKJAVIK: 'REYKJAVIK',
	MACHU_PICCHU: 'MACHU_PICCHU',
	PHUKET: 'PHUKET',
	CHIANG_MAI: 'CHIANG_MAI',
	MUNICH: 'MUNICH',
	KRAKOW: 'KRAKOW',
	CORDOBA: 'CORDOBA',
	BILBAO: 'BILBAO',
	BALI: 'BALI',
	SAN_DIEGO: 'SAN_DIEGO',
	PHILADELPHIA: 'PHILADELPHIA',
	WASHINGTON_DC: 'WASHINGTON_DC',
	LOS_ANGELES: 'LOS_ANGELES',
	CHICAGO: 'CHICAGO',
	BOSTON: 'BOSTON',
	ORLANDO: 'ORLANDO',
	SAN_ANTONIO: 'SAN_ANTONIO',
	MALAGA: 'MALAGA',
	LISBON: 'LISBON',
	VALENCIA: 'VALENCIA',
	VIENNA: 'VIENNA',
	DUBLIN: 'DUBLIN',
	ATHENS: 'ATHENS',
	ISTANBUL: 'ISTANBUL',
	ZURICH: 'ZURICH',
	GOLD_COAST: 'GOLD_COAST',
	CAIRNS: 'CAIRNS',
};

export const FIELD_NAME = {
	NAME: 'NAME',
	EMAIL: 'EMAIL',
	PHONE: 'PHONE',
	WEIGHT: 'WEIGHT',
	CUSTOM: 'CUSTOM',
	ADDRESS: 'ADDRESS',
};

export const COMMON_FIELD_NAME = {
	NAME: 'NAME',
	EMAIL: 'EMAIL',
	PHONE: 'PHONE',
};

export const PAYMENT_FIELD_NAME = {
	CARD_HOLDER_NAME: 'cardHolderName',
	CARD_NUMBER: 'cardNumber',
	MONTH: 'month',
	YEAR: 'year',
	CVV: 'cvv',
};

export const FIELD_ERROR = {
	NAME: strings.CPUD_ERROR_NAME,
	EMAIL: strings.CPUD_ERROR_EMAIL,
	PHONE: strings.CPUD_ERROR_PHONE,
	WEIGHT: strings.CPUD_ERROR_WEIGHT,
};

export const FIELD_DESCRIPTION = {
	EMAIL: strings.CPUD_YOUR_TICKETS_SENT_HERE,
	PHONE: strings.CPUD_MENTION_COUNTRY,
};

export const FIELD_LEVEL = {
	PRIMARY_CUSTOMER: 'PRIMARY_CUSTOMER',
	ALL_CUSTOMER: 'ALL_CUSTOMER',
};

export const MORE_LINKS_LIST = [
	{
		displayName: strings.CMN_ABOUT_US,
		trackingName: 'about',
		link: '/about-us',
	},
	{
		displayName: 'Careers',
		trackingName: 'careers',
		link: '/careers',
	},
	{
		displayName: 'Our Blog',
		trackingName: 'blog',
		link: 'https://www.headout.com/blog',
	},
	{
		displayName: 'Privacy Policy',
		trackingName: 'privacy-policy',
		link: '/privacy-policy',
	},
	{
		displayName: 'Terms of Usage',
		trackingName: 'terms-of-use',
		link: '/terms-of-use',
	},
];

export enum BANNERS_PLATFORM {
	MOBILE = 'MOBILE_WEB',
	DESKTOP = 'DESKTOP',
}

export enum LANDING_PAGE_BANNER_TYPES {
	IMAGE = 'IMAGE',
	VIDEO = 'VIDEO',
}

export const ALERT_TYPE = {
	FOOTER_EMAIL_ALERT: 'FOOTER_EMAIL_ALERT',
	INVENTORY_NOT_AVAILABLE_ALERT: 'INVENTORY_NOT_AVAILABLE_ALERT',
	PRICE_DROP_ALERT: 'PRICE_DROP_ALERT',
};

export const SORT_TYPE = {
	PRICE: 'PRICE',
	POPULARITY: 'POPULARITY',
	TRENDING: 'TRENDING',
	CHRONOLOGICAL: 'CHRONOLOGICAL',
	RECOMMENDED: 'RECOMMENDED',
	DISCOUNT: 'DISCOUNT',
};

export const CITY_FILTER_TYPE = {
	CITY_TOP_OFFERS: 'CITY_TOP_OFFERS',
	COMBOS: 'COMBOS',
	CUSTOM_WIDGETS: 'CUSTOM_WIDGETS',
};

export const SORT_ORDER = {
	ASC: 'ASC',
	DESC: 'DESC',
};

export const FILTER_KEYS = [
	'filter-dates[]',
	'filter-times[]',
	'filter-price-low',
	'filter-price-high',
];

export const SORT_FILTER_KEYS = ['sort-type', 'sort-order'];

export const FILTER_AND_SORT_KEYS = [
	'filter-dates[]',
	'filter-times[]',
	'filter-price-low',
	'filter-price-high',
	'sort-type',
	'sort-order',
];

export const CATEGORY_PAGE_DEFAULT_SORTING_PARAMS = [
	'filter-dates[]',
	'filter-times[]',
	'filter-price-low',
	'filter-price-high',
	'sort-type',
	'sort-order',
	'limit',
	'offset',
];

export const PERSONA_PAGE_FILTER_AND_PAGINATION_KEYS = [
	'offset',
	'limit',
	'categories',
	'subCategories',
];

export const CITY_CATEGORY_PAGE_FILTER_AND_PAGINATION_KEYS = [
	'offset',
	'limit',
	'subCategoryIds',
	'sort-type',
	'sort-order',
];

export const FILTER_SORT_AND_OFFSET_KEYS = [
	'filter-dates[]',
	'filter-times[]',
	'filter-price-low',
	'filter-price-high',
	'sort-type',
	'sort-order',
	'offset',
	'limit',
];

export const HSID_COOKIE_NAME = 'h-sid';

export const GMAPS_PARAM = {
	v: '3.exp',
	key: 'AIzaSyASJdYx_PaF1NYURepT0FuEgqJIgy0wt30',
};

export const SIFT_JS_KEY = 'e6f5f84411';

export const PAYMENT_GATEWAY_TYPE = {
	ADYEN: 'ADYEN',
	CHECKOUT: 'CHECKOUT',
} as const;
export type TPaymentGatewayType =
	(typeof PAYMENT_GATEWAY_TYPE)[keyof typeof PAYMENT_GATEWAY_TYPE];

export const PAYMENT_METHOD = {
	CARD: 'CARD',
	APPLE_PAY: 'APPLEPAY_CHECKOUT',
	GOOGLE_PAY: 'GOOGLEPAY_CHECKOUT',
	PAYPAL: 'PAYPAL_CHECKOUT',
	IDEAL: 'IDEAL_CHECKOUT',
	FPX_ONLINE_BANKING: 'FPX_ONLINE_BANKING',
	AFFIRM: 'AFFIRM',
} as const;

export type TPaymentMethod =
	(typeof PAYMENT_METHOD)[keyof typeof PAYMENT_METHOD];

export const EXPRESS_CHECKOUT_OPTIONS = [
	PAYMENT_METHOD.APPLE_PAY,
	PAYMENT_METHOD.GOOGLE_PAY,
] as const;
export type TExpressCheckoutOptions = (typeof EXPRESS_CHECKOUT_OPTIONS)[number];

export const ERROR_LOG_TAGS = {
	ERROR_PAGE_VIEWED: 'ERROR_PAGE_VIEWED',
	GOOGLE_PAY_API_FAILED: 'GOOGLE_PAY_API_FAILED',
	FINGERPRINT_ERROR: 'FINGERPRINT_ERROR',
};

export const TOP_CURRENCIES = ['EUR', 'USD', 'AED', 'SGD', 'INR', 'GBP'];

export const SEO_INDEXABLE_LANGUAGE_CODES = [
	'en',
	'fr',
	'de',
	'it',
	'es',
	'pt',
	'nl',
];

export const SEO_NON_INDEXABLE_LANGUAGE_CODES = [
	'ja',
	'ko',
	'zh-hans',
	'zh-hant',
	'ar',
	'pl',
	'id',
	'ru',
	'da',
	'no',
	'ro',
	'tr',
	'sv',
];

export const ACTIVE_LANGUAGE_CODES = [
	...SEO_INDEXABLE_LANGUAGE_CODES,
	...SEO_NON_INDEXABLE_LANGUAGE_CODES,
];

export const LANGUAGE_SORT_ORDER = ['en', 'es', 'fr', 'it', 'de', 'pt', 'nl'];

export const CALENDAR = {
	GOOGLE: 'GOOGLE',
	OUTLOOK: 'OUTLOOK',
	ICAL: 'ICAL',
};

export const TIMER_INFO_EXPERIMENT = 'TIMER_INFO_EXPERIMENT';

export const EXIT_INTENT_EXPERIMENT_KEY = 'exit_intent_shown_v1';

export const REFERRAL_LOGIN = 'REFERRAL_LOGIN';

export const INVENTORY_STRUCTURE = {
	SD_St_ST: 'SD_St_ST',
	SD_St_MT: 'SD_St_MT',
	SD_Mt_ST: 'SD_Mt_ST',
	SD_Mt_MT: 'SD_Mt_MT',
	MD_St_ST: 'MD_St_ST',
	MD_St_MT: 'MD_St_MT',
	MD_Mt_ST: 'MD_Mt_ST',
	MD_Mt_MT: 'MD_Mt_MT',
	UNAVAILABLE: 'Unavailable',
};

export const FLEXIBLE_START_TIME = 'FLEXIBLE_START_TIME';

export const THUNK_ERROR_TYPES = {
	CHECKOUT_PAGE: 'checkout',
	TOURS_PAGE: 'tourSelection',
};

export const THUNK_ERROR_CODES = {
	INVALID_CARD_DETAILS: 'CHECKOUT_TOKEN_CREATION',
	INVENTORY_EXPIRED: 'INVENTORY_EXPIRED',
};

export const SURVEY = {
	CHECKOUT_EXIT: 'checkoutPageHighIntent',
};

export const READ_MORE_BOX_MAX_HEIGHT = '4000px';

export const SALES_TRACKER_ID = 'xKAt5wZBBFuxqR7H2oMHEdeZksNqY2VL';

export const POWERED_BY_HEADOUT =
	'https://cdn-imgix-open.headout.com/logo/powered-by-headout-desktop-33467732.png?w=240&h=40&fit=fill';

export const UserProfileTypes = {
	CUSTOMER: 'CUSTOMER',
	DISTRIBUTION_PARTNER: 'DISTRIBUTION_PARTNER',
	ANONYMOUS: 'ANONYMOUS',
};

export const CITIES_EXCLUDED_FROM_VIEWING_TICKETS = [
	CITIES.DUBAI,
	CITIES.SINGAPORE,
];

export const PREFIX_TOGGLE_CLASS = 'prefix-hidden';

export const MWEB_DRAWER_TYPES = {
	PAX_DRAWER: 'Pax Drawer',
	TIME_DRAWER: 'Time Drawer',
	SEATS_DRAWER: 'Selected Seats Drawer',
	VARIANTS_DRAWER: 'Variant Selection',
	MAIN_DRAWER: 'Main',
};

export const SEARCH_DEBOUNCE_DELAY = 250;

export const LIVE_CHAT_DELAY = 7000;

export const GTM_INITIALIZATION_DELAY = 0;

export const TOUR_FLOW_TYPE = {
	MULTI_TOUR_FLOW: 'multi tour flow',
	SINGLE_TOUR_FLOW: 'single tour flow',
};

export const ANALYTICS_PLATFORM = {
	DESKTOP: 'Desktop',
	MOBILE: 'Mobile',
};

export const BANNER_POSITION = {
	TOP: 'TOP',
	BOTTOM: 'BOTTOM',
	NONE: 'NONE',
};

export const BANNER_PLATFORM = {
	ALL: 'ALL',
	MOBILE: 'MOBILE',
	DESKTOP: 'DESKTOP',
};

export const BANNER_TYPES = {
	COUPON: 'COUPON',
	COUPON_WITH_ACTION: 'COUPON_WITH_ACTION',
	APPLY_COUPON: 'APPLY_COUPON',
	ACTION: 'ACTION',
	FORM: 'FORM',
	INFORMATION: 'INFORMATION',
};

export const BANNER_DISPLAY_SIZE = {
	PARTIAL: 'PARTIAL',
	FULL: 'FULL',
	TOP: 'TOP',
	BOTTOM: 'BOTTOM',
};

export const LOGIN_OPTION = {
	FACEBOOK: 'facebook',
	GOOGLE: 'google',
	APPLE: 'apple',
	EMAIL: 'email',
};

export const LOGIN_RECIPES = {
	GOOGLE_ONE_TAP_SIGNIN: 'GOOGLE_ONE_TAP_SIGNIN',
};

export const GOOGLE_ONE_TAP = {
	MOMENT_TYPE: {
		DISPLAY: 'display',
		SKIPPED: 'skipped',
		DISMISSED: 'dismissed',
	},
	UI_STATUS: {
		DISPLAYED: 'Displayed',
		NOT_DISPLAYED: 'Not Displayed',
		SKIPPED: 'Skipped',
		DISMISSED: 'Dismissed',
	},
	SCRIPT_URL: 'https://accounts.google.com/gsi/client',
	SCRIPT_ID: 'google-one-tap-script',
};

export const LOGIN_EVENT = {
	ATTEMPTED: 'Sign In Attempted',
	SUCCESSFUL: 'Sign In Successful',
	FAILED: 'Sign In Failed',
};

export const ORDER_STATUS_API_POLLING_INTERVAL = 5000;

export const LIVE_CHAT_LICENCE_KEY = '8339531';

export const PREFERRED_COUNTRIES_CODES = [
	'us',
	'gb',
	'it',
	'fr',
	'ae',
	'sg',
	'au',
	'de',
	'th',
];

export const FLAGS_IMAGE =
	'https://cdn-imgix-open.headout.com/flags/flags@2x.png';

export const CARD_BIN_LENGTH = 6;

export const USER_STATUS_WHILE_BOOKING = {
	LOGGED_IN: 'LOGGED_IN',
	NOT_LOGGED_IN: 'NOT_LOGGED_IN',
};

export const MAX_LENGTH_FOR_PHONE_NUMBER = 18;

export const HEADOUT_SUPPORT_LINE = '+1 347-897-0100';

export const PERSONA = {
	TOURIST: 'tourist',
	LOCAL: 'local',
};

export const SEARCH_LOCATION = {
	TOP: 'top',
	MID: 'mid',
	TAB: 'tab',
	NONE: 'none',
	LEFT: 'left',
};

export const PROFILE_PAGE_MODAL = {
	NONE: 'NONE',
	CURRENCY: 'CURRENCY',
	LANGUAGE: 'LANGUAGE',
	MARKUP: 'PRICE_MARKUP',
	SEARCH: 'SEARCH',
};

export const NYC_CONCIERGE_SUPPORT_PHONE_NUMBER = '+1 347-474-6777';

export const HARRY_POTTER_CURSED_CHILD_TGID = '16816';

export const BROADWAY_MAX_PAX = 6;

export const BROADWAY_TIMER_DEFAULT = 480000;

export const BROADWAY_ACCORDION = {
	DATE: 'Date',
	TIME: 'Time',
	PAX: 'Pax',
	TOUR: 'Tour',
};

export const RESERVATION_SESSION_STORAGE_KEY = 'reservationSessions';

export const UNIT_ABBREVIATIONS = ['K', 'M', 'B', 'T'];

export const APP_DEEP_LINKS = {
	ANDROID: 'android-app://com.tourlandish.chronos/https/applink.headout.com/',
	IOS: 'ios-app://899327000/https/applink.headout.com/',
};

export const TOP_PERFORMING_CITIES = [
	'NEW_YORK',
	'LAS_VEGAS',
	'ROME',
	'PARIS',
	'LONDON',
	'DUBAI',
	'BARCELONA',
];

export const HEADOUT_DOMAIN = 'www.headout.com';

export const getDescriptorsMap = () => ({
	FREE_CANCELLATION: {
		icon: 'cancel',
		label: strings.PPD_FREE_CANCEL,
	},
	HOTEL_PICKUP: { icon: 'taxi', label: strings.PPD_HOTEL_PICKUP },
	INSTANT_CONFIRMATION: {
		icon: 'instant',
		label: strings.PPD_INSTANT_CONFIRMATION,
	},
	MOBILE_TICKET: { icon: 'mobile', label: strings.PPD_MOBILE_TICKET },
	SKIP_THE_LINE: { icon: 'skip', label: strings.PPD_SKIP_LINE },
	AUDIO_GUIDE: {
		icon: 'headphones',
		label: strings.PPD_AUDIO_GUIDE,
	},
	GUIDED_TOUR: { icon: 'guide', label: strings.PPD_GUIDED_TOUR },
	EXTENDED_VALIDITY: {
		icon: 'validity',
		label: strings.PPD_VALIDITY,
	},
	TRANSFERS: {
		icon: 'transfer',
		label: strings.PPD_RETURN_TRANSFERS,
	},
	MEALS_INCLUDED: {
		icon: 'food',
		label: strings.PPD_MEALS_INCLUDED,
	},
});

export const DESCRIPTORS = {
	INSTANT_CONFIRMATION: 'INSTANT_CONFIRMATION',
	FREE_CANCELLATION: 'FREE_CANCELLATION',
};

export const PROFILE_PAGE_TAB = {
	BOOKING: 'booking',
	CREDITS: 'credits',
	ABOUT_HEADOUT: 'about',
	PRICE_MARKUP: 'markup',
	SIGN_OUT: 'sign-out',
	RESET_PASSWORD: 'reset',
};

export const SEATMAP_RESIZE_THRESHOLD = 100;

export const ATTRACTION_TRACKER_AIRTABLE_LINK = {
	DESKTOP:
		'https://airtable.com/embed/shrxPunRNi4o7WOoD?backgroundColor=gray&viewControls=on',
	MOBILE: 'https://airtable.com/embed/shraqmmKupJPPesvY?backgroundColor=gray&viewControls=on',
};

export const COVID_PAGES_MORE_READS = [
	{
		heading: 'Post COVID 19 Packing Essentials',
		link: 'https://www.headout.com/blog/post-covid-travel-packing-checklist/',
		imageUrl:
			'https://cdn-imgix-open.headout.com/Post+Covid+19+Travel/Packing+Essentials.jpg',
		description: 'The ultimate post COVID-19 packing checklist',
	},
	{
		heading: 'Travel Reopening Trends - Future of Travel',
		link: 'https://www.headout.com/blog/post-covid-travel-reopening-trends',
		imageUrl:
			'https://cdn-imgix-open.headout.com/Post+Covid+19+Travel/Global+Travel+Reopening+Tracker+Social+Media.jpg',
		description: 'Travel trends and what lies ahead',
	},
	{
		heading: 'When Can We Travel Again',
		link: 'https://www.headout.com/blog/when-can-we-travel-again/',
		imageUrl:
			'https://cdn-imgix-open.headout.com/blog/Travel+Reopens/Travel+Bubble.jpg',
		description: 'Travel bubbles and the reopening of countries',
	},
	{
		heading: 'Headout Attraction and Country Tracker Trends',
		link: 'https://www.headout.com/blog/emerging-travel-trends-post-covid/',
		imageUrl:
			'https://cdn-imgix-open.headout.com/Post+Covid+19+Travel/Travel+Trends.jpg',
		description: 'Attraction opening dates, new rules and more',
	},
];

export const SLIDERS_X_AXIS_SCROLL_MIN_THRESHOLD = 5;
export const SLIDERS_Y_AXIS_SCROLL_MIN_THRESHOLD = 50;

export const AIRTABLE_BASE_LINK =
	'https://api.airtable.com/v0/appCiV6q7KyN8meXg';

export const QUERY_PARAM = {
	CURRENCY_CODE: 'currencyCode',
	LANGUAGE_CODE: 'languageCode',
	DATE: 'date',
	TIME: 'time',
	TOUR_ID: 'tourId',
	VARIANT_ID: 'variantId',
	PAX_PREFIX: 'pax.',
	SOURCE: 'source',
	REDIRECT_RESULT: 'redirectResult',
	RESULT_CODE: 'resultCode',
	COUPON_CODE: 'couponCode',
	TRACK_CONVERSION: 'trackConversion',
	SELECTOR: 'selector',
	RETAIN: 'retain',
	DF_SELECTION: 'dfSelection',
	AFFILIATE_CODE: 'affiliate_code',
	INSTANT_CHECKOUT: 'instantCheckout',
	GA_TRACKER: '_gl',
	SUB_ID: 'sub_id',
	OPEN_FILTER_TRAY: 'filterSelectionTray',
	OPEN_CATEGORIES_TRAY: 'categorySelectionTray',
	EDIT_VARIANT_ID: 'editVariantId',
	CREDIT_CASHBACK: 'creditCashback',
	LIMIT: 'limit',
	OFFSET: 'offset',
	REDIRECT: 'redirect',
	SECURE_ID: 'secureId',
	CKO_SESSION_ID: 'cko-session-id',
	IMPACT_CLICK_ID: 'irclickid',
	LIVE_PRICE_DISMISS: 'lp-dismiss',
	BY_HO: 'byHO',
	AIRPORT_TRANSFER_QUOTE_ID: 'airportTransferQuoteId',
	HOHO_MWEB_FULL_SCREEN_PAX: 'showFullScreenPax',
	ATRIBUTION_CHANNEL_ID: 'ci',
	ATRIBUTION_CHANNEL_META: 'cm',
	PARTNER_TRACE_ID: 'partner_trace_id',
	UTM_SOURCE: 'utm_source',
	UTM_CONTENT: 'utm_content',
	UTM_TERM: 'utm_term',
	EXPERIMENT_OVERRIDE: 'experimentOverride',
	UTM_CAMPAIGN: 'utm_campaign',
	LOCALIZED_ERROR_MESSAGE: 'localized-error-message',
	GOOGLE_CAMPAIGN_ID: 'gclid',
	FACEBOOK_CAMPAIGN_ID: 'fbclid',
	BING_CAMPAIGN_ID: 'msclkid',
};

export const LSCACHE_PARAM = {
	DATE: 'date',
	TIME: 'time',
};

export const UNKNOWN_ERROR = 'Unknown Error';

export const CANONICAL_QUERY_WHITELIST = [
	QUERY_PARAM.LIMIT,
	QUERY_PARAM.OFFSET,
];

export const QUERY_PARAM_WHITELIST = [
	QUERY_PARAM.GA_TRACKER,
	QUERY_PARAM.HOHO_MWEB_FULL_SCREEN_PAX,
];

export const HEADOUT_FROM_HOME = {
	IMAGE: 'https://cdn-imgix-open.headout.com/headout-from-home/popup.jpg',
	LINK: 'https://www.headout.com/blog/virtual-tour-world/',
	LOCAL_STORE_KEY: 'headout_from_home_popup_closed',
	WAIT_TIME: 25000,
};

export const DOWNLOAD_APP_SECTION_ASSETS_BY_LANG = {
	en: {
		IPHONE_MOCKUP_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/app/English.png',
		PLAY_STORE_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/badges/play-store/en.png',
		APP_STORE_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/badges/app-store/en.png',
		PLAY_STORE_LINK:
			'https://play.google.com/store/apps/details?id=com.tourlandish.chronos&hl=en',
		APP_STORE_LINK:
			'https://apps.apple.com/en/app/headout-travel-experiences/id899327000?ls=1&mt=8',
	},
	es: {
		IPHONE_MOCKUP_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/app/Spanish.png',
		PLAY_STORE_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/badges/play-store/es.png',
		APP_STORE_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/badges/app-store/es.png',
		PLAY_STORE_LINK:
			'https://play.google.com/store/apps/details?id=com.tourlandish.chronos&hl=es',
		APP_STORE_LINK:
			'https://apps.apple.com/es/app/headout-travel-experiences/id899327000?ls=1&mt=8',
	},
	fr: {
		IPHONE_MOCKUP_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/app/French.png',
		PLAY_STORE_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/badges/play-store/fr.png',
		APP_STORE_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/badges/app-store/fr.png',
		PLAY_STORE_LINK:
			'https://play.google.com/store/apps/details?id=com.tourlandish.chronos&hl=fr',
		APP_STORE_LINK:
			'https://apps.apple.com/fr/app/headout-travel-experiences/id899327000?ls=1&mt=8',
	},
	it: {
		IPHONE_MOCKUP_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/app/Italian.png',
		PLAY_STORE_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/badges/play-store/it.png',
		APP_STORE_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/badges/app-store/it.png',
		PLAY_STORE_LINK:
			'https://play.google.com/store/apps/details?id=com.tourlandish.chronos&hl=it',
		APP_STORE_LINK:
			'https://apps.apple.com/it/app/headout-travel-experiences/id899327000?ls=1&mt=8',
	},
	de: {
		IPHONE_MOCKUP_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/app/German.png',
		PLAY_STORE_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/badges/play-store/de.png',
		APP_STORE_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/badges/app-store/de.png',
		PLAY_STORE_LINK:
			'https://play.google.com/store/apps/details?id=com.tourlandish.chronos&hl=de',
		APP_STORE_LINK:
			'https://apps.apple.com/de/app/headout-travel-experiences/id899327000?ls=1&mt=8',
	},
	pt: {
		IPHONE_MOCKUP_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/app/Portugal.png',
		PLAY_STORE_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/badges/play-store/pt.png',
		APP_STORE_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/badges/app-store/pt.png',
		PLAY_STORE_LINK:
			'https://play.google.com/store/apps/details?id=com.tourlandish.chronos&hl=pt',
		APP_STORE_LINK:
			'https://apps.apple.com/pt/app/headout-travel-experiences/id899327000?ls=1&mt=8',
	},
	nl: {
		IPHONE_MOCKUP_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/app/Netherlands.png',
		PLAY_STORE_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/badges/play-store/nl.png',
		APP_STORE_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/badges/app-store/nl.png',
		PLAY_STORE_LINK:
			'https://play.google.com/store/apps/details?id=com.tourlandish.chronos&hl=nl',
		APP_STORE_LINK:
			'https://apps.apple.com/nl/app/headout-travel-experiences/id899327000?ls=1&mt=8',
	},
	da: {
		// Using English as fallback for Danish, since it's currently not available.
		IPHONE_MOCKUP_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/app/English.png',
		PLAY_STORE_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/badges/play-store/da.png',
		APP_STORE_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/badges/app-store/da.png',
		PLAY_STORE_LINK:
			'https://play.google.com/store/apps/details?id=com.tourlandish.chronos&hl=da',
		APP_STORE_LINK:
			'https://apps.apple.com/da/app/headout-travel-experiences/id899327000?ls=1&mt=8',
	},
	no: {
		// Using English as fallback for Norwegian, since it's currently not available.
		IPHONE_MOCKUP_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/app/English.png',
		PLAY_STORE_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/badges/play-store/no.png',
		APP_STORE_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/badges/app-store/no.png',
		PLAY_STORE_LINK:
			'https://play.google.com/store/apps/details?id=com.tourlandish.chronos&hl=no',
		APP_STORE_LINK:
			'https://apps.apple.com/no/app/headout-travel-experiences/id899327000?ls=1&mt=8',
	},
	pl: {
		// Using English as fallback for Polish, since it's currently not available.
		IPHONE_MOCKUP_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/app/English.png',
		PLAY_STORE_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/badges/play-store/pl.png',
		APP_STORE_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/badges/app-store/pl.png',
		PLAY_STORE_LINK:
			'https://play.google.com/store/apps/details?id=com.tourlandish.chronos&hl=pl',
		APP_STORE_LINK:
			'https://apps.apple.com/pl/app/headout-travel-experiences/id899327000?ls=1&mt=8',
	},
	ro: {
		// Using English as fallback for Romanian, since it's currently not available.
		IPHONE_MOCKUP_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/app/English.png',
		PLAY_STORE_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/badges/play-store/ro.png',
		APP_STORE_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/badges/app-store/ro.png',
		PLAY_STORE_LINK:
			'https://play.google.com/store/apps/details?id=com.tourlandish.chronos&hl=ro',
		APP_STORE_LINK:
			'https://apps.apple.com/ro/app/headout-travel-experiences/id899327000?ls=1&mt=8',
	},
	ru: {
		// Using English as fallback for Russian, since it's currently not available.
		IPHONE_MOCKUP_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/app/English.png',
		PLAY_STORE_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/badges/play-store/ru.png',
		APP_STORE_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/badges/app-store/ru.png',
		PLAY_STORE_LINK:
			'https://play.google.com/store/apps/details?id=com.tourlandish.chronos&hl=ru',
		APP_STORE_LINK:
			'https://apps.apple.com/ru/app/headout-travel-experiences/id899327000?ls=1&mt=8',
	},
	sv: {
		// Using English as fallback for Swedish, since it's currently not available.
		IPHONE_MOCKUP_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/app/English.png',
		PLAY_STORE_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/badges/play-store/sv.png',
		APP_STORE_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/badges/app-store/sv.png',
		PLAY_STORE_LINK:
			'https://play.google.com/store/apps/details?id=com.tourlandish.chronos&hl=sv',
		APP_STORE_LINK:
			'https://apps.apple.com/sv/app/headout-travel-experiences/id899327000?ls=1&mt=8',
	},
	tr: {
		IPHONE_MOCKUP_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/app/English.png',
		PLAY_STORE_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/badges/play-store/tr.png',
		APP_STORE_IMAGE_URL:
			'https://cdn-imgix.headout.com/assets/images/badges/app-store/tr.png',
		PLAY_STORE_LINK:
			'https://play.google.com/store/apps/details?id=com.tourlandish.chronos&hl=tr',
		APP_STORE_LINK:
			'https://apps.apple.com/tr/app/headout-travel-experiences/id899327000?ls=1&mt=8',
	},
};

export const CONTACT_ICONS = {
	EMAIL: 'https://cdn-imgix-open.headout.com/headout-connect/contact-icons/Mail.svg',
	PHONE: 'https://cdn-imgix-open.headout.com/headout-connect/contact-icons/Phone.svg',
	HELP: 'https://cdn-imgix-open.headout.com/headout-connect/contact-icons/Help.svg',
	MESSAGE:
		'https://cdn-imgix-open.headout.com/headout-connect/contact-icons/Message.svg',
};

export const SOCIAL_LINKS = {
	FB_URL: 'https://www.facebook.com/headoutapp',
	TWITTER_URL: 'https://www.twitter.com/headout',
	INSTAGRAM_HEADOUT_URL: 'https://www.instagram.com/headout/',
	INSTAGRAM_HEADOUT_DUBAI_URL: 'https://www.instagram.com/headoutuae/',
	PINTEREST_URL: 'https://in.pinterest.com/headout/',
	YOUTUBE_URL: 'https://www.youtube.com/c/Headout-Official',
	LINKEDIN_URL: 'https://www.linkedin.com/company/headout-com/mycompany/',
};

export const DOWNLOAD_APP_QR =
	'https://cdn-imgix-open.headout.com/headout-connect/app_download.svg';

export const NON_BOOKING_FLOW_REGEX = /^((?!book|confirmation).)*$/;

export const INFORMATION_BANNER_TYPE = {
	CANCELLATION_INFO: 'CANCELLATION_INFO',
};

export const BLOG_LINK = 'https://www.headout.com/blog/';

export const COMPANY_BLOG_LINK = 'https://backstage.headout.com/';

export const HEADOUT_STUDIO_LINK = 'https://www.headout.studio/';

export const INFLUENCER_PROGRAM_LINK =
	'https://creators.headout.com/?utm_source=footer&utm_medium=web&utm_campaign=hfc';

export const HUB_LINK = 'https://hub.headout.com/login/';

export const JOIN_HEADOUT_LINK = 'https://hub.headout.com/';

export const AFFILIATES_PORTAL_LINK = 'https://partner.headout.com/affiliate/';

export const ANALYTICS_FLOW_TYPE = {
	SINGLE_TOUR: 'single-tour',
	MULTI_TOUR: 'multi-tour',
	HIFI_SEATMAP: 'hifi-seatmap',
	LOFI_SEATMAP: 'lofi-seatmap',
	COMBO: 'combo',
	RESERVE: 'reserve',
	OPEN_DATED_NO_VARIANT: 'Open Dated No Variant',
	OPEN_DATED_MULTI_VARIANT: 'Open Dated Multi Variant',
	PRIVATE_AIRPORT_TRANSFERS: 'Private Airport Transfers',
	SHARED_AIRPORT_TRANSFERS: 'Shared Airport Transfers',
	HOP_ON_HOP_OFF: 'Hop-On Hop-Off',
	PROPERTY_SELECTION: 'PROPERTY_SELECTION',
	GUIDED_TOUR_PROPERTY_SELECTION: 'GUIDED_TOUR_PROPERTY_SELECTION',
};

export const CREDITS_TERMS_AND_CONDITIONS_LINK = '/credits-policy';

export const PLATFORM = {
	QUERY: 'platform-source',
	APPS: 'apps',
	WEB: 'web',
};

export const PRISMIC_CUSTOM_TYPES = {
	HO_CATEGORY_CONTENT: 'ho_category_content',
};

export const PRISMIC_LOCALE_MAP = {
	en: 'en-us',
	es: 'es-es',
	it: 'it-it',
	fr: 'fr-fr',
	pt: 'pt-pt',
	nl: 'nl-nl',
	de: 'de-de',
	ja: 'ja-jp',
	'zh-hans': 'zh-cn',
	'zh-hant': 'zh-tw',
	ar: 'ar-ae',
};

export const SORT_ORDER_KEY = {
	ASC: 'ASC',
	DESC: 'DESC',
};

export const SORT_TYPE_KEY = {
	RECOMMENDED: 'RECOMMENDED',
	POPULARITY: 'POPULARITY',
	PRICE: 'PRICE',
};

export const SORT_TYPE_MODES = {
	RECOMMENDED: {
		key: SORT_TYPE_KEY.RECOMMENDED,
		urlParamValue: null,
		defaultOrder: SORT_ORDER_KEY.ASC,
	},
	POPULARITY: {
		key: SORT_TYPE_KEY.POPULARITY,
		urlParamValue: 'POPULARITY',
		defaultOrder: SORT_ORDER_KEY.DESC,
	},
	PRICE: {
		key: SORT_TYPE_KEY.PRICE,
		urlParamValue: 'PRICE',
		defaultOrder: SORT_ORDER_KEY.ASC,
	},
};

export const SORT_MODE_KEY = {
	RECOMMENDED: 'RECOMMENDED',
	POPULARITY: 'POPULARITY',
	PRICE_LOW_TO_HIGH: 'PRICE_LOW_TO_HIGH',
	PRICE_HIGH_TO_LOW: 'PRICE_HIGH_TO_LOW',
};

export const SORT_MODE = {
	RECOMMENDED: {
		key: SORT_MODE_KEY.RECOMMENDED,
		label: 'CP_PICKED_FOR_YOU', // cannot localize here since this gets pre-computed
		type: SORT_TYPE_MODES.RECOMMENDED,
		order: null, // RECOMMENDED does not require a sort order. The default though is ASC.
	},
	POPULARITY: {
		key: SORT_MODE_KEY.POPULARITY,
		label: 'CP_SORT_POPULARITY',
		type: SORT_TYPE_MODES.POPULARITY,
		order: SORT_ORDER_KEY.DESC,
	},
	PRICE_LOW_TO_HIGH: {
		key: SORT_MODE_KEY.PRICE_LOW_TO_HIGH,
		label: 'CP_PRICE_LOW_HIGH',
		type: SORT_TYPE_MODES.PRICE,
		order: SORT_ORDER_KEY.ASC,
	},
	PRICE_HIGH_TO_LOW: {
		key: SORT_MODE_KEY.PRICE_HIGH_TO_LOW,
		label: 'CP_PRICE_HIGH_LOW',
		type: SORT_TYPE_MODES.PRICE,
		order: SORT_ORDER_KEY.DESC,
	},
};

export const BARCELONA_PASS_URL = 'https://www.barcelonapass.com/';

export const PRODUCT_CARD_TYPES = {
	SEARCH_CARD: 'search_card',
	REGULAR: 'regular',
};

export const RECENTLY_VIEWED_ENTITIES = 'recentlyViewedEntities';

export const INSTANT_CHECKOUT_TOUR_IDS = 'instantCheckoutTourIds';

export const RECENTLY_VIEWED_CITIES_KEY = 'recentlyViewedCities';

export const CARD_NUMBER_PLACEHOLDER = '0000 0000 0000 0000';

export const SECURITY_COMPLIANCE_SVG =
	'https://cdn-s3.headout.com/assets/images/checkout/security-compliance-v1.svg';

export const SEARCHABLE_MODAL_MIN_ITEMS = 10;

export const REWRITE_NORMALISED_HREF_MAP = {
	EXPERIENCE_PAGE: '/:lang/:slug/(.*)e-:id(\\d+)/',
	CATEGORY_PAGE: '/:lang/(.*)c-:id(\\d+)/',
	CITY_PAGE: '/:lang/(.*)city-:city/',
};

export const NEXT_LOCATION_PAGE_PATH = {
	HOME_PAGE: '/',
	CITY_PAGE: '/[lang]/cities/[city]',
	CATEGORY_PAGE: '/[lang]/category/[id]',
	EXPERIENCE_PAGE: '/[lang]/tour/[id]',
	COLLECTION_PAGE: '/[lang]/collection/[id]',
	SUB_CATEGORY_PAGE: '/[lang]/subcategory/[id]',
	BOOK_PAGE: '/[lang]/book/[id]/[...slug]',
	CONFIRMATION_PAGE: '/[lang]/confirmation/[piid]',
};

export const COLLECTION_PAGE_SECTIONS = {
	HEADOUT_PICKS: 'HEADOUT_PICKS',
	TTD_HIGHLIGHT: 'TTD_HIGHLIGHT',
	COLLECTION: 'GENERIC',
	CATEGORY: 'CATEGORY',
	SUB_CATEGORY: 'SUB_CATEGORY',
	PINNED_CARDS: 'PINNED_CARDS',
	CAROUSEL: 'CAROUSEL',
};

export const PERSONA_PAGE_SECTIONS = {
	PRODUCT_CARDS: 'PRODUCT_CARDS',
	CATEGORY_FILTER: 'CATEGORY_FILTER',
};

export const GLOBAL_CITY_CODE = 'GLOBAL';
export const ALL_COLLECTIONS = 'ALL_COLLECTIONS';
export const ALL_SUB_CATEGORIES = 'ALL_SUB_CATEGORIES';
export const BOOKING_API_FLOW_EVENTS = {
	FAILURE: 'Booking API Failure',
};

export const FAIL_ITINERARY_API = {
	USER_MESSAGE: 'Fail Itinerary API Error Message',
	API_FAILURE: 'Fail Itinerary API Failure',
};

export const VERIFICATION_PAYMENT_API_FAILURE =
	'Verification API Payment Failure';

export const IDEAL_3DS_FAIL_PAYMENT_ERROR_MESSAGE =
	'Ideal & 3ds fail payment error message';

export const FILTER_VIEW_PAGE_TYPE = {
	CATEGORY: 'Category Page',
	SUB_CATEGORY: 'Sub Category Page',
	TOUR_LIST_PAGE: 'Tour List Page',
	PERSONA: 'Persona Page',
};

export const CANCELLATION_POLICY = {
	FULL: 'FULL',
	PARTIAL: 'PARTIAL',
};

export const GLOBAL_HEADOUT_PICKS_TAG = 'GLOBAL-HEADOUT-PICKS';

export const NOTIFY_TOAST_TYPES = {
	SUCCESS: 'success',
	WARN: 'warning',
	ERROR: 'error',
};

export const SUFFIX_PRODUCT_NAME = 'SFX-';

export const MAX_COLLECTION_CARDS_IN_HEADER = 15;

export const PRODUCT_CARD_TYPE = {
	COMPARISON: 'Comparison',
	STANDARD: 'Standard',
	PINNED: 'Pinned',
	GOOGLE_TTD_PINNED: 'Google TTD Pinned',
	RECENTLY_VIEWED: 'Recently Viewed',
	TOP_OFFERS: 'Top Offers',
	TOP_10_TRENDING_THINGS_TO_DO: 'Top 10 Trending Things To Do',
};

export const NEXT_NEW_PRODUCTS_PAGINATION = 12;
export const PRODUCTS_GRID_DEFAULT_COUNT = 8;
export const HEADOUT_PICKS_EXPERIENCES = 50;
export const TOP_DESTINATIONS_COUNT = 30;
export const TOP_ATTRACTIONS_COUNT = 10;
export const TOP_EXPERIENCES_COUNT = 10;
export const NEW_EXPERIENCES_CARD_COUNT = 12;
export const NEAR_BY_CITIES_COUNT = 10;
export const COLLECTION_PAGE_PRODUCT_CARD_COUNT = 9;

export const INVENTORY_STATUS = {
	CLOSED: 'CLOSED',
};

export const COMBO_SUBSTEP = {
	DATE_TIME: 'DATE_TIME',
	PAX_FIELDS: 'PAX_FIELDS',
};

export const RESERVATION_TYPE = {
	UPCOMING: 'UPCOMING',
	PREVIOUS: 'PREVIOUS',
};

export const DAY_MONTH_DATE_YEAR_FORMAT = 'ddd, MMM D, YYYY';

export const TRAILING_CURRENCY_SYMBOLS_LANGS = ['it', 'de', 'fr', 'es'];

export const LANGS_WITH_COMMA_IN_PRICE = ['de', 'es', 'fr', 'pt', 'it', 'nl'];

export const LANGS_WITH_SPECIAL_PERCENTAGE_FORMATTING = ['de', 'fr'];

export const DE_TIME_SUFFIX = 'Uhr';

export const DEFAULT_REVIEWER_DP =
	'https://cdn-s3-open.headout.com/reviews/default.png';

export const CALENDAR_CONSTS = {
	TOTAL_WEEK_DAYS: 7,
	FADED_DATE_PRICE_LEN: 8,
	MONTHS_FIRST_INDEX: 0,
	MONTHS_LAST_INDEX: 11,
	MAX_INVS_IN_DATE_LIST_CAL: 12,
	REGULAR_DUMMY_CAL_ROWS_COUNT: 5,
	DUMMY_CAL_MONTHS_COUNT_MWEB: 3,
	CAL_TYPES: {
		DATE_LIST_CALENDAR: 'Date List Calendar',
		SEVEN_DAY_CALENDAR: 'Seven Day Calendar',
		REGULAR_CALENDAR: 'Regular Calendar',
	},
	SEVEN_DAY_CAL: {
		MAX_MONTHS_IN_A_COL: 3,
		MAX_MONTHS_AT_A_TIME: 6,
	},
	HORIZONTAL_DATE_LIST: {
		SHOW_MAX_DATES_DESKTOP: 7,
		SHOW_MAX_DATES_MWEB: 5,
		PRICE_ROUND_UP_THRESHOLD: 6,
		SHOW_MAX_DATES_COMPACT_DATE_LIST: 4,
	},
};

export const APPLE_PAY = {
	VERSION: 4,
	MERCHANT_ID: 'merchant.com.tourlandish.checkout.www.eu',
	SUPPORT_TYPE: {
		ACTIVE: 'ACTIVE',
		PASSIVE: 'PASSIVE',
	},
	SUPPORTED_NETWORKS: ['visa', 'masterCard', 'amex', 'discover'],
	MERCHANT_CAPABILITIES: ['supports3DS'],
	BUTTON_TYPE: 'book',
};

export const GOOGLE_PAY = {
	API_VERSION: 2,
	API_VERSION_MINOR: 0,
	tokenizationSpecifications: {
		type: 'PAYMENT_GATEWAY',
		gateway: 'checkoutltd',
	},
	CARD_PAYMENT_METHOD: {
		type: 'CARD',
		parameters: {
			allowedAuthMethods: ['PAN_ONLY', 'CRYPTOGRAM_3DS'],
			allowedCardNetworks: [
				'AMEX',
				'DISCOVER',
				'INTERAC',
				'JCB',
				'MASTERCARD',
				'MIR',
				'VISA',
			],
		},
	},
	SUPPORT_TYPE: {
		PASSIVE: 'PASSIVE',
		ACTIVE: 'ACTIVE',
		NOT_SUPPORTED: 'NOT_SUPPORTED',
	},
	GOOGLE_MERCHANT_ID: {
		TEST: '12345678901234567890',
	},
	ENVIRONMENT: {
		TEST: 'TEST',
		PRODUCTION: 'PRODUCTION',
	},
	HEADOUT_ACQUIRER_BANK_COUNTRY_CODE: 'DE',
	MERCHANT_NAME: 'Headout, Inc.',
	IOS_SUPPORT_TYPE_COOKIE: 'iosGpaySupportType',
};

export const TOUR_SELECTION_MODAL = {
	TIME: 'TIME',
	PAX: 'PAX',
};

export const THREE_DS_REDIRECT_TYPE = {
	FAILURE: '3DS_FAILURE',
	SUCCESS: '3DS_SUCCESS',
};

export const ALTS_CANCELLATION_SLACK_CHANNEL_ID = 'G2DLJQC14';

export const BOOKING_SELECTION_LSCACHE_EXPIRY = 30;

export const LOG_LEVELS = {
	INFO: 'INFO',
	VERBOSE: 'VERBOSE',
	WARNING: 'WARNING',
	ERROR: 'ERROR',
	CRITICAL: 'CRITICAL',
};

export const LOG_CATEGORIES = {
	API_ERROR: 'API_ERROR',
	CLIENT_EXCEPTION: 'CLIENT_EXCEPTION',
	PAGE_LOADING_ERROR: 'PAGE_LOADING_ERROR',
	EMAIL_CHECK_FAILED: 'EMAIL_CHECK_FAILED',
	TGID_NOT_FOUND: 'TGID_NOT_FOUND',
};

export const DESCRIPTORS_RANKING_LOGIC = [
	'validity',
	'cancel',
	'instant',
	'mobile',
	'clock',
	'headphones',
	'guide',
	'transfer',
	'taxi',
	'food',
];

export const MODAL_CLOSE_REASON = {
	CLICK_OUTSIDE: 'CLICK_OUTSIDE',
	CLOSE_BUTTON: 'CLOSE_BUTTON',
	AUTOMATIC: 'AUTOMATIC',
};

export const MAX_DESCRIPTORS_DISPLAYED = 6;

export enum seatMapListenerType {
	iframeInitCompleted = 'iframeInitCompleted',
	initializingSeatmapStarted = 'initializingSeatmapStarted',
	initializingSeatmapCompleted = 'initializingSeatmapCompleted',
	onSeatSelectionChanged = 'onSeatSelectionChanged',
	onSeatSelectionSubmitted = 'onSeatSelectionSubmitted',
	onSeatAdded = 'onSeatAdded',
	onSeatRemoved = 'onSeatRemoved',
	inventoryUpdateStarted = 'inventoryUpdateStarted',
	inventoryUpdateCompleted = 'inventoryUpdateCompleted',
	onZoomLevelChanged = 'onZoomLevelChanged',
	onZoomInDoubleClick = 'onZoomInDoubleClick',
	onZoomInButtonClick = 'onZoomInButtonClick',
	onZoomOutButtonClick = 'onZoomOutButtonClick',
	onZoomResetButtonClick = 'onZoomResetButtonClick',
	onPriceFilterClick = 'onPriceFilterClick',
	onSeatsViewExpanded = 'onSeatsViewExpanded',
	setInventorySlot = 'setInventorySlot',
	selectSeats = 'selectSeats',
	removeSeat = 'removeSeat',
	addSeat = 'addSeat',
	initPlugin = 'initPlugin',
	init = 'init',
	priceListClicked = 'priceListClicked',
	priceListOpened = 'priceListOpened',
	priceListClosed = 'priceListClosed',
	clearFilterClicked = 'clearFilterClicked',
	applyFilterClicked = 'applyFilterClicked',
	log = 'log',
}

export const LOCALE_MAP = {
	en: 'en_US',
	es: 'es_ES',
	fr: 'fr_FR',
	de: 'de_DE',
	it: 'it_IT',
	nl: 'nl_NL',
	pt: 'pt_PT',
};

export const APPLE_SIGN_IN = {
	CLIENT_ID: 'com.headout.websignin',
};

export const TICKETS_CATEGORY = 'Tickets';

export const CLARITY_PROJECT_ID_1 = 'bkr8q7wx0t';

export const CLARITY_PROJECT_ID_2 = 'bkra4tjmu8';

export const CLARITY_PLAYER_URL = 'https://clarity.microsoft.com/player/';

export const MUST_DO_THINGS_CARDS_COUNT = { MIN: 4, MAX: 8 };

export const SECTION_CONSTRUCTOR_PREFIX = 'CAROUSEL';
export const LAZY_COMPONENT_SECTION_WRAPPER_PREFIX = 'LAZY_CAROUSEL';

export const VALIDITY_TYPES = {
	UNTIL_DATE: 'UNTIL_DATE',
	UNTIL_DAYS_FROM_PURCHASE: 'UNTIL_DAYS_FROM_PURCHASE',
	EXTENDABLE_BUT_UNKNOWN: 'EXTENDABLE_BUT_UNKNOWN',
	NOT_EXTENDABLE: 'NOT_EXTENDABLE',
};

export const BLOG_POSTS_TYPE = {
	GENERAL: 'GENERAL',
	LTD_BROADWAY_GUIDE: 'GUIDE',
	CITY_GUIDE: 'TRAVEL_GUIDE',
	LTD_AND_BROADWAY: ['SHOWS', 'CHEAP_TICKET', 'SEATING', 'RESTAURANTS'],
	CITY: ['ITINERARIES', 'BEST_TIME_TO_VISIT', 'DAY_TRIPS', 'TIPS'],
};

export const BLOG_PAGE_TYPE = {
	NORMAL: 'NORMAL',
	CITY: 'CITY',
	BROADWAY: 'BROADWAY',
	LTD: 'LTD',
};

export const BLOGS_SUPPORTED_LANG = ['en'];

export const BLOG_FALLBACK_IMAGE =
	'https://cdn-imgix-open.headout.com/blog/media/images/Blog.png';

export const BLOG_CARD_IMAGE_HEIGHT = {
	desk: {
		default: 284,
		small: 112,
	},
	mweb: {
		default: 88,
	},
};

export const BLOG_CARD_IMAGE_WIDTH = {
	desk: {
		default: 282,
		small: 180,
	},
	mweb: {
		default: 141,
	},
};

export const BLOG_GUIDE_CARD_IMAGE_HEIGHT = {
	desk: {
		default: 379,
	},
	mweb: {
		default: 152,
	},
};

export const BLOG_GUIDE_CARD_IMAGE_WIDTH = {
	desk: {
		default: 262,
	},
	mweb: {
		default: 290,
	},
};
export const BLOG_GUIDE_CARD_MAP_IMAGE_HEIGHT = 146;
export const BLOG_GUIDE_CARD_MAP_IMAGE_WIDTH = 155;

export const LTD_COLLECTION_ID = 167;

export const BROADWAY_COLLECTION_ID = 24;

export const RTL_LANGUAGE_CODES = ['ar'];

export const REM_VALUES = {
	DESKTOP: {
		1440: 16,
		1280: 14.4,
		1024: 12.8,
	},
	MOBILE: 16,
};

export const ENTITY_ICONS_FOLDER_LINK =
	'https://cdn-imgix-open.headout.com/categories';

export const PERSONA_ASSETS_FOLDER_LINK =
	'https://cdn-imgix.headout.com/persona-affinity';

export const LFC_SLICE_TYPES = {
	RICH_TEXT: 'rich_text',
	RICH_TEXT_ONLY: 'rich_text_only',
	TAB_WRAPPER: 'tab_wrapper',
	TAB: 'tab',
	ACCORDION: 'accordion',
	ACCORDION_ROW: 'accordion_row',
	FAQ_ROW: 'faq_row',
};

export const ZENDESK_VALIDITY_REGEX = /^[a-zA-Z0-9~!$%^&*_=+}{'\?\-\.@]+$/;

export const HSID_DEFAULT_VALUE = 'HSID_DEFAULT_VALUE';

export const DOMAINS_WITH_INDEXED_BOOKING_FLOWS = [
	'book.london-theater-tickets.com',
];

export const SEARCH_RESULT_TYPE = {
	CITY_COLLECTION: 'City Collection',
	CITY_EXPERIENCE: 'City Experience',
	WORLDWIDE_EXPERIENCE: 'Worldwide Experience',
	WORLDWIDE_COLLECTION: 'Worldwide Collection',
};

export const DINO_LOTTIE_URL =
	'https://cdn-imgix-open.headout.com/search/dino.json';

export const CASHBACK_LOTTIE_URL = `https://cdn-imgix.headout.com/assets/lottie/cashbackCoinAnimation.json`;

export const HEARTS_LOTTIE_URL =
	'https://cdn-imgix.headout.com/assets/lottie/reviewCountryBannerBackgroundHearts.json';

export const FIREWORKS_LOTTIE_URL =
	'https://cdn-imgix.headout.com/assets/lottie/fireworksAnimation.json';

export const STUDENTBEANS_CONNECT_LINK = {
	en: 'https://connect.studentbeans.com/v4/headout/us',
	fr: 'https://connect.studentbeans.com/v4/headout/fr',
	de: 'https://connect.studentbeans.com/v4/headout/de',
	es: 'https://connect.studentbeans.com/v4/headout/es',
	it: 'https://connect.studentbeans.com/v4/headout/it',
	// We will use en for PT and NL because localisation is tied to the territories we sign up for.
	pt: 'https://connect.studentbeans.com/v4/headout/us',
	nl: 'https://connect.studentbeans.com/v4/headout/us',
};

export const PARTNERS_IMAGES = {
	FOLDER_LINK: 'https://cdn-imgix-open.headout.com/partner-images',
	LIST: [
		{
			id: 'disneyland-paris',
			alt: 'Disneyland Paris',
		},
		{
			id: 'empire-state-building',
			alt: 'The Empire State Building',
		},
		{
			id: 'mvsei-vaticani',
			alt: 'Mvsei Vaticani',
		},
		{
			id: 'at-the-top',
			alt: 'At The Top: Burj Khalifa',
		},
		{
			id: 'chateau-de-versailles',
			alt: 'Chateau de Versailles',
		},
		{
			id: 'ain-dubai',
			alt: 'Ain Dubai',
		},
		{
			id: 'motf',
			alt: 'Museum of the Future',
		},
		{
			id: 'yas-waterworld',
			alt: 'Yas Waterworld',
		},
		{
			id: 'sydney-opera-house',
			alt: 'Sydney Opera House',
		},
		{
			id: 'big-bus',
			alt: 'Big Bus',
		},
		{
			id: 'merlin-entertainments',
			alt: 'Merlin Entertainments',
		},
		{
			id: 'warner-bros-world',
			alt: 'Warner Bros World',
		},
		{
			id: 'madison-square-garden',
			alt: 'Madison Square Garden',
		},
		{
			id: 'fcb',
			alt: 'Football Club Barcelona',
		},
		{
			id: 'parques-reunidos',
			alt: 'Parques Reunidos',
		},
		{
			id: 'real-madrid',
			alt: 'Real Madrid',
		},
		{
			id: 'universal-orlando-resorts',
			alt: 'Universal Orlando Resorts',
		},
		{
			id: 'resorts-world-singapore',
			alt: 'Resorts World Singapore',
		},
		{
			id: 'ferrari-world',
			alt: 'Ferrari World',
		},
		{
			id: 'royal-collection-trust',
			alt: 'Royal Collection Trust',
		},
		{
			id: 'coop-culture',
			alt: 'Co-op culture',
		},
		{
			id: 'english-heritage',
			alt: 'English Heritage',
		},
		{
			id: 'museu-nacional-del-prado',
			alt: 'Museu Nacional del Prado',
		},
		{
			id: 'historic-royal-palaces',
			alt: 'Historic Royal Palaces',
		},
		{
			id: 'belvedere',
			alt: 'Belvedere',
		},
		{
			id: 'uffizi-gallery',
			alt: 'Uffizi Gallery',
		},
		{
			id: 'duomo-di-milano',
			alt: 'Duomo di Milano',
		},
		{
			id: 'ocean-park',
			alt: 'Ocean Park',
		},
		{
			id: 'xoaret-mexico',
			alt: 'Xoaret Mexico',
		},
		{
			id: 'dubai-parks-and-resorts',
			alt: 'Dubai Parks and Resorts',
		},
	],
};

export const HEADOUT_HELP_NUMBERS = {
	AUS: '+61370663969',
	USA: '+1 347 897 0100',
	FR: '+33755537735',
	UK: '(+44) 117 325 5305',
	ES: '+34931227339',
	UAE: '+9718000321171',
	SG: '+6531580736',
	MY: '+601548770486',
	PL: '+48729087896',
	IT: '+39 02 8689 1704',
	PT: '+351300057144',
};

export const COUPON_TYPE = {
	BNGN: 'BNGN',
};

export const GRAND_PRIX = {
	BAHRAIN_GP: {
		TGID: '20014',
		BANNER_IMAGE_URL: {
			DESKTOP:
				'https://cdn-s3.headout.com/assets/images/banner/BahrainGP-hires-desktop.jpg',
			MOBILE: 'https://cdn-s3.headout.com/assets/images/banner/BahrainGP-hires-mobile.jpg',
		},
	},
	SAUDI_GP: {
		TGID: '20157',
		BANNER_IMAGE_URL: {
			DESKTOP:
				'https://cdn-s3.headout.com/assets/images/banner/SaudiGP-hires-desktop.jpg',
			MOBILE: 'https://cdn-s3.headout.com/assets/images/banner/SaudiGP-hires-mobile.jpg',
		},
	},
	ALL_TGIDS: [
		'20014',
		'20157',
		'20015',
		'20018',
		'19708',
		'20158',
		'20016',
		'20017',
		'12041',
		'12040',
		'20159',
		'19873',
		'20021',
		'20026',
		'20160',
		'20161',
		'17637',
		'17292',
		'20949',
		'19877',
		'6735',
	],
};

export const HOME_PAGE_VIDEO_BANNER_DWEB =
	'https://cdn-imgix.headout.com/media/videos/42bc24e61f0e32e3fbbefb0cbedbc961-Global%20Banner%20Video%20Desktop%20Version.mp4';

export const HOME_PAGE_VIDEO_BANNER_MWEB =
	'https://cdn-imgix.headout.com/media/videos/6303cabfd424e79083f458a3fddb367f-Global%20Banner%20Video%20Mobile%20Version.mp4';

export const HOME_PAGE_FALLBACK_BANNER_DWEB =
	'https://cdn-imgix.headout.com/media/images/214bb484bb33d864250442817c7a14e8-default_1.1.1.jpg';

export const HOME_PAGE_FALLBACK_BANNER_MWEB =
	'https://cdn-imgix.headout.com/media/images/102cf59506488691a790d5f65b6ac093-default_1.1.1.jpg';

export const HEART_URL =
	'https://cdn-imgix-open.headout.com/home/lottie-json/heart.json';

export const CASHBACK_COIN_ANIMATION_URL =
	'https://cdn-s3.headout.com/assets/lottie/cashbackCoinAnimation.json';

export const FLAGS_FOLDER_URL =
	'https://cdn-imgix-open.headout.com/home/country-flags/4x3';

export const WHY_HEADOUT_LIST_DATA = [
	{
		color: '#00C4EB',
		url: 'https://cdn-imgix-open.headout.com/home/lottie-json/gemstone.json',
	},
	{
		color: '#088943',
		url: 'https://cdn-imgix-open.headout.com/home/lottie-json/money.json',
	},
	{
		color: '#E5006E',
		url: HEART_URL,
	},
	{
		color: '#FFF266',
		url: 'https://cdn-imgix-open.headout.com/home/lottie-json/sunglasses.json',
	},
];

export const BLANK_PLACEHOLDER = ' ';

export const ADYEN = {
	SUPPORTED_LOCALES: {
		en: 'en-US',
		es: 'es-ES',
		fr: 'fr-FR',
		de: 'de-DE',
		it: 'it-IT',
		nl: 'nl-NL',
		pt: 'pt-PT',
		ar: 'ar',
		ko: 'ko-KR',
		pl: 'pl-PL',
	},
	FIELD_TYPE: {
		CARD_NUMBER: 'encryptedCardNumber',
		EXPIRY_DATE: 'encryptedExpiryDate',
		EXPIRY_MONTH: 'encryptedExpiryMonth',
		EXPIRY_YEAR: 'encryptedExpiryYear',
		CVV: 'encryptedSecurityCode',
	},
	THREE_DS_SANDBOX_URL: 'https://test.adyen.com/hpp/3d/validate.shtml',
	NATIVE_3DS: 'threeDS2',
	PLACEHOLDER_LABELS: {
		'creditCard.numberField.placeholder': CARD_NUMBER_PLACEHOLDER,
		'creditCard.cvcField.placeholder.4digits': '',
		'creditCard.cvcField.placeholder.3digits': '',
	},
	EMPTY_PLACEHOLDERS: {
		'creditCard.numberField.placeholder': BLANK_PLACEHOLDER,
		'creditCard.expiryDateField.placeholder': BLANK_PLACEHOLDER,
		'creditCard.cvcField.placeholder.4digits': BLANK_PLACEHOLDER,
		'creditCard.cvcField.placeholder.3digits': BLANK_PLACEHOLDER,
	},
	ANALYTICS_FIELD_NAME: {
		encryptedCardNumber: 'Card Number',
		encryptedExpiryDate: 'Expiry',
		encryptedSecurityCode: 'CVV',
	},
	ENV: {
		LIVE: 'live',
		TEST: 'test',
		ODE: 'odeadyen',
	},
};

export const SEARCH_ENTITY_TYPE = {
	CITY: 'city',
	PRODUCT: 'product',
	COLLECTION: 'collections',
};

export const SEARCH_INDEX_SETTINGS = {
	CITY: {
		searchableAttributes: [
			'displayName',
			'country.displayName',
			'timeZone',
		],
		hitsPerPage: 1,
		isLocationSpecificSearchResults: true,
	},
	PRODUCT: {
		searchableAttributes: ['name', 'summary', 'highlights'],
		hitsPerPage: 3,
		isLocationSpecificSearchResults: false,
	},
	COLLECTION: {
		searchableAttributes: ['displayName'],
		hitsPerPage: 2,
		isLocationSpecificSearchResults: false,
	},
};

export const MAX_RESULTS_SEARCH_DROPDOWN = 6;

export const UNIVERSAL_SEARCH_ID = 'universal-search-input';

export const DESKTOP_HEADER_CLASSNAME = 'header-wrapper';

export const DESKTOP_HEADER_Z_INDEX = 100;

export const HOME_PAGE_CONTENT_START_ID = 'home-page-content-start';

export const EXPERIENCE_PAGE_CONTENT_START_ID = 'experience-page-content-start';
export const CITY_PAGE_CONTENT_START_ID = 'city-page-content-start';

export const LIVE_PRICING = {
	SUPPORTED: 'YES',
	CHECKOUT_ONLY: 'CHECKOUT_ONLY',
	PRICE_CHANGED: 'pricing-change-success',
};

export const SORT_TYPE_RECENTLY_VIEWED = 'sort-type=RECENTLY_VIEWED';

export const DOCUMENT_READY_STATES = {
	LOADING: 'loading',
	INTERACTIVE: 'interactive',
	COMPLETE: 'complete',
};

export const SEATMAP_DATE_TIME_DRAWER_ANIMATION_TIME = 300;

export const CONFIRMATION_PAGE_EXPERIMENT_CITY_CODES = [
	'ROME',
	'PARIS',
	'BARCELONA',
	'LONDON',
	'DUBAI',
	'FLORENCE',
	'MADRID',
	'VENICE',
	'NAPLES',
	'LISBON',
];

export const COMBO_UPSELL_TGID_TID_MAP: { [key: string]: string | string[] } = {
	'3437': '5310',
	'1866': '2638',
	'6732': '17521',
	'5730': '10294',
	'9651': '17458',
	'8541': '15250',
	'6235': '11325',
	'7563': '13770',
	'12045': ['23110', '46004'],
	'14126': '26842',
	'17655': '33676',
	'3394': '5251',
};

export const COMBO_UPSELL_NON_FEE_TGIDS = [
	'3437',
	'1866',
	'6732',
	'5730',
	'12045',
	'14126',
	'3394',
];

export const BLIMP_ANIMATION_LOTTIE_URL = `https://cdn-s3.headout.com/assets/lottie/blimpAnimation.json`;

export const COMBO_UPSELL_ANIMATION_LOTTIE_URL = `https://cdn-s3.headout.com/assets/lottie/comboUpsell.json`;

export const CONFUSED_DINO_LOTTIE_URL = `https://cdn-s3.headout.com/assets/lottie/confusedDinoLottie.json`;

export const F1_EXPERIENCE_DATE_MAP = {
	'6735': '2023-11-24',
	'17292': '2023-09-15',
	'19877': '2023-10-27',
	'20021': '2023-07-21',
	'20026': '2023-07-28',
	'20160': '2023-08-25',
	'20161': '2023-08-26',
	'20949': '2023-10-20',
	'21071': '2023-09-01',
	'23520': '2023-07-30',
};
export const UAE_COUNTRY_CODE = 'ae';
export const COLLECTIONS_LIMIT = {
	PLACES_TO_VISIT: 100,
	GLOBAL_HOMEPAGE: 50,
	DEFAULT: 20,
};

export const PRODUCT_LIST_LIMIT = {
	DEFAULT: 30,
};

export const APP_PUSH_PAGE = {
	FALLBACK_DEEPLINK: 'https://headout.app.link/appPushFallback',
	COUPON_ICON_URL:
		'https://cdn-imgix.headout.com/assets/images/app-push-page/coupon.svg',
	FLASH_ICON_URL:
		'https://cdn-imgix.headout.com/assets/images/app-push-page/flash.svg',
	HEART_ICON_URL:
		'https://cdn-imgix.headout.com/assets/images/app-push-page/heart.svg',
	QR_SCANNER_URL:
		'https://cdn-imgix.headout.com/assets/images/app-push-page/app-push-page-qr.png',
	STORE_ICON_URL:
		'https://cdn-imgix.headout.com/assets/images/app-push-page/stores.svg',
	HEART_EYES_ICON_URL:
		'https://cdn-imgix.headout.com/assets/images/app-push-page/heart-eyes.svg',
	TICKET_SCREEN_ILLUSTRATION_URL:
		'https://cdn-imgix.headout.com/assets/images/app-push-page/ticket-screen.png',
};

export const DROPS_PROMOTION_PAGE = {
	DROPS_APP_DISCOUNT_IMAGE:
		'https://cdn-imgix.headout.com/assets/images/drops/mobile_discounts.png',
};

export const BUTTON_LOADING_THRESHOLD_TIME = 45000;

export const SITEMAP_PAGE_LIMIT = 102;

export const CITIES_SITEMAP_FILTERS = [
	{ label: 'TOP_100', urlParam: '', apiParam: '' },
	{ label: 'ASIA', urlParam: 'asia', apiParam: 'ASIA' },
	{ label: 'AFRICA', urlParam: 'africa', apiParam: 'AFRICA' },
	{ label: 'EUROPE', urlParam: 'europe', apiParam: 'EUROPE' },
	{
		label: 'NORTH_AMERICA',
		urlParam: 'north-america',
		apiParam: 'NORTH_AMERICA',
	},
	{
		label: 'SOUTH_AMERICA',
		urlParam: 'south-america',
		apiParam: 'SOUTH_AMERICA',
	},
	{
		label: 'OCEANIA',
		urlParam: 'oceania',
		apiParam: 'OCEANIA',
	},
];

export const COLLECTIONS_SITEMAP_FILTERS = [
	{ label: 'TOP_100', urlParam: '' },
	{ label: 'A-E', urlParam: 'a-e' },
	{ label: 'F-K', urlParam: 'f-k' },
	{ label: 'L-P', urlParam: 'l-p' },
	{
		label: 'Q-U',
		urlParam: 'q-u',
	},
	{
		label: 'V-Z',
		urlParam: 'v-z',
	},
];

export const FPX_RESULT_CODE = {
	AUTHORISED: 'authorised',
	REFUSED: 'refused',
	CANCELLED: 'cancelled',
	ERROR: 'error',
};

export const FPX_FAILURE_CASES = [
	FPX_RESULT_CODE.REFUSED,
	FPX_RESULT_CODE.CANCELLED,
	FPX_RESULT_CODE.ERROR,
];

export const GDPR_COUNTRY_CODES = [
	'AT',
	'BE',
	'BG',
	'HR',
	'CY',
	'CZ',
	'DK',
	'EE',
	'FI',
	'FR',
	'DE',
	'GR',
	'HU',
	'IE',
	'IT',
	'LV',
	'LT',
	'LU',
	'MT',
	'NL',
	'PL',
	'PT',
	'RO',
	'SK',
	'SI',
	'ES',
	'SE',
	'GB',
	'CH',
	'BH',
	'IL',
	'QA',
	'TR',
	'KE',
	'MU',
	'NG',
	'ZA',
	'UG',
	'JP',
	'KR',
	'NZ',
	'AR',
	'UY',
];

export const PLACES_TO_VISIT_SLUGS: Record<string, string> = {
	EN: 'places-to-visit',
	ES: 'lugares-para-visitar',
	FR: 'lieux-a-visiter',
	DE: 'sehenswuerdigkeiten',
	NL: 'bezienswaardigheden',
	PT: 'lugares-para-visitar',
	IT: 'luoghi-da-visitare',
};

export const ERROR_MESSAGES = Object.freeze({
	UNKNOWN_IMAGE_SRC_RENDERED: 'Unknown Image Source Rendered',
	LIVE_PRICE_CHECK_FAILED: 'Live Price Check Failed',
	USER_ABORTED: 'The user aborted a request.',
});

export const RIV_CHAIR_ANIMATION =
	'https://cdn-imgix.headout.com/assets/rive/seatLoader.riv';

export const HARDCODED_BILINKS = {
	'14128':
		'JTdCJTIydCUyMiUzQSUyMkV4dHJhJTIwMTUlMjUlMjBPZmYlMjBvbiUyMFlvdXIlMjBGaXJzdCUyMFB1cmNoYXNlJTIwb2YlMjBWaWV3JTIwQXQlMjBUaGUlMjBQYWxtJTIwVGlja2V0cyUyMiUyQyUyMmRlc2MlMjIlM0ElMjJVc2UlMjBjb2RlJTIwRlJFU0gxNSUyMHVwb24lMjBjaGVja291dC4lMjBIdXJyeSUyQyUyMGxpbWl0ZWQlMjB0aW1lJTIwb2ZmZXIlMjBvbmx5LiUyMiUyQyUyMmMlMjIlM0ElMjJGUkVTSDE1JTIyJTJDJTIydHlwZSUyMiUzQSUyMlBST01PX01BTlVBTCUyMiUyQyUyMndpbGRDYXJkJTIyJTNBJTIyREFJTFklMjIlN0Q%3D',
};

export const BROADWAY_SEAT_SELECTION_VISUALIZATION = [
	10017, 11340, 1293, 19633, 23939, 24671, 24920, 25023, 519, 5838, 10069,
	11845, 17676, 19636, 24533, 24863, 24929, 512, 5806, 730, 508, 507, 24867,
	25023, 25380, 25633, 25673, 25746, 25747, 25949, 26404, 26501,
];

export const BRAND_EXPERIMENT_EXEMPTED_CITIES = ['ROME', 'PARIS', 'DUBAI'];

export const MICROSOFT_LCID_MAP: { [key: string]: number } = {
	en: 1033,
	es: 1034,
	fr: 1036,
	it: 1040,
	de: 1031,
	nl: 1043,
};

export const BI_LINK_URL =
	'https://cdn-s3.headout.com/bilink-tgid-config/bilink-tgid-map.json';

export const CTA_TYPE = {
	CANCEL: 'Cancel',
	BACK: 'Back',
	CONFIRM: 'Confirm',
	SELECT: 'Select',
};

export const SHORTER_CACHE_AGE = 10;

export const LOCALHOST = 'http://localhost:4000';

export const COOKIE_DELIMITER = '-';

export enum broadwaySectionNames {
	ORCH = 'orchestra',
	FMEZ = 'frontmezzanine',
	RMEZ = 'rearmezzanine',
	MMEZ = 'midmezzanine',
	MEZ = 'mezzanine',
	BALC = 'balcony',
	DRESS = 'dresscircle',
}

export const PAYMENT_METHODS_CONTAINER_ID = 'payment-methods-wrapper';

export const APP_VENDOR_IMAGE_HEIGHT = 45;
export const APP_VENDOR_IMAGE_WIDTH = 140;
export const DOWNLOAD_APP_QR_DIM = 84;

export const DEFAULT_IMAGE_DENSITY = 1.5;

export const MULTI_SELECTION_FILTER_ANIMATION_TIMEOUT = 315;

export const TICKET_CATEGORY_PAGE_SUBCATEGORIES_SECTION_INITIAL_FETCH_COUNT = 3;

export const TICKET_CATEGORY_ID = 1;

export const TOUR_PROPERTIES = {
	LANG: 'LANGUAGE_CODE',
};

export const GIF_LOADER_URL = `https://${CDN_IMGIX_BASE_SERVER}/assets/gif/headoutGifLoader.gif`;

export const GIF_LOADER_WHITE_BG_URL = `https://${CDN_IMGIX_BASE_SERVER}/assets/gif/headoutGifLoaderWhiteBg.gif`;

export const COLLECTION_DESC_TYPE = {
	COLLECTION_LANDING_PAGE: 'COLLECTION_LANDING_PAGE',
	GENERAL: 'GENERAL',
};

export const SIGNED_OUT_USER_IMG_SRC = `https://${CDN_IMGIX_BASE_SERVER}/assets/images/credits/SignedOutUser.png`;

export const MANAGE_BOOKING_VIEW_CREDITS = 'manage_booking_view_credits';

export const BOOKING_STAGES: {
	PAX_SELECTION: string;
	TIME_SELECTION: string;
} = {
	PAX_SELECTION: 'PAX_SELECTION',
	TIME_SELECTION: 'TIME_SELECTION',
};

export const CHECKOUT_DATE_TIME_DELIMITER = '•';

export const COUPON_ERROR = {
	TITLE: 'Coupon Error',
	LOGIN_ERROR_CODE: 'CAL-0408',
};

export const DISABLE_SELECT_PAGE_COLLECTIONS = [1011, 1019, 1143];
export const DISABLE_SELECT_PAGE_TGIDS = [
	'25089',
	'2449',
	'7148',
	'846',
	'7654',
	'11899',
	'16959',
	'16156',
	'24878',
	'18288',
];
export const DISABLE_SELECT_PAGE_DOMAINS = [
	'stonehenge-london-tours.com',
	'mount-fuji',
	'tickets-sydney',
	'milford-sound-cruises',
	'pompeii-tickets',
	'greatoceanroad',
	'malaysia-tickets',
	'phiphi-islands-tours',
];

export const PAYPAL_SDK = 'PAYPAL_SDK';

export const FEE_LABELS = {
	CANCELLATION_INSURANCE_FEE: 'cancellation insurance fee',
	CANCELLATION_INSURANCE: 'cancellation insurance',
	CONVENIENCE_FEE: 'convenience fee',
	HELIPORT_FEE: 'heliport fee',
	PRIORITY_BOARDING: 'priority boarding',
	SERVICE_CHARGE: 'service charge',
	SERVICE_TAX: 'service tax',
	TAX: 'tax',
	VAT: 'value added tax (vat)',
	VENDOR_SERVICE_FEE: 'vendor service fee',
	INTREPID_MEUSEUM: 'intrepid museum',
	SEAT_RESERVATION_FEE: 'seat reservation fee',
	FEE: 'fee',
	AUDIO_GUIDE_FEE: 'audio guide fee',
};

// this is also getting used to control the checkout screen experiment
export const EXCLUDED_SUBCAT_IDS_DWEB_SELECT_PAX_EXP = [1019, 1011];

//#TODO: can be moved to the backend if we get more such requests
export const SKIP_FLEXI_DESCRIPTOR_LIST = [
	2895, 4851, 7312, 25078, 26765, 26612, 28318,
];

export const customEvents = {
	ADTEN_CHALLENGE_MODAL_OPEN: 'adyen::challengeModal:open',
} as const;

export const CONFETTI_LOTTIE = `https://tourlandish.s3.amazonaws.com/assets/lottie/confetti.json?fslkafjd`;

export const LANDMARK_MAP_MARKER_URL =
	'https://cdn-imgix-open.headout.com/itinerary/map/pass-by-landmark.svg';

export const POI_ICON_MAP: { [key: string]: string } = {
	24: 'https://cdn-imgix.headout.com/assets/svg/poi/toilets.svg',
	25: 'https://cdn-imgix.headout.com/assets/svg/wifi.svg',
	90: 'https://cdn-imgix.headout.com/assets/svg/info.svg',
	21: 'https://cdn-imgix.headout.com/assets/svg/shopping.svg',
	33: 'https://cdn-imgix.headout.com/assets/svg/accessibility.svg',
	32: 'https://cdn-imgix.headout.com/assets/svg/accessibility.svg',
	34: 'https://cdn-imgix.headout.com/assets/svg/stroller.svg',
	1: 'https://cdn-imgix.headout.com/assets/svg/poi/cloak-room.svg',
	4: 'https://cdn-imgix.headout.com/assets/svg/poi/nursing-room.svg',
	5: 'https://cdn-imgix.headout.com/assets/svg/pets.svg',
	6: 'https://cdn-imgix.headout.com/assets/svg/poi/restraurant.svg',
	7: 'https://cdn-imgix.headout.com/assets/svg/poi/first-aid.svg',

	info: 'https://cdn-imgix.headout.com/assets/svg/info.svg',
};

export const MARKER_PIN = {
	BY_BUS: 'https://cdn-imgix.headout.com/assets/svg/bus-pin.svg',
	BY_METRO: 'https://cdn-imgix.headout.com/assets/svg/train-pin.svg',
	BY_TRAM: 'https://cdn-imgix.headout.com/assets/svg/train-pin.svg',
	BY_TRAIN: 'https://cdn-imgix.headout.com/assets/svg/train-pin.svg',
	BY_CAR: 'https://cdn-imgix.headout.com/assets/svg/parking-pin.svg',
};

export const LANG_ICON_ID_MAP: {
	[k: string]: { [key: string]: number };
} = {
	enLabelMap: {
		'Souvenir shop': 21,
		Toilets: 24,
		Wifi: 25,
		ATMs: 29,
		'Wheelchair available': 32,
		'Wheelchair accessible': 33,
		'Strollers allowed': 34,
		'Transportation services': 89,
		Videoguides: 90,
		'Shower rooms': 98,
		'Cloak room': 1,
		'Baby nursing rooms': 4,
		'Service animals allowed': 5,
		'Dining outlets': 6,
		'First aid': 7,
	},
	deLabelMap: {
		Souvenirladen: 21,
		Toiletten: 24,
		WLAN: 25,
		Geldautomaten: 29,
		'Rollstuhl verfügbar': 32,
		Rollstuhlgerecht: 33,
		'Kinderwagen erlaubt': 34,
		Transferdienste: 89,
		Videoguides: 90,
	},
	esLabelMap: {
		'Tienda de recuerdos': 21,
		Aseos: 24,
		Wifi: 25,
		'Cajeros automáticos': 29,
		'Silla de ruedas disponible': 32,
		'- El palacio es accesible para sillas de ruedas.': 33,
		'Se admiten cochecitos': 34,
		'Servicios de transporte': 89,
		Videoguías: 90,
	},
	frLabelMap: {
		'Boutique de souvenirs': 21,
		Toilettes: 24,
		WiFi: 25,
		DAB: 29,
		'Fauteuil roulant disponible': 32,
		'Accessible en fauteuil roulant': 33,
		'Poussettes autorisées': 34,
		'Services de transport': 89,
		Vidéoguides: 90,
	},
	itLabelMap: {
		'Negozio di souvenir': 21,
		'Servizi igienici': 24,
		'Wi-Fi': 25,
		Bancomat: 29,
		'Sedia a rotelle disponibile': 32,
		'Accessibile alle sedie a rotelle': 33,
		'Passeggini ammessi': 34,
		'Servizi di trasporto': 89,
		Videoguide: 90,
	},
	nlLabelMap: {
		Souvenirwinkel: 21,
		Toiletten: 24,
		Wifi: 25,
		Geldautomaten: 29,
		'Rolstoel beschikbaar': 32,
		'Toegankelijk voor rolstoelen': 33,
		'Kinderwagens toegestaan': 34,
		Transportdiensten: 89,
		Videogidsen: 90,
	},
	ptLabelMap: {
		'Loja de souvenir': 21,
		Banheiros: 24,
		'Wi-Fi': 25,
		'Caixa eletrônico': 29,
		'Cadeira de rodas disponível': 32,
		'Acessível para cadeirantes': 33,
		'Carrinhos de bebê permitidos': 34,
		'Serviços de transporte': 89,
		Videoguias: 90,
	},
};

// base root font at 100%
export const BASE_ROOT_FONT_SIZE = 16;

export const COLLECTION_CARD_RANK_FONTS = [
	'https://cdn-imgix.headout.com/assets/svg/rank-bold-purps/1.svg',
	'https://cdn-imgix.headout.com/assets/svg/rank-bold-purps/2.svg',
	'https://cdn-imgix.headout.com/assets/svg/rank-bold-purps/3.svg',
	'https://cdn-imgix.headout.com/assets/svg/rank-bold-purps/4.svg',
	'https://cdn-imgix.headout.com/assets/svg/rank-bold-purps/5.svg',
	'https://cdn-imgix.headout.com/assets/svg/rank-bold-purps/6.svg',
	'https://cdn-imgix.headout.com/assets/svg/rank-bold-purps/7.svg',
	'https://cdn-imgix.headout.com/assets/svg/rank-bold-purps/8.svg',
	'https://cdn-imgix.headout.com/assets/svg/rank-bold-purps/9.svg',
	'https://cdn-imgix.headout.com/assets/svg/rank-bold-purps/10.svg',
];

export const TOFU_REVIEWS_SECTION_INDEX = 8;
export const TOFU_M4_VALID_CITY_LANGUAGE_MAP: { [key: string]: string[] } = {
	en: ['DUBAI', 'SINGAPORE', 'PARIS', 'ROME'],
	fr: ['PARIS'],
	it: ['ROME'],
};

export type TNewExperienceCardWidget = {
	title: string;
	subText: string;
	productImages: Record<string, any>;
};

const UNIQUE_DUBAI_NEW_EXP_CARDS_DATA = new Map([
	[
		19754,
		{
			title: 'Go on a thrilling Wildlife Safari in Dubai',
			subText:
				'Adventure, leisure & edutainment at Dubai Safari Park with safaris, shows & wildlife encounters.',
			productImages: [
				{
					metadata: {
						altText:
							'Elephants walking in Dubai Safari Park with visitors observing.',
						videoDuration: null,
						uploadDate: '2022-11-21',
					},
					type: 'IMAGE',
					url: 'https://cdn-imgix.headout.com/media/images/e6957f29affa549aeaa282a923702c63-25004-dubai-combo--save-4---dubai-safari-park-explorer-safari---aya-universe-tickets-02.jpg',
				},
			],
		},
	],
	[
		1878,
		{
			title: 'Watch Dolphins & Seals perform live at Dolphinarium',
			subText:
				'Enjoy the dolphin and seal show featuring juggling, singing, and dancing acts.',
			productImages: [
				{
					metadata: {
						altText:
							'Dolphins and seals performing tricks at Dubai Dolphinarium show.',
						videoDuration: null,
						uploadDate: '2022-11-21',
					},
					type: 'IMAGE',
					url: 'https://cdn-imgix.headout.com/media/images/aed91d9aa9c242c2fd254528a6564191-1878-dubai-dubai-dolphinarium-tickets--dolphin---seal-show-01.jpg',
				},
			],
		},
	],
	[
		14494,
		{
			title: 'Visit Sky Views Observatory',
			subText:
				'Get the best views of Dubai from the top of the Address Sky View Hotel.',
			productImages: [
				{
					metadata: {
						altText:
							'Dubai skyline view from Sky Views Observatory with Infinity des Lumières exhibition tickets.',
						videoDuration: null,
						uploadDate: '2022-11-21',
					},
					type: 'IMAGE',
					url: 'https://cdn-imgix.headout.com/tour/27397/TOUR-IMAGE/b33781d5-751c-42f4-b241-d3e6c52e4895-14494-dubai-sky-views-observatory-tickets-4.jpg',
				},
			],
		},
	],
	[
		10429,
		{
			title: 'Skydive Over Dubai',
			subText:
				'Take a leap with the ultimate skydiving experience in Dubai by booking the Tandem Skydive.',
			productImages: [
				{
					metadata: {
						altText:
							'Skydiver tandem jumping over Palm Jumeirah, Dubai, with cityscape and coastline below.',
						videoDuration: null,
						uploadDate: '2022-11-21',
					},
					type: 'IMAGE',
					url: 'https://cdn-imgix.headout.com/media/images/2bd39a5e929bffdb235a621bfd6f99e0-10429-dubai-skydive-dubai--tandem-skydiving-at-the-palm-drop-zone-01.jpg',
				},
			],
		},
	],
	[
		20869,
		{
			title: 'Explore the AYA Universe',
			subText:
				'Step into the future and experience virtual reality in 12 themed interactive zones.',
			productImages: [
				{
					metadata: {
						altText: 'Visitors inside AYA Universe.',
						videoDuration: null,
						uploadDate: '2022-11-21',
					},
					type: 'IMAGE',
					url: 'https://cdn-imgix.headout.com/media/images/d39c3574c1f3647e6ee53b6e77de2bdf-20869---Dubai---Tickets-to-AYA-Universe---02.jpg',
				},
			],
		},
	],
	[
		15810,
		{
			title: 'Ski and Snowboard at Ski Dubai',
			subText:
				'Pick from multiple packages at Ski Dubai to enjoy your day of snowy fun in the desert.',
			productImages: [
				{
					metadata: {
						altText:
							'Visitors enjoying snow activities at Ski Dubai indoor snow park, Dubai, UAE.',
						videoDuration: null,
						uploadDate: '2022-11-21',
					},
					type: 'IMAGE',
					url: 'https://cdn-imgix.headout.com/media/images/d54ad8ee6e0a51de8870fcc02da7baef-15810-dubai-ski-dubai--snow-daycation-pass012.jpg',
				},
			],
		},
	],
	[
		9796,
		{
			title: 'Zipline Through Dubai Marina',
			subText:
				'Ride the Xline Dubai Marina Zipline and savor the descent from the Amwaj Towers.',
			productImages: [
				{
					metadata: {
						altText:
							'Person ziplining over Dubai Marina with skyscrapers and waterfront views, XLine Dubai Marina Zip Line experience.',
						videoDuration: null,
						uploadDate: '2022-11-21',
					},
					type: 'IMAGE',
					url: 'https://cdn-imgix.headout.com/media/images/f9752ebe2bff355c4417fbc8ca90dc7c-9796-dubai-xdubai-zipline-dubai-marina-01.jpg',
				},
			],
		},
	],
	[
		25441,
		{
			title: 'Hot air balloon ride in Dubai',
			subText:
				'Float up to 300m, soaking in panoramic views of Burj Khalifa and Palm Jumeirah.',
			productImages: [
				{
					metadata: {
						altText: 'XLine Dubai ziplining adventure.',
						videoDuration: null,
						uploadDate: '2022-11-21',
					},
					type: 'IMAGE',
					url: 'https://cdn-imgix.headout.com/media/images/ec1818eebae38146d10dd7d86d782500-TheDubaiBalloonatAtlantis-23Aquaventure.jpg',
				},
			],
		},
	],
	[
		3841,
		{
			title: 'Ride the dunes & watch sunrise in the Desert',
			subText:
				'Enjoy a 4-hour sunrise desert safari with photostops, sandboarding & a picnic breakfast.',
			productImages: [
				{
					metadata: {
						altText:
							'Desert safari at sunrise in Dubai with wildlife and picnic breakfast setup.',
						videoDuration: null,
						uploadDate: null,
					},
					type: 'IMAGE',
					url: 'https://cdn-imgix.headout.com/tour/5878/TOUR-IMAGE/fb551f9f-1444-455c-9d2a-e4fa4fbfe411-3841-dubai--sunrise-safari-with-wildlife-experience-01.jpg',
				},
			],
		},
	],
	[
		17774,
		{
			title: 'Scuba Dive in the world’s deepest pool',
			subText:
				"Dive into the world's largest indoor pool & explore a post-apocalyptic underwater city.",
			productImages: [
				{
					metadata: {
						altText: 'Scuba Dive in the world’s deepest pool.',
						videoDuration: null,
						uploadDate: null,
					},
					type: 'IMAGE',
					url: 'https://cdn-imgix.headout.com/tour/33928/TOUR-IMAGE/f96a51c5-79fe-4c6f-94ab-8e782abdd53b-17774-dubai-deep-dive-dubai---discover-scuba-diving--01.jpg',
				},
			],
		},
	],
	[
		20884,
		{
			title: 'Drive a Formula race car',
			subText:
				'Race like a pro at Yas Marina Circuit, combining speed and luxury.',
			productImages: [
				{
					metadata: {
						altText:
							'Yas Marina Circuit Formula Yas 3000 driving experience in Dubai.',
						videoDuration: null,
						uploadDate: null,
					},
					type: 'IMAGE',
					url: 'https://cdn-imgix.headout.com/media/images/2470504c77f2863f5b7e056c75cf741c-20884-dubai-yas-marina-circuit-formula-yas-3000-driving-experience-01a.jpg',
				},
			],
		},
	],
	[
		31012,
		{
			title: 'Enjoy heritage & kayaking adventure in Hatta',
			subText:
				'Experience Hatta’s heritage featuring breathtaking views & kayaking at the Dam.',
			productImages: [
				{
					metadata: {
						altText: 'Young man kayaking in Hatta Dam Dubai.',
						videoDuration: null,
						uploadDate: null,
					},
					type: 'IMAGE',
					url: 'https://cdn-imgix.headout.com/media/images/2f51c347bdb4e8c9c7fded2f1bfffcc5-AdobeStock-287780103.jpeg',
				},
			],
		},
	],
]);

const SUBTEXT_EXPERIENCE_CARD_LAYOUT_DATA = new Map([
	['5835', UNIQUE_DUBAI_NEW_EXP_CARDS_DATA],
]);

export const isExpCardsSubtextLayout = (
	collectionId: string,
	cityCode: string,
) => {
	return (
		cityCode === 'DUBAI' &&
		SUBTEXT_EXPERIENCE_CARD_LAYOUT_DATA.has(collectionId)
	);
};

export const defaultNewExperienceCard: TNewExperienceCardWidget = {
	title: '',
	subText: '',
	productImages: [],
};

export const getExperienceCardsData = (collectionId: string) => {
	const collectionProducts =
		SUBTEXT_EXPERIENCE_CARD_LAYOUT_DATA.get(collectionId);
	return collectionProducts;
};

type CityCollectionData = {
	displayNamePath: string[];
	displayNameValuePath?: string[];
	collectionId: string;
	cityCode: string;
	rank: string;
	isAfterProductFeed?: boolean;
};

export const TOFU_CITY_BOOKINGS_LAST_MONTH: Map<
	string,
	TCityLastMonthBookingsData[]
> = new Map([
	[
		'DUBAI',
		[
			{ collectionId: 2862, visibleBookingsCount: '38K' },
			{ collectionId: 4122, visibleBookingsCount: '28K' },
			{ collectionId: 158, visibleBookingsCount: '14K' },
			{ collectionId: 367, visibleBookingsCount: '8K' },
			{ collectionId: 1447, visibleBookingsCount: '7K' },
			{ collectionId: 2858, visibleBookingsCount: '5K' },
			{ collectionId: 384, visibleBookingsCount: '2K' },
			{ collectionId: 388, visibleBookingsCount: '1K' },
			{ collectionId: 3700, visibleBookingsCount: '1K' },
			{ collectionId: 295, visibleBookingsCount: '1K' },
		],
	],
	[
		'ROME',
		[
			{ collectionId: 189, visibleBookingsCount: '8K' },
			{ collectionId: 2566, visibleBookingsCount: '7K' },
			{ collectionId: 2984, visibleBookingsCount: '7K' },
			{ collectionId: 592, visibleBookingsCount: '3K' },
			{ collectionId: 220, visibleBookingsCount: '2K' },
			{ collectionId: 2637, visibleBookingsCount: '1K' },
			{ collectionId: 572, visibleBookingsCount: '1K' },
			{ collectionId: 3665, visibleBookingsCount: '100' },
			{ collectionId: 1171, visibleBookingsCount: '100' },
			{ collectionId: 2704, visibleBookingsCount: '100' },
		],
	],
	[
		'PARIS',
		[
			{ collectionId: 254, visibleBookingsCount: '7K' },
			{ collectionId: 252, visibleBookingsCount: '6K' },
			{ collectionId: 243, visibleBookingsCount: '4K' },
			{ collectionId: 269, visibleBookingsCount: '2K' },
			{ collectionId: 575, visibleBookingsCount: '1K' },
			{ collectionId: 3514, visibleBookingsCount: '1K' },
			{ collectionId: 253, visibleBookingsCount: '1K' },
			{ collectionId: 4208, visibleBookingsCount: '1K' },
			{ collectionId: 257, visibleBookingsCount: '100' },
			{ collectionId: 2646, visibleBookingsCount: '100' },
			{ collectionId: 1305, visibleBookingsCount: '100' },
		],
	],
	[
		'SINGAPORE',
		[
			{ collectionId: 1173, visibleBookingsCount: '5K' },
			{ collectionId: 517, visibleBookingsCount: '4K' },
			{ collectionId: 518, visibleBookingsCount: '3K' },
			{ collectionId: 522, visibleBookingsCount: '2K' },
			{ collectionId: 1492, visibleBookingsCount: '2K' },
			{ collectionId: 521, visibleBookingsCount: '1K' },
			{ collectionId: 525, visibleBookingsCount: '1K' },
			{ collectionId: 2889, visibleBookingsCount: '1K' },
			{ collectionId: 1537, visibleBookingsCount: '1K' },
			{ collectionId: 524, visibleBookingsCount: '100' },
		],
	],
]);

export const TOFU_VERTICAL_COLLECTION_LAYOUT_CITIES: string[] = [
	'DUBAI',
	'SINGAPORE',
	'ROME',
	'PARIS',
];

export const DUBAI_FOOD_TOURS_COLLECTION = {
	displayName: "Eat like no one's watching",
	collectionId: '5856',
	cityCode: 'DUBAI',
	rank: '',
};

export const TOFU_EXPERIENCES_COLLECTIONS = new Set(['5835']);

export const TOFU_CITY_PAGE_COLLECTIONS_DATA: Map<
	string,
	CityCollectionData[]
> = new Map([
	[
		'DUBAI',
		[
			{
				//TODO: displayNamePath should be BE driven, will work in usecases specific to this task, might fail in others
				displayNamePath: ['BUCKET_LIST_EXPERIENCES'],
				collectionId: '5835',
				cityCode: 'DUBAI',
				rank: '',
			},
		],
	],
	[
		'ROME',
		[
			{
				displayNamePath: ['BEST_KEPT_SECRETS'],
				collectionId: '5857',
				cityCode: 'ROME',
				rank: '',
			},
			{
				displayNamePath: ['DAY_TRIPS', 'FROM_DESTINATION'],
				displayNameValuePath: ['SEARCHBAR_TEXTS', 'ROME'],
				collectionId: '5858',
				cityCode: 'ROME',
				rank: '',
			},
		],
	],
]);

export const CITY_PAGE_PRODUCT_FEED_FETCH_LIMIT = 20;
export const CITY_PAGE_APIS_INITIAL_OFFSET = 0;

export const DEFAULT_REVIEWER_NAME = 'headout guest';

export const DEFAULT_TOP_REVIEWS_COUNT = 5;

export const CoralogixLogSeverity: any = {
	DEBUG: 1,
	VERBOSE: 2,
	INFO: 3,
	WARNING: 4,
	ERROR: 5,
	CRITICAL: 6,
};

export const HOHO_ORDERED_ATTRACTIONS: Record<number, string[]> = {
	3436: [
		'Sagrada Familia',
		'Park Güell',
		'La Rambla',
		'La Pedrera',
		'Casa Batlló',
		'Passeig de Gràcia',
		'Picasso Museum',
		'Arc de Triomf',
		'Parc de la Ciutadella',
		'Montjuïc Hill',
		"Museu Nacional d'Art de Catalunya",
		'Poble Espanyol',
		'Camp Nou FC Barcelona',
		'Fundació Joan Miró',
		'Tibidabo',
	],
	7677: [
		'Sagrada Família',
		'Park Güell',
		'La Rambla',
		'La Pedrera',
		'Casa Batlló',
		'Passeig de Gràcia',
		'Plaça de Catalunya',
		'Arc de Triomf',
		'Montjuïc Hill',
		"Museu Nacional d'Art de Catalunya",
		'Poble Espanyol',
		'Fundació Joan Miró',
		'Castell de Montjuïc',
		'Tibidabo',
		'Palau Reial – Pavellons Güell',
	],
	9774: [
		'Eiffel Tower',
		'Louvre Museum',
		'Notre Dame Cathedral',
		'Champs-Elysées',
		'Arc de Triomphe',
		"Musée d'Orsay",
		'Sainte-Chapelle',
		'Opéra Garnier',
		'Pantheon',
		'Pont des Arts',
		'Jardin du Luxembourg',
		'Jardin des Tuileries',
		'Palais Royal',
		'Galeries Lafayette',
		'Palais de Tokyo',
	],
	26765: [
		'Eiffel Tower',
		'Louvre Museum',
		'Notre Dame',
		'Arc de Triomphe',
		"Musée d'Orsay",
		'Sacré-Cœur Basilica',
		'Champs-Elysées',
		'Montmartre',
		'Opéra Garnier / Palais Garnier',
		'Place de la Concorde',
		'Trocadéro',
		'Pont Alexandre III',
		'Place Vendôme',
		'Palais Royale',
		'Musée Picasso',
	],
	983: [
		'Buckingham Palace',
		'London Eye (Eastbound)',
		'Tower of London',
		'Palace of Westminster',
		'Big Ben',
		"St. Paul's Cathedral",
		'Trafalgar Square',
		'Piccadilly Circus',
		'Madame Tussauds',
		'Covent Garden Market',
		'The British Museum',
		'Regent Street',
		'Hyde Park',
		'Leicester Square',
		'London Bridge',
	],
	19791: [
		'Buckingham Palace',
		'Big Ben',
		'Tower of London',
		'St Paul’s Cathedral',
		'London Bridge',
		'Trafalgar Square',
		'Borough Market',
		'SEA LIFE London Aquarium',
		'Somerset House',
		'Victoria Station',
		'Victoria Palace Theatre',
		'The Gherkin',
		'Marble Arch (Park Lane)',
		"Marble Arch (Speaker's Corner)",
		'The London Dungeon',
	],
	10297: [
		'Colosseum',
		'Vatican City - Sistine Chapel & St. Angelo Bridge',
		'Trevi Fountain',
		'Foro Romano',
		'Palatine Hill',
		'Piazza Venezia',
		'Spanish Steps',
		'Circo Massimo',
		'St. Mary Major',
		'Basilica Santa Maria Maggiore',
		'St. Angelo Bridge',
		'Bocca della Verità',
		'Palazzo del Quirinale',
		'National Roman Museum',
		'Keats-Shelley Memorial House',
	],
	9646: [
		'Colosseum',
		'Vatican',
		'Spanish Steps',
		'Palatine Hill',
		'Piazza Venezia',
		"Castel Sant'Angelo",
		'Circo Massimo',
		'Basilica Santa Maria Maggiore',
		'Bocca della Verità',
		'Palazzo del Quirinale',
		'National Roman Museum',
		'Teatro di Marcello',
		'Santa Maria della Concezione dei Cappuccini',
		'Piazza Barberini',
		'Via Condotti',
	],
};

export const HOME_CURRENCY_COUNTRY_LIST = [
	'US',
	'GB',
	'FR',
	'DE',
	'IT',
	'ES',
	'PT',
];

export const EXTENDED_REVIEWS_ELIGIBLE_COLLECTIONS_IDS = [
	110, 111, 253, 254, 325, 382, 575, 1178, 1293, 1509, 1537, 1816, 1892, 1894,
	2310, 3746, 4318, 4622, 4973,
];

export const EXTENDED_REVIEWS_ELIGIBLE_CATEGORY_IDS_BY_CITY = {
	6682: [18],
	8325: [18],
};

export const EXTENDED_REVIEWS_ELIGIBLE_SUBCATEGORY_IDS_BY_CITY = {
	6: [1049],
	7426: [1011],
	6280: [1011],
};

export const EXTENDED_REVIEWS_ELIGIBLE_CITIES = [
	'DUBAI',
	'PARIS',
	'SINGAPORE',
	'BUDAPEST',
	'LISBON',
	'ISTANBUL',
	'ATHENS',
	'VENICE',
	'BUCHAREST',
	'NAPLES',
	'BANGKOK',
];
export const CITY_TRAVEL_GUIDE_BG_BANNER_URLS: {
	[k: string]: string;
} = {
	DUBAI: 'https://cdn-imgix.headout.com/media/images/8b72941ffa3bbdff893b4cc935425211-City%3DDubai.svg',
	PARIS: 'https://cdn-imgix.headout.com/media/images/e47f8fa27fb9474cc493c8efa7fe95a6-Paris-content-page-banner.svg',
	SINGAPORE:
		'https://cdn-imgix.headout.com/media/images/d9f1d1c7b63c1709fdd959ba91a54fed-City%3DSingapore.svg',
	ROME: 'https://cdn-imgix.headout.com/media/images/71bc27aeda4a13c0da89803f4e2082af-City-Rome.svg',
};

export const CITY_BLOGS_DATA: {
	[k: string]: {
		image: {
			url: string;
			alt: string;
		};
		title: string;
		url: string;
		subText: string;
	}[];
} = {
	DUBAI: [
		{
			image: {
				url: 'https://cdn-imgix.headout.com/media/images/d2d864342d133551e45bd28603f94b3b-skyviews%20banner.jpg',
				alt: 'blog',
			},
			url: 'https://www.headout.com/blog/top-observation-decks-dubai/',
			title: 'Observation decks',
			subText:
				"Dubai is a city of wonders, where modern meets traditional, and old-world glamour meets cutting-edge opulence. It's no surprise that some of the best views in Dubai can be found just about everywhere you turn.",
		},
		{
			image: {
				url: 'https://cdn-imgix.headout.com/tour/29579/TOUR-IMAGE/28442eb1-4d34-4306-bd84-31002339229b-15810-dubai-ski-dubai--snow-daycation-pass-01-3-.jpg',
				alt: 'blog',
			},
			url: 'https://www.headout.com/blog/beat-the-heat-dubai/',
			title: 'Beat the heat',
			subText:
				'Dubai is a mesmerizing desert city, where soaring temperatures during the hot months can be quite a challenge. As the mercury rises, locals and tourists alike seek refuge from the scorching sun in various indoor attractions and cool destinations throughout the city. ',
		},
		{
			image: {
				url: 'https://cdn-imgix.headout.com/media/images/820b1fc14e3c14f074b7a6789f41f3d4-Shopping%20in%20Dubai.jpg',
				alt: 'blog',
			},
			title: 'Shoppers paradise',
			url: 'https://www.headout.com/blog/shopping-in-dubai/',
			subText:
				'Dubai is a city of luxury and extravagance, and nowhere is this more evident than in its retail therapy experiences. From high-end designer boutiques to traditional Souks, Dubai offers a shopping experience like no other.',
		},
		{
			image: {
				url: 'https://cdn-imgix.headout.com/tour/16393/TOUR-IMAGE/1005edd4-6ca3-4c35-8650-ae756feed694-9088-dubai-laguna-waterpark-04.jpg',
				alt: 'blog',
			},
			title: 'Dubai with kids',
			url: 'https://www.headout.com/blog/dubai-with-kids/',
			subText:
				"Welcome to the dazzling city of Dubai, a captivating destination that offers a multitude of adventures for both adults and children alike. If you're planning a family vacation, Dubai is the perfect choice, as it seamlessly combines entertainment, culture, and luxury.",
		},
		{
			image: {
				url: 'https://cdn-imgix.headout.com/media/images/ece58f692d163e54c6df0898c8bc0b79-dubai%20palm%20hotel.jpg',
				alt: 'blog',
			},
			title: 'Travel guide',
			url: 'https://www.headout.com/blog/dubai-travel-guide/',
			subText:
				"Get ready to go on an epic adventure as I spill the beans on one of the most dazzling gems of the Middle East – Dubai! I've called this city home for quite some time, and let me tell you, it's a place that never ceases to amaze me.",
		},
		{
			image: {
				url: 'https://cdn-imgix.headout.com/blog-content/unsplash/image/8c3a73cf8bd2eada721538a30cd9a0f9-zq-lee-DcyL0IoCY0A-unsplash.jpg',
				alt: 'blog',
			},
			title: 'Best time to visit',
			url: 'https://www.headout.com/blog/best-time-to-visit-dubai/',
			subText:
				'Get ready to uncover the key insights for an unforgettable Dubai experience! When you think of Dubai, you might picture golden deserts, towering skyscrapers (yes, the Burj Khalifa!), and delicious shawarma.',
		},
		{
			image: {
				url: 'https://cdn-imgix.headout.com/media/images/9ed435ddd26ddcef33b8eea26774c982-dubai.jpg',
				alt: 'blog',
			},
			title: 'Tips',
			url: 'https://www.headout.com/blog/dubai-travel-tips/',
			subText:
				"Dubai's meteoric rise as a travel hotspot is nothing short of remarkable. Once barely a blip on travelers' radars, the UAE now boasts two world-class destinations, with Dubai leading the charge.",
		},
		{
			image: {
				url: 'https://cdn-imgix.headout.com/blog-content/image/1af4fb7ce9fd23e02b05fcd2deb8e5f0-sid-balachandran-cUpp1gAEtiU-unsplash%20(1).jpg',
				alt: 'blog',
			},
			title: 'Day trips',
			url: 'https://www.headout.com/blog/best-day-trips-from-dubai/',
			subText:
				"If you've already soaked the sun in Dubai's many beaches, taken a dhow cruise on the Dubai Creek and climbed atop the world's tallest building - the Burj Khalifa, it's maybe time to head out of the glitzy city and discover what the other emirates have to offer.",
		},
	],
	PARIS: [
		{
			image: {
				url: 'https://cdn-imgix.headout.com/media/images/37eb5c984759cd3dc6b15b28031a1333-palacewhatis.jpg',
				alt: 'blog',
			},
			title: 'Emily in Paris locations',
			url: 'https://www.headout.com/blog/emily-in-paris-locations/',
			subText:
				"If you've ever dreamed of living your best Parisian life, Emily in Paris starring Lily Collins, has undoubtedly fueled your desire to visit the City of Love, Light, Fashion and Croissants.",
		},
		{
			image: {
				url: 'https://cdn-imgix.headout.com/media/images/66745bb4a4daea95f97bea1d0b12369f-Arc-de-Triomphe-and-Christmas-Illuminations-on-Champs-Elysees%2C-Paris-in-France.jpg',
				alt: 'blog',
			},
			title: 'Christmas in Paris',
			url: 'https://www.headout.com/blog/christmas-in-paris/',
			subText:
				"If you've ever dreamed of living your best Parisian life, Emily in Paris starring Lily Collins, has undoubtedly fueled your desire to visit the City of Love, Light, Fashion and Croissants.",
		},
		{
			image: {
				url: 'https://cdn-imgix.headout.com/blog-banner/image/d08251597af27f3ae6cbc7ef426dd566-the-paris-photographer-V1BANGpdi0E-unsplash.jpg',
				alt: 'blog',
			},
			title: 'Romantic things to do',
			url: 'https://www.headout.com/blog/romantic-things-to-do-in-paris/',
			subText:
				'Every travel brochure and blog waxes eloquent about Paris as the ‘City of Love,’ but no matter how clichéd the city deserves all the adulation.',
		},
		{
			image: {
				url: 'https://cdn-imgix.headout.com/media/images/80463489a6c729734b161dfc0f647719-paris.jpg',
				alt: 'blog',
			},
			title: 'Best time to visit',
			url: 'https://www.headout.com/blog/best-time-to-visit-paris/',
			subText:
				"Thinking about strolling down the charming streets of Paris? Whether you're a first-timer or a seasoned traveler, deciding when to visit the City of Lights is key.",
		},
		{
			image: {
				url: 'https://cdn-imgix.headout.com/blog-banner/image/9f047249e9d81282deff95f389268728-filip-mishevski-eZ2aHgA6Xds-unsplash.jpg',
				alt: 'blog',
			},
			title: 'Budget trip',
			url: 'https://www.headout.com/blog/paris-on-a-budget/',
			subText:
				"So, you've got this burning desire to experience the magic of Paris but without burning a hole in your pocket, right? Well, you've landed in the right place!",
		},
		{
			image: {
				url: 'https://cdn-imgix.headout.com/media/images/f693d03867bffb1f88a17d8ce5cbcdd1-24655-Paris-ParisCityPass-allwhatyouneed-HoponHopoff-60-Museumsandguidedtour-005.jpg',
				alt: 'blog',
			},
			title: 'Tips',
			url: 'https://www.headout.com/blog/top-things-to-know-before-visiting-paris/',
			subText:
				'Paris, often hailed as a dream destination, is a must-visit for its rich artistic heritage and myriad attractions. With over 45 million tourists flocking to Paris in 2023 there’s no reason why you shouldn’t be one of them?',
		},
		{
			image: {
				url: 'https://cdn-imgix.headout.com/tour/7310/TOUR-IMAGE/f53c2c7b-966e-4cf5-bf44-5fe38eb1e6d4-5030-Paris-Notre-02.jpg',
				alt: 'blog',
			},
			title: 'Travel guide',
			url: 'https://www.headout.com/blog/where-to-stay-in-paris/',
			subText:
				"Paris: a city that caters to all, from sightseers to shopaholics to families seeking a good vacation! When planning your Parisian adventure, location is key. You'll want to stay somewhere central, with easy access to major attractions and local culinary delights.",
		},
	],
	SINGAPORE: [
		{
			image: {
				url: 'https://cdn-imgix.headout.com/media/images/6a14cb832efc47d3cadb708ff5d8965c-25431-singapore-singapore-flyer-skip-the-line-tickets-with-premium-beverage-04.jpg',
				alt: 'blog',
			},
			title: 'Travel guide',
			url: 'https://www.headout.com/blog/singapore-travel-guide/',
			subText:
				'A melting pot of global culture, hanging out on an island off the southern coast of Malaysia is the city-state of Singapore, or the Lion City - epitomised in the spirit of the land and immortalised in its name.',
		},
		{
			image: {
				url: 'https://cdn-imgix.headout.com/media/images/d2e9c3590e54f929186716d926bd6406-7371-singapore-ticket-to-marina-bay-sands-skypark-observation-deck-03.jpg',
				alt: 'blog',
			},
			title: 'Budget trip',
			url: 'https://www.headout.com/blog/singapore-budget-travel/',
			subText:
				"Ready to delve into the diverse and vibrant city of Singapore without breaking the bank? You're in the right place! In this guide, we'll show you how to make the most of your visit to Singapore while keeping your budget intact.",
		},
		{
			image: {
				url: 'https://cdn-imgix.headout.com/media/images/d073849ac89ad90381c6038f6fc5cee6-Marina-By-Sands-Skypark.jpg',
				alt: 'blog',
			},
			title: 'Bucket list',
			url: 'https://www.headout.com/blog/singapore-bucket-list/',
			subText:
				'Often referred to as the Lion City, Singapore stands as the urban jewel of Southeast Asia. It is an amazing place for visitors of all ages, offering a wealth of activities, sights, and culinary experiences. This melting pot of cultures is especially renowned for its diverse and affordable culinary scene, featuring some of the best Indian and Chinese cuisine.',
		},
		{
			image: {
				url: 'https://cdn-imgix.headout.com/blog-banner/image/496b861501f81f2703d980b0ea1e2a8e-jisun-han-cjSsSQ7Yedk-unsplash.jpg',
				alt: 'blog',
			},
			title: 'Best time to visit',
			url: 'https://www.headout.com/blog/best-time-to-visit-singapore/',
			subText:
				'Singapore needs no introduction. This ‘Lion City’ has made a splash in almost every corner of the world, with good reason. Located just off the southern tip of Malaysia, this uber cosmopolitan city-state boasts a beautiful blend of Malaysian, Indian, Chinese, Arab and English cultures – all with its own Singaporean twist.',
		},
		{
			image: {
				url: 'https://cdn-imgix.headout.com/mircobrands-content/image/73b86a107513aea307d24faa8de4712f-Travel%20Essentials%20in%20Singapore.jpg',
				alt: 'blog',
			},
			title: 'Tips',
			url: 'https://www.headout.com/blog/singapore-travel-tips/',
			subText:
				'Singapore might seem pricey, but you can totally experience it on a budget. It’s one of the safest countries to visit with its own unique charm. You’ll be amazed by their focus on sustainability, especially at places like Gardens by the Bay. This quirky island city offers tons of exciting activities and unique experiences for every traveler.',
		},
		{
			image: {
				url: 'https://cdn-imgix.headout.com/blog-banner/image/496b861501f81f2703d980b0ea1e2a8e-jisun-han-cjSsSQ7Yedk-unsplash.jpg',
				alt: 'blog',
			},
			title: 'Day trips',
			url: 'https://www.headout.com/blog/best-day-trips-from-singapore/',
			subText:
				"Cable car rides, adventure sports, kayaking among the mangroves, and beautiful ferry rides - you will find all this and more within a few hours' drive from the city. If you're looking for an adventure, take a day trip from Singapore to any of the destinations listed below.",
		},
	],
	ROME: [
		{
			image: {
				url: 'https://cdn-imgix.headout.com/media/images/c85d02b4183f4018f14a87eccd62f1b2-rome.jpg',
				alt: 'blog',
			},
			title: 'Travel guide',
			url: 'https://www.headout.com/blog/rome-travel-guide/',
			subText:
				'The ancient seat of the progenitors of Western Civilisation, Rome is a classic European city that is a mix of historic ruins, stunning works of art & architecture, great food and a vibrant city life making it one of the most beautiful and romantic cities in the world.',
		},
		{
			image: {
				url: 'https://cdn-imgix-open.headout.com/blog/l-a-l-a-s-z-a-S0hS0HfH_B8-unsplash.jpg',
				alt: 'blog',
			},
			title: 'Day trips',
			url: 'https://www.headout.com/blog/day-trips-from-rome/',
			subText:
				"Exploring Rome and its surroundings can be a lifelong journey, what with it being full of ancient sites, historic landmarks, and captivating ruins. If you're considering mixing up your stay in the Eternal City with a few day trips, you're in for a treat.",
		},
		{
			image: {
				url: 'https://www.headout.com/blog/wp-content/uploads/2019/01/Rome.jpg',
				alt: 'blog',
			},
			title: 'Best time to visit',
			url: 'https://www.headout.com/blog/best-time-to-visit-rome/',
			subText:
				'Known as the Eternal City for good reason, Rome offers timeless allure for visitors year-round (pun intended!). Its winters are mild, sparing travelers bone-chilling cold, while summers, though sweltering, provide a quintessentially European charm.',
		},
		{
			image: {
				url: 'https://cdn-imgix.headout.com/media/images/01d9653245b12c8215c30093c544787f-10321-rome-city-sightseeing-rome--24-48-72-hr-hop-on-hop-off-bus-tour---free-audio-guide-02.jpg',
				alt: 'blog',
			},
			title: 'Tips',
			url: 'https://www.headout.com/blog/best-time-to-visit-singapore/',
			subText:
				'Rome is a big city. Unlike other great tourist cities in Europe where attractions are usually concentrated in the city center, or in surrounding neighborhoods, the landmarks of Rome are spread out throughout the city.',
		},
		{
			image: {
				url: 'https://cdn-imgix.headout.com/media/images/000bd87572e5d639ae4ae574023036e8-3361-rome-guided-tour-of-saint-peter-s-basilica-cupola-01.jpg',
				alt: 'blog',
			},
			title: 'Free things to do',
			url: 'https://www.headout.com/blog/free-things-to-do-in-rome/',
			subText:
				'Of the elite tourist destinations in Europe, Rome is one you don\'t want to miss. With its architectural brilliance and cultural heritage, however, it is not one for "budget travel" (or so you\'d think!) Evidently, there are many fascinating ways to explore the City of Seven Hills on a shoestring budget',
		},
		{
			image: {
				url: 'https://cdn-imgix.headout.com/media/images/2599f491f95631b34c47e0f6ec0fffba-Rome%20on%20a%20Budget.jpg',
				alt: 'blog',
			},
			title: 'Budget trip',
			url: 'https://www.headout.com/blog/rome-on-a-budget/',
			subText:
				'Rome is without doubt one of the most popular travel destinations in the world. Home to some of the globe’s most historic and emblematic monuments, it comes as no surprise that over 9 million people flock to the Italian capital, year after year, to get a taste of this age-old city steeped in culture and history.',
		},
	],
};

export const CITY_TRAVEL_GUIDE_VIDEO: {
	[k: string]: {
		videoUrl: string;
		thumbnailUrl: string;
		durationLabel: string;
	};
} = {
	DUBAI: {
		videoUrl:
			'https://cdn-imgix.headout.com/media/videos/98e6e199b65980eb3ad813e540bf8ea4-Dubai-Travel%20Guide-720p.mp4',
		thumbnailUrl:
			'https://cdn-imgix.headout.com/media/images/81c1d5a01903c5bec6375420668c6e06-Dubai-Video-Thumbnail.jpg',
		durationLabel: '10:31',
	},
	PARIS: {
		videoUrl:
			'https://cdn-imgix.headout.com/media/videos/20286e4f193c0f6a6aa610837b0e2ba2-Paris%20City%20Guide(Final%20File)%20(1).mp4',
		thumbnailUrl:
			'https://cdn-imgix.headout.com/media/images/beb151c611b1f8dc92ff5213ae314671-Paris-Video-Thumbnail.jpg',
		durationLabel: '9:43',
	},
	SINGAPORE: {
		videoUrl:
			'https://cdn-imgix.headout.com/media/videos/98a6b364e45e0cb066219d61358cf0a0-Singapore%20Travel%20Guide%20for%202024%20%20%20Things%20to%20do%20in%20SINGAPORE.mp4',
		thumbnailUrl:
			'https://cdn-imgix.headout.com/media/images/7d307330304c05d1ba7efca3b9ad00e3-singapore-video-thumbnail.jpg',
		durationLabel: '15:11',
	},
	ROME: {
		videoUrl:
			'https://cdn-imgix.headout.com/media/videos/7ba67cc46371fedd6da96d20275f3ec3-Rome%20City%20Guide%20720p%20(Final%20File).mov',
		thumbnailUrl:
			'https://cdn-imgix.headout.com/media/images/8355935b08f79b08b6d8e23d2e7c238c-rome-travel-guide.jpg',
		durationLabel: '11:21',
	},
};

export const FALLBACK_GUEST_COUNT = 32;

export const DEFAULT_LANG = 'en';

// Product Page Overlay Sections
export const REVIEW_SECTION_HASH = 'showReviews';
export const LOCATION_MAP_SECTION_HASH = 'showLocationMap';

export const SCARCITY_BOOSTER_TYPE: Record<
	string,
	'xTicketsLeft' | 'likelyToSellOut'
> = {
	X_TICKETS_LEFT: 'xTicketsLeft',
	LIKELY_TO_SELL_OUT: 'likelyToSellOut',
};

export const SENSITIVE_COLLECTION_IDS = [4426, 2659, 2660, 5320];

export const CURATED_HEADER_COLLECTION_IDS = [
	189, 254, 1878, 158, 3111, 229, 279, 243, 220, 1223, 325, 1854, 4012, 534,
	1892, 1876, 533, 535, 1516, 252, 1894, 1487, 3732, 3640, 1456, 2862, 2660,
	1173, 269, 1651,
];

export const RESERVE_NOW_PAY_LATER_ALLOWED_TGIDS = [
	549, 1955, 3097, 3291, 3304, 3325, 3366, 3487, 3665, 4444, 5348, 7449, 7456,
	7604, 8276, 8581, 8805, 8929, 8933, 9029, 9044, 9077, 9181, 9240, 9245,
	9505, 9638, 9731, 9753, 9787, 9788, 9789, 9810, 9819, 9922, 9925, 9985,
	10072, 10085, 10086, 10124, 10175, 10207, 10209, 10347, 10349, 10402, 10404,
	10440, 10441, 10442, 10495, 10514, 10516, 10546, 10583, 10584, 10590, 10616,
	10617, 10618, 10648, 10668, 10676, 10677, 10691, 10954, 10955, 11078, 11080,
	11084, 11088, 11270, 11474, 11526, 11529, 11569, 11574, 11591, 11626, 11635,
	11637, 11640, 11644, 11671, 11694, 11696, 11701, 11702, 11730, 11774, 11795,
	11902, 11903, 11906, 11907, 11908, 11909, 11913, 11915, 11925, 11945, 11954,
	11960, 11976, 11984, 12048, 12049, 12090, 12123, 12140, 12179, 12180, 12184,
	12189, 12218, 12238, 12243, 12250, 12263, 12288, 12296, 12311, 12388, 12406,
	12410, 12441, 12464, 12516, 12571, 12762, 13066, 13070, 13124, 13127, 13169,
	13173, 13243, 13286, 13322, 13368, 13388, 13390, 13420, 13456, 13465, 13472,
	13473, 13477, 13497, 13498, 13574, 13579, 13625, 13727, 13742, 13775, 13776,
	13777, 13798, 13799, 13826, 13827, 13828, 13830, 13832, 13869, 13870, 13871,
	13880, 13976, 13991, 13999, 14000, 14001, 14008, 14052, 14063, 14073, 14081,
	14092, 14093, 14097, 14139, 14148, 14210, 14217, 14252, 14261, 14262, 14273,
	14296, 14304, 14329, 14333, 14364, 14377, 14378, 14379, 14389, 14390, 14400,
	14401, 14413, 14415, 14439, 14440, 14452, 14493, 14498, 14503, 14552, 14554,
	14594, 14599, 14606, 14613, 14614, 14623, 14658, 14664, 14668, 14693, 14718,
	14753, 14757, 14803, 14816, 14841, 14847, 14848, 14849, 14852, 14856, 14857,
	14870, 14873, 14874, 14883, 14884, 14886, 14890, 14891, 14892, 14894, 14901,
	14920, 14928, 14991, 15005, 15006, 15022, 15032, 15038, 15040, 15043, 15044,
	15045, 15046, 15075, 15090, 15095, 15099, 15111, 15128, 15140, 15142, 15164,
	15167, 15171, 15184, 15188, 15191, 15281, 15284, 15311, 15312, 15328, 15364,
	15371, 15388, 15393, 15401, 15412, 15429, 15434, 15442, 15450, 15458, 15460,
	15461, 15462, 15479, 15480, 15508, 15510, 15512, 15514, 15515, 15521, 15528,
	15541, 15563, 15573, 15575, 15577, 15578, 15583, 15585, 15592, 15599, 15615,
	15636, 15637, 15638, 15667, 15668, 15713, 15726, 15736, 15764, 15767, 15788,
	15794, 15822, 15838, 15839, 15840, 15851, 15857, 15858, 15859, 15868, 15877,
	15885, 15895, 15919, 15927, 15947, 15952, 15959, 15971, 15984, 15996, 15999,
	16026, 16087, 16169, 16191, 16276, 16282, 16322, 16341, 16372, 16381, 16386,
	16395, 16398, 16429, 16438, 16468, 16500, 16526, 16538, 16546, 16565, 16597,
	16598, 16654, 16657, 16660, 16665, 16743, 16760, 16767, 16776, 16777, 16791,
	16792, 16824, 16869, 16899, 16904, 16916, 16948, 16964, 16970, 16973, 16984,
	16987, 16989, 17014, 17025, 17051, 17069, 17093, 17096, 17136, 17137, 17148,
	17187, 17188, 17192, 17201, 17218, 17219, 17280, 17334, 17388, 17424, 17425,
	17541, 17557, 17567, 17638, 17665, 17700, 17702, 17709, 17731, 17738, 17753,
	17818, 17819, 17838, 17844, 17845, 17858, 17876, 17887, 17888, 17895, 17919,
	17920, 17931, 18001, 18032, 18037, 18048, 18058, 18059, 18072, 18078, 18086,
	18088, 18089, 18100, 18101, 18103, 18112, 18125, 18139, 18141, 18147, 18164,
	18181, 18190, 18201, 18208, 18209, 18213, 18223, 18225, 18227, 18228, 18265,
	18271, 18302, 18304, 18310, 18320, 18321, 18339, 18340, 18351, 18366, 18369,
	18376, 18378, 18381, 18382, 18401, 18406, 18426, 18435, 18442, 18491, 18499,
	18501, 18502, 18504, 18508, 18518, 18555, 18569, 18586, 18604, 18639, 18642,
	18662, 18663, 18665, 18680, 18681, 18688, 18695, 18704, 18712, 18715, 18718,
	18733, 18747, 18774, 18824, 18826, 18832, 18848, 18856, 18897, 18901, 18917,
	18925, 18928, 18961, 18984, 18985, 18986, 18989, 18993, 19015, 19026, 19075,
	19076, 19100, 19117, 19123, 19130, 19135, 19139, 19191, 19197, 19217, 19245,
	19267, 19274, 19283, 19370, 19383, 19384, 19406, 19407, 19419, 19447, 19471,
	19514, 19531, 19533, 19534, 19544, 19556, 19557, 19562, 19595, 19597, 19609,
	19631, 19642, 19665, 19669, 19673, 19681, 19687, 19688, 19694, 19696, 19700,
	19763, 19804, 19836, 19845, 19866, 19890, 19917, 19960, 19998, 20028, 20090,
	20091, 20106, 20108, 20117, 20121, 20145, 20172, 20245, 20316, 20317, 20320,
	20323, 20324, 20327, 20328, 20379, 20408, 20416, 20432, 20490, 20539, 20598,
	20599, 20654, 20670, 20738, 20752, 20806, 20826, 20838, 20840, 20841, 20842,
	20867, 20884, 20899, 20911, 20913, 20917, 20936, 20946, 20977, 20987, 20990,
	21014, 21026, 21038, 21047, 21056, 21080, 21136, 21210, 21257, 21275, 21293,
	21308, 21322, 21323, 21357, 21361, 21362, 21363, 21364, 21379, 21381, 21439,
	21462, 21474, 21510, 21514, 21529, 21547, 21585, 21588, 21590, 21599, 21601,
	21664, 21677, 21688, 21696, 21698, 21707, 21708, 21710, 21739, 21749, 21776,
	21777, 21788, 21805, 21817, 21831, 21841, 21847, 21849, 21850, 21852, 21882,
	21887, 21893, 21904, 21975, 21985, 21988, 22009, 22021, 22033, 22035, 22053,
	22064, 22089, 22098, 22101, 22111, 22157, 22159, 22226, 22229, 22272, 22279,
	22281, 22285, 22286, 22294, 22303, 22472, 22487, 22488, 22530, 22542, 22543,
	22550, 22558, 22560, 22568, 22569, 22576, 22598, 22613, 22623, 22634, 22643,
	22648, 22653, 22668, 22670, 22672, 22684, 22694, 22695, 22712, 22715, 22733,
	22734, 22735, 22748, 22861, 22899, 22950, 23013, 23015, 23016, 23017, 23018,
	23020, 23023, 23036, 23048, 23055, 23057, 23058, 23160, 23207, 23208, 23209,
	23214, 23234, 23235, 23263, 23280, 23337, 23345, 23364, 23437, 23451, 23469,
	23472, 23481, 23496, 23501, 23503, 23519, 23522, 23523, 23531, 23540, 23549,
	23554, 23556, 23591, 23595, 23619, 23622, 23627, 23634, 23636, 23637, 23638,
	23639, 23641, 23642, 23659, 23663, 23671, 23676, 23699, 23703, 23715, 23717,
	23718, 23719, 23742, 23744, 23756, 23757, 23758, 23764, 23773, 23774, 23776,
	23779, 23781, 23794, 23798, 23804, 23810, 23813, 23814, 23818, 23824, 23825,
	23829, 23830, 23846, 23857, 23858, 23862, 23869, 23905, 23912, 23934, 23970,
	23972, 23986, 23987, 23989, 23990, 24005, 24020, 24034, 24039, 24078, 24086,
	24101, 24126, 24130, 24134, 24143, 24145, 24149, 24154, 24172, 24194, 24198,
	24201, 24202, 24219, 24221, 24222, 24223, 24224, 24226, 24236, 24243, 24248,
	24280, 24287, 24288, 24289, 24294, 24299, 24300, 24301, 24328, 24329, 24330,
	24331, 24332, 24345, 24350, 24352, 24353, 24365, 24402, 24403, 24406, 24427,
	24429, 24430, 24431, 24435, 24436, 24445, 24446, 24452, 24455, 24456, 24457,
	24463, 24544, 24552, 24558, 24559, 24560, 24565, 24566, 24572, 24580, 24583,
	24623, 24636, 24639, 24642, 24644, 24663, 24664, 24668, 24697, 24742, 24744,
	24764, 24772, 24773, 24777, 24781, 24813, 24856, 24861, 24883, 24886, 24888,
	24889, 24912, 24946, 24953, 24976, 24989, 24993, 25095, 25117, 25123, 25127,
	25130, 25138, 25171, 25172, 25173, 25174, 25176, 25177, 25197, 25198, 25236,
	25242, 25264, 25269, 25327, 25354, 25385, 25386, 25393, 25404, 25414, 25415,
	25452, 25453, 25455, 25459, 25467, 25473, 25475, 25497, 25499, 25500, 25508,
	25510, 25518, 25524, 25527, 25541, 25559, 25561, 25576, 25598, 25614, 25616,
	25629, 25654, 25681, 25682, 25683, 25684, 25717, 25718, 25727, 25755, 25764,
	25778, 25792, 25796, 25808, 25809, 25826, 25846, 25868, 25900, 25911, 25938,
	25965, 25982, 25995, 26002, 26003, 26030, 26033, 26037, 26038, 26056, 26128,
	26283, 26294, 26296, 26297, 26299, 26300, 26302, 26304, 26310, 26313, 26315,
	26316, 26320, 26356, 26374, 26382, 26383, 26388, 26397, 26406, 26409, 26410,
	26412, 26426, 26486, 26502, 26543, 26549, 26566, 26607, 26615, 26637, 26646,
	26649, 26650, 26693, 26703, 26704, 26722, 26758, 26791, 26811, 26812, 26826,
	26830, 26833, 26849, 26865, 26878, 26932, 26962, 26963, 26967, 26971, 26988,
	26989, 26993, 26998, 27017, 27035, 27058, 27069, 27083, 27092, 27144, 27160,
	27167, 27177, 27235, 27249, 27276, 27281, 27336, 27357, 27395, 27396, 27399,
	27400, 27403, 27424, 27425, 27437, 27468, 27490, 27526, 27601, 27621, 27624,
	27651, 27657, 27729, 27733, 27739, 27742, 27767, 27773, 27774, 27795, 27798,
	27820, 27844, 27851, 27858, 27872, 27892, 27962, 27964, 27970, 27973, 27994,
	27996, 28007, 28011, 28014, 28032, 28101, 28125, 28127, 28136, 28140, 28165,
	28167, 28185, 28212, 28235, 28237, 28282, 28285, 28289, 28333, 28343, 28356,
	28362, 28363, 28364, 28382, 28409, 28466, 28487, 28526, 28537, 28541, 28553,
	28558, 28575, 28593, 28599, 28639, 28640, 28673, 28675, 28677, 28678, 28682,
	28702, 28719, 28723, 28733, 28734, 28741, 28748, 28767, 28770, 28772, 28774,
	28778, 28779, 28793, 28826, 28850, 28865, 28904, 28915, 28934, 28939, 29009,
	29010, 29013, 29014, 29015, 29054, 29076, 29082, 29083, 29084, 29085, 29101,
	29149, 29157, 29169, 29175, 29182, 29184, 29190, 29207, 29222, 29244, 29256,
	29260, 29284, 29288, 29290, 29297, 29331, 29337, 29349, 29351, 29354, 29357,
	29359, 29368, 29369, 29370, 29376, 29391, 29406, 29407, 29408, 29409, 29410,
	29418, 29428, 29431, 29433, 29440, 29441, 29442, 29447, 29471, 29476, 29483,
	29534, 29556, 29560, 29561, 29592, 29595, 29648, 29653, 29654, 29659, 29695,
	29712, 29723, 29728, 29730, 29736, 29737, 29780, 29785, 29811, 29856, 29859,
	29940, 29944, 29954, 29972, 29982, 30001, 30004, 30005, 30007, 30032, 30048,
	30056, 30062, 30063, 30064, 30065, 30101, 30103, 30124, 30125, 30130, 30141,
	30142, 30151, 30153, 30159, 30172, 30175, 30202, 30210, 30219, 30236, 30253,
	30266, 30280, 30285, 30294, 30299, 30309, 30312, 30328, 30335, 30336, 30337,
	30338, 30339, 30340, 30341, 30355, 30356, 30357, 30385, 30432, 30435, 30436,
	30453, 30458, 30478, 30489, 30498, 30499, 30548, 30561, 30584, 30652, 30655,
	30664, 30665, 30710, 30711, 30713, 30716, 30717, 30718, 30719, 30720, 30745,
	30755, 30756, 30761, 30771, 30773, 30779, 30780, 30799, 30800, 30814, 30836,
	30841, 30842, 30845, 30847, 30850, 30851, 30852, 30884, 30894, 30909, 30918,
	30919, 30955, 30956, 30957, 30999, 31000, 31001, 31012, 31017, 31018, 31019,
	31020, 31030, 31034, 31035, 31053, 31077, 31080, 31083, 31090, 31091, 31103,
	31104, 31133, 31146, 31160, 31180, 31210, 31264, 31290, 31300, 31301, 31311,
	31313, 31314, 31333, 31344, 31355, 31365, 31370, 31372, 31373, 31374, 31375,
	31376, 31377, 31411, 31414, 31416, 31418, 31421, 31445, 31446, 31457, 31480,
	31483, 31514, 31528, 31548, 31550, 31552, 31554, 31558, 31559, 31572, 31577,
	31587, 31595, 31596, 31604, 31606, 31615, 31650, 31667, 31674, 31703, 31708,
	31773, 31800, 31810, 31811, 31813, 31857, 31898, 31916, 31922, 31928, 31957,
	31985, 31997, 32028, 32054, 32061, 32095, 32098, 32099, 32100, 32117, 32133,
	32140, 32142, 32175, 32186, 32189, 32192, 32193, 32205, 32235, 32236, 32244,
	32245, 32272, 32273, 32274, 32326, 32337, 32347, 32402, 32435, 11654, 12404,
	13012, 13389, 14642, 14661, 14663, 14719, 14724, 14805, 14918, 15912, 16002,
	17369, 17370, 17372, 17373, 17397, 17438, 17471, 18011, 18691, 18831, 18904,
	18910, 18911, 19296, 19513, 20584, 20811, 20837, 22316, 22531, 22671, 22929,
	23155, 23195, 23453, 25208, 25551, 25600, 25603, 25610, 25888, 25975, 26050,
	26057, 26089, 26558, 26778, 27208, 27307, 27369, 27859, 28664, 28722, 28787,
	28983, 29057, 29058, 29077, 29080, 29099, 29591, 29700, 29702, 30034, 30045,
	30084, 30085, 30105, 30133, 30163, 30198, 30479, 30487, 30715, 30763, 30828,
	30834, 31304, 31371, 31442, 31709, 32001, 32002, 32138, 32252, 32294, 32312,
	32387, 4312, 4588, 4833, 8962, 9672, 9917, 3336, 5187, 5246, 6645, 10427,
	23567, 10591, 10118, 15385, 8517, 7370, 9069, 10629, 10472, 19227, 10768,
	10592, 18068, 14831, 17736, 9037, 10512, 16401, 9947, 13205, 29719, 13898,
	6111, 15810, 14532, 8571, 12421, 28923, 11467, 18246, 6867, 2384, 20092,
	25553, 17823, 17822, 25089, 2449, 11182, 22203, 22865, 19004, 12188, 12190,
	22796, 17868, 30683, 20656, 16981, 16988, 19079, 4234, 31480, 32158, 24919,
	7367, 3646, 32494, 9928, 25426, 22624, 11982, 6732, 9682, 8004, 11087,
	13460, 12071, 17255, 12339, 11799, 10285, 12563, 11024, 24949, 3909, 23442,
	13262, 13426, 13488, 2874, 14485, 13596, 13613, 13762, 26609, 28108, 9285,
	14517, 7369, 7379, 14551, 9899, 21291, 11961, 18156, 11988, 10317, 32614,
	14130, 17667, 9626, 19957, 19857, 20710, 18262, 18970, 18492, 19205, 19864,
	20342, 23200, 31367, 22666, 22755, 18921, 15457, 20909, 11233, 14142, 8900,
	7632, 7605, 11926, 8901, 7600, 26957, 11004, 3176, 3878, 10771, 3586, 31705,
	32108, 31457, 32117, 1880, 10770, 3401, 12176, 12235, 12172, 29558, 12110,
	13540, 13542, 14539, 14607, 14603, 14602, 13895, 10284, 14608, 2273, 1868,
	2440, 12435, 11232, 13515, 21569, 11228, 29706, 10476, 7360, 7616, 7366,
	7353, 2312, 18632, 29840, 7358, 13843, 13942, 14058, 13320, 7563, 20947,
	7357, 3414, 27095, 12173, 8815, 11451, 1875, 2405, 1870, 16813, 20704,
	26924, 7444, 21703, 2998, 11353, 23998, 11352, 22756, 23216, 23874, 11962,
	17617, 7805, 15817, 11290, 15813, 15815, 8905, 32457, 8869, 8870, 16959,
	10647, 3352, 15316, 9651, 23876, 2819, 1866, 1864, 2700, 2565, 3022, 5197,
	10593, 10594, 25215, 11021, 8872, 11227, 11225, 7641, 15518, 27322, 11899,
	11934, 11978, 11979, 10286, 7744, 13461, 28239, 32557, 12426, 10295, 10283,
	6269, 25914, 27856, 7148, 28225, 20910, 23812, 10403, 2920, 24911, 13161,
	13091, 9183, 6114, 24957, 15369, 13486, 7655, 7654, 16778, 2844, 13944,
	32233, 32232, 14260, 14853, 18140, 23053, 7210, 14111, 14540, 14601, 10699,
	2868, 3334, 15072, 3041, 3002, 10217, 13466, 8530, 7886, 9634, 14064, 15365,
	15467, 15155, 14494, 17029, 18158, 18838, 17656, 11234, 12939, 20027, 19865,
	19863, 19862, 17836, 11727, 8761, 23726, 12317, 19959, 12078, 22238, 23004,
	17117, 23076, 11230, 17893, 18875, 19213, 12446, 25069, 2872, 11957, 18437,
	11124, 7504, 10193, 11726, 17839, 19547, 8743, 21517, 3424, 31155, 27972,
	9336, 14533, 8543, 32613, 13487, 32160, 3235, 32154, 16373, 9042, 11291,
	8912, 8908, 8952, 8950, 10988, 9110, 26700, 12286, 26827, 9360, 10414,
	28489, 10048, 17654, 10145, 10140, 10643, 10642, 10109, 8585, 27148, 7859,
	27757, 13760, 23396, 12027, 10652, 10655, 10651, 23976, 24582, 31711, 17015,
	10550, 28548, 10665, 10895, 27837, 23269, 10951, 3398, 25119, 10709, 11573,
	31196, 24665, 24551, 11855, 12024, 12287, 3241, 7968, 12074, 15136, 12076,
	7681, 16900, 14157, 15757, 10430, 9704, 10141, 11413, 23811, 9578, 22971,
	20935, 32510, 9989, 9990, 23604, 23615, 23621, 9005, 32427, 10410, 19390,
	9082, 3055, 10307, 8106, 13265, 32052, 14412, 15402, 10436, 14185, 8201,
	15406, 14281, 16884, 13585, 9815, 6173, 2893, 6172, 10214, 31236, 31708,
	14201, 26056, 14660, 19240, 6845, 6705, 17925, 9497, 16400, 3341, 25021,
	3318, 3096, 19769, 11773, 29647, 29650, 9103, 12264, 18036, 21562, 26084,
	18095, 19375, 14150, 14145, 18866, 19637, 21070, 14577, 14792, 22492, 25723,
	8545, 16365, 11173, 27566, 7975, 12260, 12265, 27702, 16218, 7601, 7713,
	7599, 7608, 16582, 7627, 9079, 21044, 11703, 26981, 26893, 3218, 21064,
	27057, 9070, 24255, 9006, 4082, 29284, 3361, 10479, 12262, 12028, 20721,
	11327, 14828, 21390, 8386, 9003, 20119, 18438, 1909, 2464, 21594, 7598,
	17197, 28659, 21230, 31897, 12821, 18047, 28044, 31193, 32584, 17095, 19850,
	21554, 19083, 19082, 19081, 12252, 32593, 11278, 9780, 18777, 21963, 22079,
	25681, 10447, 9390, 11020, 9151, 11302, 24426, 17072, 1876, 7389, 8874,
	18905, 20728, 20439, 17881, 7381, 24786, 11300, 17762, 24313, 27839, 929,
	2325, 2537, 5847, 3098, 7663, 3127, 1922, 10055, 9707, 26799, 5848, 1916,
	29118, 24761, 23618, 9706, 4907, 2907, 13754, 13819, 13474, 25145, 3324,
	13427, 21440, 7758, 16752, 32273, 32272, 2407, 23361, 26899, 26901, 30008,
	13959, 32140, 9387, 9039, 1936, 18194, 5615, 28758, 10477, 10631, 19260,
	12244, 23080, 13016, 24921, 24790, 25199, 1887, 7453, 4953, 20722, 9105,
	14257, 18087, 11661, 30451, 16786, 7371, 10095, 18797, 10473, 11873, 12239,
	20998, 23749, 32603, 22012, 21274, 25219, 14541, 21665, 20001, 19451, 20000,
	26059, 24952, 24999, 21328, 26151, 32490, 32493, 32492, 27401, 10510, 13386,
	14080, 1874, 2539, 29318, 19788, 12919, 7443, 7561, 10597, 32487, 32489,
	32486, 16722, 846, 593,
];

export const BROADWAY_SECTION_STATES = {
	DATE: 'date',
	TIME: 'time',
	PAX: 'pax',
	DEFAULT: 'default',
};

export const sectionList = [
	'highlights',
	'ticketValidity',
	'cancellationPolicy',
	'operatingHours',
	'faq',
	'ticketDeliveryInfo',
	'startLocation',
	'additionalInfo',
	'needToKnow',
] as const;

export const NEARBY_CITIES_DEFAULT_LIMIT = 11;

export const RAMADAN_RIVE_DWEB =
	'https://cdn-imgix-open.headout.com/rive/holiday-theming/ramadan/ramadan-gradient-ho-dweb.riv';

export const RAMADAN_RIVE_MWEB =
	'https://cdn-imgix-open.headout.com/rive/holiday-theming/ramadan/ramadan-lights-gradient-mweb.riv';

export const MARKET_WISE_COUNTRIES = {
	MENA: ['United Arab Emirates', 'Turkey', 'Egypt', 'Morocco'],
};

export const RAMADAN_CONFIG: [string[], string, string] = [
	MARKET_WISE_COUNTRIES.MENA,
	'2025-03-01',
	'2025-04-02',
];
