/**
 * Generic constants used throughout
 */
import { strings } from './strings';
import { CardSvg, IDealSvg, PayPalSvg } from 'Assets/svg/payment';
import { ApplePaySvg } from 'Assets/svg/checkout';

// @NOTE: IMPORTANT. If you are changing the versions.
// All of our users current store data is cleared. We need to do this ONLY when
// previous store schema is not supported anymore. not for additions.
// Make sure you are clear on that before bumping up the number
export const STORE_JS_VERSION = '0.2.3';

export const DATA_SOURCE_TYPE = {
	API: 'API',
	STORE: 'STORE',
};

export const TOUR_TYPE = {
	TOUR: 'TOUR',
	ACTIVITY: 'ACTIVITY',
	TRANSFER: 'TRANSFER',
	EVENT: 'EVENT',
	ATTRACTION: 'ATTRACTION',
	ONE_TIME: 'ONE_TIME',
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
		HEIGHT: 400,
		WIDTH: 960,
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
	SEATMAP: 'seatmap',
	SVG: 'svg',
	NORMAL: '',
};

export const PRODUCT_BOOKING_STAGE = {
	CONTENT: 'content',
	SELECT: 'select',
	TOURS: 'tours',
	CHECKOUT: 'checkout',
	PAYMENT: 'payment',
	MICROAUTH: 'payment-verification',
	CONFIRMATION: 'confirmation',
};

export const BOOKING_FLOW_STAGE = {
	SELECT: 'select',
	CHECKOUT: 'checkout',
	/* SVG FLOW */
	SVG_SELECT: 'svg-select',
	SVG_VARIANT: 'svg-variant',
	/* SEATMAP FLOW */
	SEATMAP_SELECT: 'seatmap-select',
	SEATMAP_VARIANT: 'seatmap-variant',
	SEATMAP_CHECKOUT: 'seatmap-checkout',
	/* POST-CHECKOUT */
	MICROAUTH: 'payment-verification',
	CONFIRMATION: 'confirmation',
};

export const POST_CHECKOUT_STAGES = [
	BOOKING_FLOW_STAGE.MICROAUTH,
	BOOKING_FLOW_STAGE.CONFIRMATION,
];

export const BOOKING_FLOW_TOP_LEVEL_ROUTES = ['book', ...POST_CHECKOUT_STAGES];

export const BOOKING_FLOW_SUBSTAGE = {
	TIME: 'time',
	PAX: 'pax',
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

export const PAGE_TYPE = {
	HOME: 'Home Page',
	CITY: 'City Page',
	SEARCH_LIST: 'SEARCH_LIST',
	TOUR_LIST: 'TOUR_LIST',
	COLLECTION: 'Collection Page',
	CATEGORY: 'Category Page',
	SUB_CATEGORY: 'Sub Category Page',
	CATEGORY_TAB: 'Category Tab Page',
	EXPERIENCE: 'Experience Page',
	SEARCH: 'Search Page',
	REVIEW: 'Review Page',
	CITIES: 'Cities page',
	PRODUCT_CARD: 'Product Card Page',
	PRODUCT_CARD_LIST: 'Product Card List Page',
	ORDER_STATUS: 'Order Status Page',
	ABOUT_US: 'About Us Page',
	ACCOUNT: 'Account Page',
	WISHLIST: 'Wishlist Page',
	PRIVACY_POLICY: 'Privacy Policy Page',
	TERMS_OF_USE: 'Terms Of Use Page',
	APP_SHOWCASE: 'App Showcase Page',
	EMBED_CREATE: 'Embed Create Page',
	HELP: 'Help Page',
	BOOKING: 'Booking Page',
	SELECT: 'Select Page',
	TOURS: 'Tours Page',
	CHECKOUT: 'Checkout Page',
	ORDER_CONFIRMATION: 'Order Confirmation Page',
	REFERRAL: 'Referral Page',
	SCHOLARSHIP: 'Scholarship Page',
	ERROR: 'Error Page',
	NOT_FOUND: 'Page Not Found',
	ATTRACTIONS: 'Attractions Page',
};

export const COLLECTION_TYPE = {
	POI: 'POI',
};

export const CATEGORY_TYPE = {
	CATEGORY: 'Category',
	SUB_CATEGORY: 'Sub-Category',
};

export const PROFILE_TYPE = {
	PER_PERSON: 'PER_PERSON',
	PER_GROUP: 'PER_GROUP',
};

export const NODE_ENV = {
	DEV: 'development',
	TEST: 'test',
	PROD: 'production',
};

export const CDN_IMGIX_BASE_SERVER = 'cdn-imgix.headout.com';

export const CDN_IMGIX_OPEN_BASE_SERVER = 'cdn-imgix-open.headout.com';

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

export const TIME = {
	SECONDS_IN_YEARS: 365 * 24 * 60 * 60,
	SECONDS_IN_DAY: 24 * 60 * 60,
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

export const NEWRELIC_RUM_CONFIG = {
	PRODUCTION: {
		ACCOUNT_ID: '1433779',
		TRUST_KEY: '1433779',
		AGENT_ID: '1073593476',
		LICENSE_KEY: '0d442e939c',
		APPLICATION_ID: '1073593476',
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

export const BANNER_NON_CITY_KEY = 'NON_CITY_SPECIFIC';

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
	CRITICAL_CSS: 'critical-css-set',
	TIME_URGENCY_SHOWN: 'time-urgency-shown',
};

export const CUSTOM_HEADER = {
	ORIGIN: 'h-origin',
	AFFILIATE_CODE: 'affiliate-code',
};

export const HEADER = {
	SANDBOX_ID: 'X-H-SID',
	BACKEND_EXPERIMENT: 'SERVER-EXP',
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

export const BANNERS_PLATFORM = {
	MOBILE: 'web',
	DESKTOP: 'desktop',
	ANDROID: 'android_app',
	IOS: 'ios_app',
};

export const ALERT_TYPE = {
	FOOTER_EMAIL_ALERT: 'FOOTER_EMAIL_ALERT',
	INVENTORY_NOT_AVAILABLE_ALERT: 'INVENTORY_NOT_AVAILABLE_ALERT',
	PRICE_DROP_ALERT: 'PRICE_DROP_ALERT',
};

export const TIME_RANGES = [
	{
		id: 'MORNING',
		name: 'Morning',
		from: '07:00:00',
		to: '12:00:00',
	},
	{
		id: 'NOON',
		name: 'Afternoon',
		from: '12:00:00',
		to: '16:00:00',
	},
	{
		id: 'EVENING',
		name: 'Evening',
		from: '16:00:00',
		to: '19:00:00',
	},
	{
		id: 'NIGHT',
		name: 'Night',
		from: '19:00:00',
		to: null,
	},
];

export const SORT_TYPE = {
	PRICE: 'PRICE',
	POPULARITY: 'POPULARITY',
	TRENDING: 'TRENDING',
	CHRONOLOGICAL: 'CHRONOLOGICAL',
	RECOMMENDED: 'RECOMMENDED',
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
	CHECKOUT: 'CHECKOUT',
};

export const PAYMENT_METHOD = {
	CARD: 'CARD',
	APPLE_PAY: 'APPLEPAY_CHECKOUT',
	PAYPAL: 'PAYPAL_CHECKOUT',
	IDEAL: 'IDEAL_CHECKOUT',
};

export const PAYMENT_METHOD_ICONS = {
	[PAYMENT_METHOD.CARD]: CardSvg,
	[PAYMENT_METHOD.APPLE_PAY]: ApplePaySvg,
	[PAYMENT_METHOD.PAYPAL]: PayPalSvg,
	[PAYMENT_METHOD.IDEAL]: IDealSvg,
};

export const CURRENCY_CODES = [
	'AUD',
	'GBP',
	'CAD',
	'CNY',
	'EGP',
	'EUR',
	'HKD',
	'ISK',
	'INR',
	'IDR',
	'JPY',
	'MOP',
	'MYR',
	'MXN',
	'NZD',
	'SGD',
	'ZAR',
	'KRW',
	'CHF',
	'TWD',
	'THB',
	'AED',
	'USD',
];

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
];

export const ACTIVE_LANGUAGE_CODES = [
	...SEO_INDEXABLE_LANGUAGE_CODES,
	...SEO_NON_INDEXABLE_LANGUAGE_CODES,
];

export const DISNEY_SHOWS_PRODUCT_IDS = [2832, 3023];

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

export const MICROAUTH_STATUS = {
	PENDING: 'PENDING',
	VERIFIED: 'VERIFIED',
	FAILED: 'FAILED',
	INVALID: 'INVALID',
};

export const MWEB_DRAWER_TYPES = {
	PAX_DRAWER: 'Pax Drawer',
	TIME_DRAWER: 'Time Drawer',
};

export const MICROAUTH_SOURCE = {
	BOOKING: 'booking',
	EMAIL: 'email',
};

export const MICROAUTH_EVENT = {
	INITIATED: 'Microauth Initiated',
	ATTEMPTED: 'Microauth Attempted',
	SUCCEEDED: 'Microauth Succeeded',
	FAILED: 'Microauth Failed',
};

export const LIVE_CHAT_DELAY = 7000;

export const GTM_INITIALIZATION_DELAY = 0;

export const TOUR_FLOW_TYPE = {
	MULTI_TOUR_FLOW: 'multi tour flow',
	SINGLE_TOUR_FLOW: 'single tour flow',
};

export const ANALYTICS_PLATFORM = {
	DESKTOP: 'desktop',
	MOBILE: 'mobile',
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
};

export const GOOGLE_ONE_TAP_SCRIPT = 'https://accounts.google.com/gsi/client';

export const GOOGLE_AUTH_CLIENT_ID =
	'519261007287-b6lj2ppf2r8gk8cnd7bt23d8t1jkro11.apps.googleusercontent.com';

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

export const CUSTOM_DIMENSIONS_KEYS = {
	PLATFORM_NAME: 'Platform Name',
	SIGNED_IN: 'Signed In',
	HSID: 'HSID',
	CITY: 'City',
	LANGUAGE: 'Language',
	DOMAIN: 'Domain',
	PAGE_URL: 'Page Url',
	COLLECTION_ID: 'Collection ID',
	COLLECTION_NAME: 'Collection Name',
	PRIMARY_COLLECTION_ID: 'Primary Collection ID',
	PRIMARY_COLLECTION_NAME: 'Primary Collection Name',
	PAGE_TYPE: 'Page Type',
	PAGE_ID: 'Page ID',
	CURRENCY: 'Currency',
	PRODUCT_NAME: 'Product Name',
	USER_WALLET_CREDITS: 'User Wallet Credits',
	CART_VALUE: 'Cart Value',
	EXPERIENCE_PRICE: 'Experience Price',
	TRAFFIC_ORIGIN_COUNTRY: 'Traffic Origin Country',
	CARD_ORIGIN_COUNTRY: 'Card Origin Country',
	FLOW_TYPE: 'Flow Type',
	EXPERIMENT: 'experiment',
	FB_PIXEL_VALUE: 'FB Pixel Value',
	FB_PIXEL_CURRENCY: 'FB Pixel Currency',
	HAS_COMBO_VARIANTS: 'Has Combo Variants',
	NO_OF_TOUS: 'No of Tours',
	ITINERARY_ID: 'Itinerary ID',
};

export const PERSONA = {
	TOURIST: 'tourist',
	LOCAL: 'local',
};

export const SEARCH_LOCATION = {
	TOP: 'top',
	MID: 'mid',
	TAB: 'tab',
	NONE: 'none',
};

export const SEARCH_EVENT = {
	SEARCH_INITIATED: 'Search Initiated',
	SEARCH_RESULTS_VIEWED: 'Search Results Viewed',
	SEARCH_RESULTS_CLICKED: 'Search Results Clicked',
};

export const SEARCH_ENTITY_TYPE = {
	CATEGORY: 'Category',
	SUB_CATEGORY: 'Sub Category',
	COLLECTION: 'Collection',
	EXPERIENCE: 'Product',
	CITY: 'City',
};

export const APPLIED_PROMO_CODE = 'appliedCouponCode';

export const PAYMENT_FAILURE_MESSAGE = 'Payment Verification Failed';

export const INVALID_PHONE_NUMBER_ERROR = 'Invalid Phone Number Error';

export const PROFILE_PAGE_MODAL = {
	NONE: 'NONE',
	CURRENCY: 'CURRENCY',
	LANGUAGE: 'LANGUAGE',
	MARKUP: 'PRICE_MARKUP',
};

export const NYC_CONCIERGE_SUPPORT_PHONE_NUMBER = '+1 347-474-6777';

export const BROADWAY_SHOWS_LISTS = [
	9403,
	9415,
	9408,
	9943,
	9420,
	9939,
	9933,
	9930,
	9409,
	9937,
	11743,
	9938,
	10898,
	11742,
	10896,
	11744,
	11747,
	11745,
	11750,
	11746,
	11751,
];

export const UNIT_ABBREVIATIONS = ['K', 'M', 'B', 'T'];

export const HELP_PAGE = {
	ALERT: {
		LINK: 'https://headout.kb.help/8-coronavirus-outbreak/',
		KEY_TEXT: 'Coronavirus Alert:',
		DESCRIPTION:
			'Click here to read the updated policy for cancelation & refunds',
	},
	INPUT: {
		EMAIL: 'EMAIL',
		BOOKINGID: 'BOOKINGID',
		CLEAR_BOTH: 'CLEAR_BOTH',
	},
	BOOKING_FLOW: {
		CHECK_STATUS: 'CHECK_STATUS',
		RESEND: 'RESEND_TICKETS',
		CANCEL_RESERVATION: 'CANCEL_RESERVATION',
		MODIFY_RESERVATION: 'MODIFY_RESERVATION',
	},
	LISTICLES: [
		{
			HEADING: 'Cancellations',
			OPTIONS: [
				{
					NAME: 'Coronavirus Outbreak',
					SRC: 'https://headout.kb.help/8-coronavirus-outbreak/',
				},
				{
					NAME: 'Cancel Reservation',
					SRC:
						'https://headout.kb.help/3-cancellation-refunds/cancel-reservation/',
				},
				{
					NAME: 'Cancellation Deadline',
					SRC:
						'https://headout.kb.help/3-cancellation-refunds/cancellation-deadline/',
				},
				{
					NAME: 'Refund Information',
					SRC:
						'https://headout.kb.help/3-cancellation-refunds/refund-information/',
				},
			],
		},
		{
			HEADING: 'Changes',
			OPTIONS: [
				{
					NAME: 'Add/Remove Participant',
					SRC:
						'https://headout.kb.help/4-booking-modification/addremove-participant/',
				},
				{
					NAME: 'Changing tour options',
					SRC:
						'https://headout.kb.help/4-booking-modification/changing-tour-options/',
				},
				{
					NAME: 'Rescheduling a reservation',
					SRC:
						'https://headout.kb.help/4-booking-modification/rescheduling-a-reservation/',
				},
				{
					NAME: 'Update Participant Information',
					SRC:
						'https://headout.kb.help/4-booking-modification/update-participant-information/',
				},
			],
		},
		{
			HEADING: 'Booking Details',
			OPTIONS: [
				{
					NAME: 'Experience duration & start time',
					SRC:
						'https://headout.kb.help/1-booking-details/experience-duration-start-time/',
				},
				{
					NAME: 'Inclusions & exclusions',
					SRC:
						'https://headout.kb.help/1-booking-details/inclusions-exclusions/',
				},
				{
					NAME: 'Meeting point & pick-up directions',
					SRC:
						'https://headout.kb.help/1-booking-details/meeting-point-pick-up-directions/',
				},
				{
					NAME: 'Instant confirmation',
					SRC:
						'https://headout.kb.help/1-booking-details/instant-confirmation/',
				},
				{
					NAME: 'Mobile & Print Tickets',
					SRC:
						'https://headout.kb.help/1-booking-details/mobile-print-tickets/',
				},
				{
					NAME: 'Reduced price tickets',
					SRC:
						'https://headout.kb.help/1-booking-details/reduced-price-tickets/',
				},
				{
					NAME: 'Delay in ticket confirmation',
					SRC:
						'https://headout.kb.help/delay-in-ticket-confirmation/',
				},
			],
		},
		{
			HEADING: 'Payments',
			OPTIONS: [
				{
					NAME: 'Best Price Guarantee',
					SRC:
						'https://headout.kb.help/2-payment/best-price-guarantee/',
				},
				{
					NAME: 'Conversion Fee',
					SRC: 'https://headout.kb.help/2-payment/conversion-fee/',
				},
				{
					NAME: 'Payment Currencies',
					SRC:
						'https://headout.kb.help/2-payment/payment-currencies/',
				},
				{
					NAME: 'Payment Methods',
					SRC: 'https://headout.kb.help/2-payment/payment-methods/',
				},
				{
					NAME: 'Verifying Card Ownership',
					SRC:
						'https://headout.kb.help/2-payment/verifying-card-ownership/',
				},
				{
					NAME: 'Payment Receipts',
					SRC: 'https://headout.kb.help/2-payment/payment-receipts/',
				},
				{
					NAME: 'Payment Failure',
					SRC: 'https://headout.kb.help/2-payment/payment-failure/',
				},
			],
		},
		{
			HEADING: 'Coupons & Cashback',
			OPTIONS: [
				{
					NAME: 'Using Coupon Code',
					SRC:
						'https://headout.kb.help/5-coupons-cashback/using-coupon-code/',
				},
				{
					NAME: 'Coupon Code Not Working',
					SRC:
						'https://headout.kb.help/5-coupons-cashback/coupon-code-not-working/',
				},
				{
					NAME: 'Getting Cashback',
					SRC:
						'https://headout.kb.help/5-coupons-cashback/getting-cashback/',
				},
				{
					NAME: 'Using Cashback',
					SRC:
						'https://headout.kb.help/5-coupons-cashback/using-cashback/',
				},
			],
		},
		{
			HEADING: 'General',
			OPTIONS: [
				{
					NAME: 'Group Bookings',
					SRC:
						'https://headout.kb.help/6-general-queries/group-bookings/',
				},
				{
					NAME: 'Gift an experience',
					SRC:
						'https://headout.kb.help/6-general-queries/gift-an-experience/',
				},
				{
					NAME: 'Headout in different languages',
					SRC:
						'https://headout.kb.help/headout-in-different-languages-currencies/',
				},
				{
					NAME: 'Headout Credits',
					SRC:
						'https://headout.kb.help/headout-credits/faqs-headout-credits/',
				},
			],
		},
	],
};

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
	RETURN_TRANSFERS: {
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
};

export const VARIABLE_DESCRIPTORS = {
	GROUP_SIZE: 'GROUP_SIZE',
};

export const PROFILE_PAGE_TAB = {
	BOOKING: 'booking',
	CREDITS: 'credits',
	ABOUT_HEADOUT: 'about',
	PRICE_MARKUP: 'markup',
	SIGN_OUT: 'sign-out',
	RESET_PASSWORD: 'reset',
};

export const ATTRACTION_TRACKER_AIRTABLE_LINK = {
	DESKTOP:
		'https://airtable.com/embed/shrxPunRNi4o7WOoD?backgroundColor=gray&viewControls=on',
	MOBILE:
		'https://airtable.com/embed/shraqmmKupJPPesvY?backgroundColor=gray&viewControls=on',
};

export const COVID_PAGES_MORE_READS = [
	{
		heading: 'Post COVID 19 Packing Essentials',
		link:
			'https://www.headout.com/blog/post-covid-travel-packing-checklist/',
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
	SOURCE_PIID: 'sourcePiid',
	COUPON_CODE: 'couponCode',
	TRACK_CONVERSION: 'trackConversion',
	SELECTOR: 'selector',
	RETAIN: 'retain',
	DISCOUNTED_FUTURES: 'isDiscountedFutures',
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
	AMP: 'amp',
	REDIRECT: 'redirect',
	SECURE_ID: 'secureId',
	CKO_SESSION_ID: 'cko-session-id',
};

export const LSCACHE_PARAM = {
	DATE: 'date',
	TIME: 'time',
};

export const CANONICAL_QUERY_WHITELIST = [
	QUERY_PARAM.LIMIT,
	QUERY_PARAM.OFFSET,
];

export const QUERY_PARAM_WHITELIST = [QUERY_PARAM.GA_TRACKER];

export const HEADOUT_FROM_HOME = {
	IMAGE: 'https://cdn-imgix-open.headout.com/headout-from-home/popup.jpg',
	LINK: 'https://www.headout.com/blog/virtual-tour-world/',
	LOCAL_STORE_KEY: 'headout_from_home_popup_closed',
	WAIT_TIME: 25000,
};

export const NON_BOOKING_FLOW_REGEX = /^((?!book|payment-verification|confirmation).)*$/;

export const PRODUCT_TAG_TYPE = {
	SELF_CREDIT: 'SELF_CREDIT',
	GIFT_CREDIT: 'GIFT_CREDIT',
	DISCOUNTED_FUTURES: 'DISCOUNTED_FUTURE',
	FUTURES: 'FUTURE',
};

export const CHECKOUT_SECTIONS = {
	PAX_SELECTION: 'PAX_SELECTION',
	BOOKING_SUMMARY_CARD: {
		DATE_TIME_SECTION: 'BOOKING_SUMMARY_CARD_DATE_TIME_SECTION',
		BOOSTER_SECTION: 'BOOSTER_SECTION',
		PAX_INFORMATION: 'PAX_INFORMATION',
		SUBSCRIPTION_SECTION: 'SUBSCRIPTION_SECTION',
		TOUR_INFO: 'TOUR_INFO',
		CASHBACK_SECTION: 'BOOKING_SUMMARY_CARD_CASHBACK',
	},
	USER_DETAILS_SECTION: {
		SUB_TEXT: 'USER_DETAILS_SECTION_SUB_TEXT',
		USER_FIELDS_PLACEHOLDER: 'USER_FIELDS_PLACEHOLDER',
	},
	PROMO_CODE_SECTION: 'PROMO_CODE_SECTION',
	FOOTER_SUBSCRIPTION_SECTION: 'FOOTER_SUBSCRIPTION_SECTION',
	CREDITS_TERM_AND_CONDITION: 'CREDITS_TERM_AND_CONDITION',
};

export const INFORMATION_BANNER_TYPE = {
	CANCELLATION_INFO: 'CANCELLATION_INFO',
	SELF_CREDITS: 'SELF_CREDITS',
	GIFT_CREDITS: 'GIFT_CREDITS',
	DISCOUNTED_FUTURES: 'DISCOUNTED_FUTURES',
	DISCOUNTED_FUTURES_CONFIRMATION: 'DISCOUNTED_FUTURES_CONFIRMATION',
};

export const BLOG_LINK = 'https://www.headout.com/blog';

export const COMPANY_BLOG_LINK = 'https://backstage.headout.com/';

export const INFLUENCER_PROGRAM_LINK = 'https://form.typeform.com/to/jIkYFaMP';

export const HUB_LINK = 'https://hub.headout.com/app/';

export const JOIN_HEADOUT_LINK = 'https://hub.headout.com/';

export const AFFILIATES_PORTAL_LINK = 'https://partner.headout.com/affiliate';

export const SP_SUPPORT_LINK =
	'https://calendly.com/contact-1553/training-inventory-management-dashboard-1';

export const ANALYTICS_FLOW_TYPE = {
	SINGLE_TOUR: 'single-tour',
	MULTI_TOUR: 'multi-tour',
	HIFI_SEATMAP: 'hifi-seatmap',
	LOFI_SEATMAP: 'lofi-seatmap',
	GIFT_CREDITS: 'gift-credits',
	COMBO: 'combo',
};

export const GIFT_CARD_USER_FIELDS = {
	EMAIL: 'Gift Recipient Email',
	NAME: 'Gift Recipient Name',
};

export const PURCHASE_AND_GIFT_CREDITS_GIFS = {
	SAVE_MONEY: 'https://cdn-s3.headout.com/assets/gif/money.gif',
	VALIDITY: 'https://cdn-s3.headout.com/assets/gif/globe.gif',
	GIFT: 'https://cdn-s3.headout.com/assets/gif/santa_claus.gif',
	MONEY_MOUTH: 'https://cdn-s3.headout.com/assets/gif/money_mouth_face.gif',
	EXPLODING_HEAD: 'https://cdn-s3.headout.com/assets/gif/exploding_head.gif',
	SUNGLASSES_FACE:
		'https://cdn-s3.headout.com/assets/gif/smiling_face_with_sunglasses.gif',
	FIRE: 'https://cdn-s3.headout.com/assets/gif/fire.gif',
	HEART:
		'https://cdn-s3.headout.com/assets/gif/smiling_face_with_heart_eyes.gif',
};

export const PURCHASE_AND_GIFT_CREDITS_IMAGES = {
	BUY_CREDITS:
		'https://cdn-s3.headout.com/assets/images/headout-credits-page/buy-credits.jpg',
	HEADOUT_COINS:
		'https://cdn-s3.headout.com/assets/images/headout-credits-page/coins.png',
};

export const CREDITS_TERMS_AND_CONDITIONS_LINK = '/credits-policy';

export const PLATFORM = {
	QUERY: 'platform-source',
	APPS: 'apps',
	WEB: 'web',
};

export const DIGITAL_EXPERIENCE_CITY_CODE = 'DIGITAL_EXPERIENCES';

export const BOOKING_TYPE = {
	QUERY: 'booking-type',
	NORMAL: 'normal-booking-type',
	DISCOUNTED_FUTURES: 'df-booking-type',
};

export const DISCOUNTED_FUTURES_GIFS = {
	GO_ANYTIME: 'https://cdn-s3.headout.com/assets/gif/rocket.gif',
	SAVE_MONEY: 'https://cdn-s3.headout.com/assets/gif/money_mouth_face.gif',
	BUCKET_LIST: 'https://cdn-s3.headout.com/assets/gif/tick-icon.gif',
};

export const DISCOUNTED_FUTURES_COLORS = {
	GO_ANYTIME: '#FFF8EF',
	SAVE_MONEY: '#F2FDEB',
	BUCKET_LIST: '#F8F6FF',
};

export const DISCOUNTED_FUTURES_WORKING_STEPS = {
	PICK: 1,
	VOUCHER: 2,
	REDEEM: 3,
};

export const DISCOUNTED_FUTURES_CONFIRMATION_WORKING_STEPS = {
	LINK: 1,
	TIMING: 2,
	VISIT: 3,
};

export const DISCOUNTED_FUTURE_IMAGES_SECTION = {
	MOUNTAIN:
		'https://cdn-s3.headout.com/assets/images/discounted-futures/mountain.png',
	BEACH:
		'https://cdn-s3.headout.com/assets/images/discounted-futures/beach.png',
	SMILE:
		'https://cdn-s3.headout.com/assets/images/discounted-futures/smile.png',
	GIRLS:
		'https://cdn-s3.headout.com/assets/images/discounted-futures/girls.png',
	EXPERIENCE:
		'https://cdn-s3.headout.com/assets/images/discounted-futures/experience.png',
	ADVENTURE:
		'https://cdn-s3.headout.com/assets/images/discounted-futures/adventure.png',
};

export const SELECT_SCREEN_SECTIONS = {
	DATE: 'SELECT_SCREEN_SECTION_DATE',
	TIME: 'SELECT_SCREEN_SECTION_TIME',
};

export const SAFETY_BANNERS_TYPE = {
	CITY_PAGE: 'SAFETY_BANNERS_TYPE_CITY_PAGE',
	EXPERIENCE_PAGE: 'SAFETY_BANNERS_TYPE_EXPERIENCE_PAGE',
};

export const SAFETY_DETAILS_IMAGES = {
	SAFETY_MASK_STAFF:
		'https://cdn-s3.headout.com/assets/images/safe-experiences/mask.jpg',
	SAFETY_MASK_GUEST:
		'https://cdn-s3.headout.com/assets/images/safe-experiences/mask.jpg',
	SAFETY_MASK_BOTH:
		'https://cdn-s3.headout.com/assets/images/safe-experiences/mask.jpg',
	SAFETY_MASK_DEFAULT:
		'https://cdn-s3.headout.com/assets/images/safe-experiences/mask.jpg',
	SAFETY_TEMPERATURE_STAFF:
		'https://cdn-s3.headout.com/assets/images/safe-experiences/temp.jpg',
	SAFETY_TEMPERATURE_GUEST:
		'https://cdn-s3.headout.com/assets/images/safe-experiences/temp.jpg',
	SAFETY_TEMPERATURE_DEFAULT:
		'https://cdn-s3.headout.com/assets/images/safe-experiences/temp.jpg',
	SAFETY_HANDWASH:
		'https://cdn-s3.headout.com/assets/images/safe-experiences/handwash.jpg',
	SAFETY_CLEANED_VEHICLES:
		'https://cdn-s3.headout.com/assets/images/safe-experiences/equipments.jpg',
	SAFETY_CLEANED_EQUIPMENTS:
		'https://cdn-s3.headout.com/assets/images/safe-experiences/equipments.jpg',
	SAFETY_CLEANED_DEFAULT:
		'https://cdn-s3.headout.com/assets/images/safe-experiences/equipments.jpg',
	SAFETY_TRAINED_STAFF:
		'https://cdn-s3.headout.com/assets/images/safe-experiences/trained.jpg',
	SAFETY_SOCIAL_DISTANCING:
		'https://cdn-s3.headout.com/assets/images/safe-experiences/guidelines.jpg',
	SAFETY_RESTRICTED_CAPACITY:
		'https://cdn-s3.headout.com/assets/images/safe-experiences/guidelines.jpg',
	SAFETY_SOCIAL_DISTANCING_NO_GROUPS:
		'https://cdn-s3.headout.com/assets/images/safe-experiences/guidelines.jpg',
	SAFETY_RESTRICTED_CAPACITY_NO_GROUPS:
		'https://cdn-s3.headout.com/assets/images/safe-experiences/guidelines.jpg',
	SAFETY_SOCIAL_DISTANCING_DEFAULT:
		'https://cdn-s3.headout.com/assets/images/safe-experiences/guidelines.jpg',
	SAFETY_CONTACTLESS:
		'https://cdn-s3.headout.com/assets/images/safe-experiences/contactless.jpg',
};

export const SAFETY_DETAILS_TYPE = {
	SAFETY_MASK_STAFF: 'SAFETY_MASK_STAFF',
	SAFETY_MASK_GUEST: 'SAFETY_MASK_GUEST',
	SAFETY_MASK_BOTH: 'SAFETY_MASK_BOTH',
	SAFETY_MASK_DEFAULT: 'SAFETY_MASK_DEFAULT',
	SAFETY_TEMPERATURE_STAFF: 'SAFETY_TEMPERATURE_STAFF',
	SAFETY_TEMPERATURE_GUEST: 'SAFETY_TEMPERATURE_GUEST',
	SAFETY_TEMPERATURE_DEFAULT: 'SAFETY_TEMPERATURE_DEFAULT',
	SAFETY_HANDWASH: 'SAFETY_HANDWASH',
	SAFETY_CLEANED_VEHICLES: 'SAFETY_CLEANED_VEHICLES',
	SAFETY_CLEANED_EQUIPMENTS: 'SAFETY_CLEANED_EQUIPMENTS',
	SAFETY_CLEANED_DEFAULT: 'SAFETY_CLEANED_DEFAULT',
	SAFETY_TRAINED_STAFF: 'SAFETY_TRAINED_STAFF',
	SAFETY_SOCIAL_DISTANCING: 'SAFETY_SOCIAL_DISTANCING',
	SAFETY_RESTRICTED_CAPACITY: 'SAFETY_RESTRICTED_CAPACITY',
	SAFETY_SOCIAL_DISTANCING_NO_GROUPS: 'SAFETY_SOCIAL_DISTANCING_NO_GROUPS',
	SAFETY_RESTRICTED_CAPACITY_NO_GROUPS:
		'SAFETY_RESTRICTED_CAPACITY_NO_GROUPS',
	SAFETY_SOCIAL_DISTANCING_DEFAULT: 'SAFETY_SOCIAL_DISTANCING_DEFAULT',
	SAFETY_NO_GROUPS: 'SAFETY_NO_GROUPS',
	SAFETY_CONTACTLESS: 'SAFETY_CONTACTLESS',
};

export const DEFAULT_SAFETY_TYPES = [
	SAFETY_DETAILS_TYPE.SAFETY_MASK_DEFAULT,
	SAFETY_DETAILS_TYPE.SAFETY_TEMPERATURE_DEFAULT,
	SAFETY_DETAILS_TYPE.SAFETY_HANDWASH,
	SAFETY_DETAILS_TYPE.SAFETY_CLEANED_DEFAULT,
	SAFETY_DETAILS_TYPE.SAFETY_TRAINED_STAFF,
	SAFETY_DETAILS_TYPE.SAFETY_SOCIAL_DISTANCING_DEFAULT,
	SAFETY_DETAILS_TYPE.SAFETY_CONTACTLESS,
];

export const CLUBBED_SAFETY_TAGS = {
	MASK: [
		SAFETY_DETAILS_TYPE.SAFETY_MASK_STAFF,
		SAFETY_DETAILS_TYPE.SAFETY_MASK_GUEST,
		SAFETY_DETAILS_TYPE.SAFETY_MASK_BOTH,
	],
	TEMPERATURE: [
		SAFETY_DETAILS_TYPE.SAFETY_TEMPERATURE_STAFF,
		SAFETY_DETAILS_TYPE.SAFETY_TEMPERATURE_GUEST,
		SAFETY_DETAILS_TYPE.SAFETY_TEMPERATURE_DEFAULT,
	],
	CLEAN: [
		SAFETY_DETAILS_TYPE.SAFETY_CLEANED_VEHICLES,
		SAFETY_DETAILS_TYPE.SAFETY_CLEANED_EQUIPMENTS,
		SAFETY_DETAILS_TYPE.SAFETY_CLEANED_DEFAULT,
	],
	DISTANCING_NO_GROUP: [
		SAFETY_DETAILS_TYPE.SAFETY_SOCIAL_DISTANCING,
		SAFETY_DETAILS_TYPE.SAFETY_NO_GROUPS,
		SAFETY_DETAILS_TYPE.SAFETY_SOCIAL_DISTANCING_NO_GROUPS,
	],
	RESTRICTED_CAPACITY_NO_GROUPS: [
		SAFETY_DETAILS_TYPE.SAFETY_RESTRICTED_CAPACITY,
		SAFETY_DETAILS_TYPE.SAFETY_NO_GROUPS,
		SAFETY_DETAILS_TYPE.SAFETY_RESTRICTED_CAPACITY_NO_GROUPS,
	],
};

export const BUY_HEADOUT_POPUP = {
	LINK: 'https://www.headout.com/buy-gift-credits',
	LOCAL_STORE_KEY: 'buy_headout_credits_closed',
	WAIT_TIME: 10000,
};

export const SLAB_TAB = {
	FIXED: 'FIXED',
	CUSTOM: 'CUSTOM',
};

export const SLAB_DISCOUNT_CONTAINER_COLORS = [
	'#FFFDE5',
	'#FFFBCC',
	'#DBFDDB',
	'#F2FDEB',
];

export const SLAB_TEXT_DISCOUNT_COLORS = [
	'#807400',
	'#807400',
	'#088943',
	'#088943',
];

export const PRISMIC_CUSTOM_TYPES = {
	HO_CATEGORY_CONTENT: 'ho_category_content',
	SAFETY_BANNER: 'safety_banner',
};

export const PRISMIC_LANG_MAP = {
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
};

export const GMAPS_AMP_IFRAME_SRC_URL =
	'https://www.google.com/maps/embed/v1/place';

export const GTM_AMP_URL = 'https://www.googletagmanager.com/amp.json';

export const SORT_ORDER_KEY = {
	ASC: 'ASC',
	DESC: 'DESC',
};

export const SORT_ORDER_MODE = {
	ASC: {
		key: SORT_ORDER_KEY.ASC,
		urlParamValue: 'ASC',
	},
	DESC: {
		key: SORT_ORDER_KEY.DESC,
		urlParamValue: 'DESC',
	},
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
		label: 'CP_OUR_RECOMMENDATION', // cannot localize here since this gets pre-computed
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

export const GTM_AMP_AUTH_PROD = 'y4olSlDUk655c-55krIuWA';

export const GTM_AMP_AUTH_DEV = '3qc3revTMC45QlcNPJpDxA';

export const GTM_AMP_KEY_PROD = 'GTM-5RT9VPF';

export const GTM_AMP_KEY_DEV = 'GTM-5RT9VPF';

export const GTM_AMP_PREVIEW_PROD = 'env-1';

export const GTM_AMP_PREVIEW_DEV = 'env-3';

export const BARCELONA_PASS_URL = 'https://www.barcelonapass.com/';

export const PRODUCT_CARD_TYPES = {
	SEARCH_CARD: 'search_card',
	REGULAR: 'regular',
};

export const INITIAL_INVENTORY_DATE_RANGE = 8;

export const CATEGORY_PRODUCT_LIST_LIMIT = 7;

export const ALGOLIA_API_KEYS = {
	APPLICATION_KEY: '6POGGBHH6E',
	SEARCH_API_KEY: 'f985e63a294a910d1e07ad1bc6cd3681',
};

export const ALGOLIA_SEARCH_INDEXES = {
	citySearchIndex: 'headout-cities',
	productSearchIndex: 'headout-products',
	collectionSearchIndex: 'headout-collections',
};

export const RECENTLY_VIEWED_ENTITIES = 'recentlyViewedEntities';
export const INSTANT_CHECKOUT_TOUR_IDS = 'instantCheckoutTourIds';

export const RECENTLY_VIEWED_CITIES_KEY = 'recentlyViewedCities';

export const CARD_NUMBER_PLACEHOLDER = 'XXXX XXXX XXXX XXXX';

export const SECURITY_COMPLIANCE_SVG =
	'https://cdn-s3.headout.com/assets/images/checkout/security-compliance-v1.svg';

export const SEARCHABLE_MODAL_MIN_ITEMS = 5;

export const REWRITE_NORMALISED_HREF_MAP = {
	EXPERIENCE_PAGE: '/:lang/:slug/(.*)e-:id(\\d+)/',
	CATEGORY_PAGE: '/:lang/(.*)c-:id(\\d+)/',
	CITY_PAGE: '/:lang/(.*)city-:city/',
};

export const NEXT_LOCATION_PAGE_PATH = {
	CITY_PAGE: '/[lang]/cities/[city]',
	CATEGORY_PAGE: '/[lang]/category/[id]',
	EXPERIENCE_PAGE: '/[lang]/tour/[id]',
	COLLECTION_PAGE: '/[lang]/collection/[id]',
	SUB_CATEGORY_PAGE: '/[lang]/subcategory/[id]',
};

export const COLLECTION_PAGE_SECTIONS = {
	HEADOUT_PICKS: 'HEADOUT_PICKS',
	COLLECTION: 'GENERIC',
	CATEGORY: 'CATEGORY',
	SUB_CATEGORY: 'SUB_CATEGORY',
	PINNED_CARDS: 'PINNED_CARDS',
	CAROUSAL: 'CAROUSEL',
};

export const GLOBAL_CITY_CODE = 'GLOBAL';
export const ALL_COLLECTIONS = 'ALL_COLLECTIONS';
export const ALL_SUB_CATEGORIES = 'ALL_SUB_CATEGORIES';
export const BOOKING_API_FLOW_EVENTS = {
	FAILURE: 'Booking API Failure',
};

export const FILTER_VIEW_PAGE_TYPE = {
	CATEGORY: 'Category Page',
	SUB_CATEGORY: 'Sub Category Page',
	TOUR_LIST_PAGE: 'Tour List Page',
};

export const CANCELLATION_POLICY = {
	FULL: 'FULL',
	PARTIAL: 'PARTIAL',
};

export const GLOBAL_HEADOUT_PICKS_TAG = 'GLOBAL-HEADOUT-PICKS';

export const NOTIFY_TOAST_TYPES = {
	SUCCESS: 'success',
	WARN: 'warn',
	ERROR: 'error',
};

export const SUFFIX_PRODUCT_NAME = 'SFX-';

export const MAX_COLLECTION_CARDS_IN_HEADER = 15;

export const PRODUCT_CARD_TYPE = {
	COMPARISON: 'Comparison',
	STANDARD: 'Standard',
	PINNED: 'Pinned',
};

export const NEXT_NEW_PRODUCTS_PAGINATION = 12;
export const HEADOUT_PICKS_EXPERIENCES = 20;
export const TOP_DESTINATIONS_COUNT = 25;
export const TOP_ATTRACTIONS_COUNT = 10;
export const NEAR_BY_CITIES_COUNT = 10;

export const INVENTORY_STATUS = {
	CLOSED: 'CLOSED',
};

export const COMBO_SUBSTEP = {
	DATE_TIME: 'DATE_TIME',
	PAX_FIELDS: 'PAX_FIELDS',
};

export const FREE_AG_TAG_PREFIX = 'AUDIO_GUIDE_';

export const DEFAULT_CANCELLATION_HOURS = 48;

export const RESERVATION_TYPE = {
	UPCOMING: 'UPCOMING',
	PREVIOUS: 'PREVIOUS',
};

export const PAPERTRAIL_CONFIG = {
	PAPER_TRAIL_HOST: 'logs5.papertrailapp.com',
	PAPER_TRAIL_PORT: 35776,
};

export const DAY_DATE_MONTH_FORMAT = 'ddd, D MMM';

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

export const DESCRIPTORS_RANKING_LOGIC = [
	'mobile',
	'instant',
	'clock',
	'headphones',
	'cancel',
	'skip',
	'guide',
	'transfer',
	'taxi',
	'food',
	'validity',
];

export const MAX_DESCRIPTORS_DISPLAYED = 6;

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