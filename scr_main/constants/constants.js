/**
 * Generic constants used throughout
 */
import { strings } from './strings';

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

export const CHAT_WINDOW_SIZE = {
	HEIGHT: 450,
	WIDTH: 350,
};

export const MIDAS_PRODUCT_IMAGE_SIZE = {
	// Images are uploaded in 16:10 ratio, aspect ratio should remain the same
	// NOTE: do not reduce size
	HEIGHT: 280,
	WIDTH: 448,
};

export const BANNER_IMAGE_SIZE = {
	// Banners are uploaded in 10:7 ratio, aspect ratio should remain the same
	// NOTE: do not reduce size
	HEIGHT: 504,
	WIDTH: 720,
};

export const PRODUCT_BANNER_SIZE = {
	HEIGHT: 450,
	WIDTH: 720,
};

export const BOOKING_FLOW_TYPE = {
	SEATMAP: 'seatmap',
	SVG: 'svg',
	NORMAL: '',
};

export const PRODUCT_BOOKING_STAGE = {
	CONTENT: 'content',
	SELECT: 'select',
	VARIANT: 'variant',
	CHECKOUT: 'checkout',
	PAYMENT: 'payment',
	MICROAUTH: 'payment-verification',
	CONFIRMATION: 'confirmation',
};

export const BOOKING_FLOW_STAGE = {
	SELECT: 'select',
	VARIANT: 'variant',
	CHECKOUT: 'checkout',
	CHECKOUT_OLD: 'checkout-old',
	PAYMENT: 'payment',
	/* SVG FLOW */
	SVG_SELECT: 'svg-select',
	SVG_VARIANT: 'svg-variant',
	SVG_CHECKOUT: 'svg-checkout',
	SVG_CHECKOUT_OLD: 'svg-checkout-old',
	SVG_PAYMENT: 'svg-payment',
	/* SEATMAP FLOW */
	SEATMAP_SELECT: 'seatmap-select',
	SEATMAP_VARIANT: 'seatmap-variant',
	SEATMAP_CHECKOUT: 'seatmap-checkout',
	SEATMAP_CHECKOUT_OLD: 'seatmap-checkout-old',
	SEATMAP_PAYMENT: 'seatmap-payment',
	/* POST-CHECKOUT */
	MICROAUTH: 'payment-verification',
	CONFIRMATION: 'confirmation',
};

export const POST_CHECKOUT_STAGES = [
	BOOKING_FLOW_STAGE.MICROAUTH,
	BOOKING_FLOW_STAGE.CONFIRMATION,
];

export const BOOKING_FLOW_TOP_LEVEL_ROUTES = ['book', ...POST_CHECKOUT_STAGES];

export const BOOKING_FLOW_SELECT_SUBSTAGE = {
	TIME: 'select/time',
	PAX: 'select/pax',
};

export const BOOKING_FLOW_STAGES_WITH_HEADER = [
	BOOKING_FLOW_STAGE.SVG_SELECT,
	BOOKING_FLOW_STAGE.SVG_VARIANT,
	BOOKING_FLOW_STAGE.SVG_CHECKOUT,
	BOOKING_FLOW_STAGE.CHECKOUT_OLD,
];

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

// Add more page types as and when required
export const PAGE_TYPES = {
	NON_CITY_FEED: 'NON_CITY_FEED',
	CITY_FEED: 'CITY_FEED',
	CITIES: 'CITIES',
	REVIEWS: 'REVIEWS',
	COLLECTIONS: 'COLLECTIONS',
	TOUR_LIST: 'TOUR_LIST',
	PRODUCT: 'PRODUCT',
	PRODUCT_CARD: 'PRODUCT_CARD',
	PRODUCT_CARD_LIST: 'PRODUCT_CARD_LIST',
	BOOKING: 'BOOKING',
	SEARCH_LIST: 'SEARCH_LIST',
	ORDER_STATUS_PAGE: 'ORDER_STATUS_PAGE',
	PROFILE_PAGE: 'PROFILE_PAGE',
	USER_WISHLIST: 'USER_WISHLIST',
	WISHLIST: 'WISHLIST',
	PRIVACY_POLICY: 'PRIVACY_POLICY',
	TERMS_OF_USE: 'TERMS_OF_USE',
	NOT_FOUND: 'NOT_FOUND',
	ERROR: 'ERROR',
	APP_SHOWCASE: 'APP_SHOWCASE',
	EMBED_CREATE: 'EMBED_CREATE',
	HELP_PAGE: 'HELP_PAGE',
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

export const SHAREASALE_MERCHANT_ID = '67527';

export const INVENTORY_TYPE = {
	FIXED_START_FIXED_DURATION: 'FIXED_START_FIXED_DURATION',
	FIXED_START_FLEXIBLE_DURATION: 'FIXED_START_FLEXIBLE_DURATION',
	FLEXIBLE_START_FIXED_DURATION: 'FLEXIBLE_START_FIXED_DURATION',
	FLEXIBLE_START_FLEXIBLE_DURATION: 'FLEXIBLE_START_FLEXIBLE_DURATION',
};

export const AVAILABILITY_TYPE = {
	LIMITED: 'LIMITED',
	UNLIMITED: 'UNLIMITED',
};

export const TIME = {
	SECONDS_IN_YEARS: 365 * 24 * 60 * 60,
	IN_YEARS: 365 * 24 * 60 * 60 * 1000,
	IN_DAYS: 24 * 60 * 60 * 1000,
	IN_HOURS: 60 * 60 * 1000,
	IN_MINUTES: 60 * 1000,
	IN_SECONDS: 1000,
};

export const DEVICE_TYPE = {
	DESKTOP: 'DESKTOP',
	MOBILE: 'MOBILE',
};

export const GA_DEVICE_DIMENSION = {
	DESKTOP: 'DESKTOP',
	MOBILE: 'MIDAS',
};

export const GA_KEY_PROD = {
	DESKTOP: 'UA-42390692-1',
	MOBILE: 'UA-42390692-1',
};
export const GA_KEY_DEV = {
	DESKTOP: 'UA-42390692-6',
	MOBILE: 'UA-42390692-5',
};

export const GTM_KEY_PROD = {
	DESKTOP: 'GTM-NPMNPB',
	MOBILE: 'GTM-NPMNPB',
};
export const GTM_KEY_DEV = {
	DESKTOP: 'GTM-W7V7MT',
	MOBILE: 'GTM-W7V7MT',
};

export const GTM_KEY_EXT = {
	LTD: 'GTM-KRXWM4G',
};

export const VERO_KEY_PROD = {
	DESKTOP: '300450182e697b785a4bcd13ba5f5484a4a01e3e',
	MOBILE: '300450182e697b785a4bcd13ba5f5484a4a01e3e',
};
export const VERO_KEY_DEV = {
	DESKTOP: 'd700cba5c72d4d343d13eab0b4df2731a1ac0237',
	MOBILE: 'd700cba5c72d4d343d13eab0b4df2731a1ac0237',
};

export const SEGMENT_KEY_PROD = {
	DESKTOP: '22VSmJQ83ckLkzb39QskR1kgODEbL2F4',
	MOBILE: 'zKmqHMwnNZLRsE32CNRhXs4n8MekaJq7',
};
export const SEGMENT_KEY_DEV = {
	DESKTOP: '2SYheF48Bh6cTEOK51NDqIcwffCRdjAf',
	MOBILE: 't837OGeDO76XycwS731i235KwT82adWM',
};

export const FULLSTORY_KEY = {
	DESKTOP: '243H9',
	MOBILE: '2475E',
};

export const GCLOUD_KEY = {
	PROD: 'AIzaSyASJdYx_PaF1NYURepT0FuEgqJIgy0wt30',
	TEST: 'AIzaSyAOiMzGkoNkmH9nBDyXxBi_HMEcVQEDyAI',
	DEV: 'AIzaSyBmvsC5WXgrpLMSYDt7VCF1IiIKpUQS818',
};

export const PAPERTRAIL_CONFIG = {
	PAPER_TRAIL_HOST: 'logs5.papertrailapp.com',
	PAPER_TRAIL_PORT: 35776,
};
export const BANNER_NON_CITY_KEY = 'NON_CITY_SPECIFIC';

export const BANNER_IMAGE_URLS = [
	'https://cdn-imgix-open.headout.com/flaps/non-city-specific/desktop/experience-desktop.png',
	'https://cdn-imgix-open.headout.com/desktop-flaps/cashback-01.jpg',
	'https://cdn-imgix-open.headout.com/desktop-flaps/about-01-01.jpg',
];

export const BANNER_IMAGE_URLS_MOBILE = [
	'https://cdn-imgix-open.headout.com/flaps/non-city-specific/android/about-02-android.jpg',
	'https://cdn-imgix-open.headout.com/flaps/non-city-specific/android/cashback-android.jpg',
	'https://cdn-imgix-open.headout.com/flaps/non-city-specific/android/about-01-android.jpg',
];

export const COOKIE = {
	GOOGLE_TRANSLATE: 'googtrans',
	CURRENT_CITY_CODE: 'currentCityCode',
	CURRENT_CURRENCY: 'currentCurrency',
	LOCATION_CURRENCY: 'locationCurrency',
	IS_LOGGED_IN: 'is-logged-in',
	CONCIERGE_USER_TOKEN: 'user.token',
	USER_PROFILE_TYPE: 'user-profile-type',
	SANDBOX_ID: 'h-sid',
	IS_DISPLAY_TRAFFIC: 'isDisplayTraffic',
	LOCATION_POPUP: 'locationPopup',
	CONTENT_LANG: 'content_lang',
	JPN_SESSION_ID: 'jet-privilege-number',
	USER_AGENT: 'user-agent',
};

export const HEADER = {
	SANDBOX_ID: 'X-H-SID',
	BACKEND_EXPERIMENT: 'SERVER-EXP',
};
export const SESSION_TIME = {
	START_TIME: 'start_time',
	LAST_UPDATE_TIME: 'last_update_time',
};

export const MOBILE_SITE = 'mobile-site';

export const APPBOY_KEY_PROD = {
	DESKTOP: 'dc39fec0-c8e2-4929-94d4-1fd5c633b322',
	MOBILE: 'c02d7c29-2301-47b4-b0d2-5aef1bc50fbd',
};
export const APPBOY_KEY_DEV = {
	DESKTOP: '146d7e42-1164-4a2c-9334-486af8c5dfed',
	MOBILE: 'dbc4eaa1-ac12-46f5-ab47-6471f39b78b9',
};

export const FEEFO_KEY = '07c36e8a-dad3-40ab-886f-78ead35cd87e';

export const APPBOY_PERMISSION_PRIMER_KEY = 'push-primer';

export const CHAT_POPUP_SHOWN = 'chat-popup-shown';

export const SEO_META_DESC =
	'✔ Best Price Guaranteed ✔ Last-minute deals ✔ User reviews ✔ Hassle-free booking process ✔ 24x7 Customer Support';

export const HASOFFER_TRANSACTION_ID_KEY = 'transaction_id';
export const HASOFFER_OFFER_ID_KEY = 'offer_id';
export const HASOFFER_TRANSACTION_ID_COOKIE_KEY = 'hasoffer_transaction_id';
export const HASOFFER_OFFER_ID_COOKIE_KEY = 'hasoffer_offer_id';

export const CITY_CODES = {
	NEW_YORK: 'NEW_YORK',
	DUBAI: 'DUBAI',
	SINGAPORE: 'SINGAPORE',
	ABU_DHABI: 'ABU_DHABI',
	LAS_VEGAS: 'LAS_VEGAS',
	PARIS: 'PARIS',
	LONDON: 'LONDON',
	ROME: 'ROME',
	SAN_FRANCISCO: 'SAN_FRANCISCO',
	AMSTERDAM: 'AMSTERDAM',
};

export const CITY_NAMES = {
	NEW_YORK: 'New York',
	DUBAI: 'Dubai',
	ABU_DHABI: 'Abu Dhabi',
	SAN_FRANCISCO: 'San Francisco',
	LAS_VEGAS: 'Las Vegas',
	ROME: 'Rome',
	LONDON: 'London',
	PARIS: 'Paris',
	AMSTERDAM: 'Amsterdam',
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
		link: '//blog.headout.com/',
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

export const INVENTORY_ALERT = {
	ALERT_HEADER: 'Alert me when this is live',
	ALERT_CONTENT:
		'Sorry! You’ll be the first to know when the tickets are available soon.',
	BUTTON_TEXT: 'CREATE AN ALERT',
	BUTTON_COLOR: '#24a1b2',
};

export const PRICE_ALERT = {
	ALERT_HEADER: 'Notify me when price drops',
	ALERT_CONTENT:
		'Drop in your email below and we will notify you when the prices drops.',
	BUTTON_TEXT: 'Notify me',
	BUTTON_COLOR: '#24a1b2',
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

/* @deprecated */
export const SORT_TYPE = {
	PRICE: 'PRICE',
	POPULARITY: 'POPULARITY',
};

/* @deprecated */
export const SORT_ORDER = {
	ASC: 'ASC',
	DESC: 'DESC',
};

export const VENDOR_CODE = {
	LTD: 'London Theatre Direct',
};

export const FILTER_KEYS = [
	'filter-dates[]',
	'filter-times[]',
	'filter-price-low',
	'filter-price-high',
	'sort-type',
	'sort-order',
];

export const SESSION_COOKIE_NAME = 'session-id';
export const HSID_COOKIE_NAME = 'h-sid';

export const GMAPS_PARAMS = {
	v: '3.exp',
	key: 'AIzaSyASJdYx_PaF1NYURepT0FuEgqJIgy0wt30',
};

export const CHECKOUT_API_KEYS = {
	TEST: 'pk_test_ca85d9e8-fcca-49bf-bc0c-9022130ecb7f',
	PROD: {
		DEFAULT: 'pk_c122c5c8-8f6a-4dbb-b4a1-9af09214e4e9',
		UAE: 'pk_69b49477-a158-4c63-b7ad-e3c99327bb2b',
	},
};

export const STRIPE_API_KEYS = {
	TEST: 'pk_test_WjJ4W6hJSqRykL7ab9X03siy',
	PROD: 'pk_live_1487WfnvYbjiOVa0wyuWxhpb',
};

export const SIFT_JS_KEYS = {
	TEST: '263038aa45',
	PROD: 'e6f5f84411',
};

export const PAYMENT_GATEWAYS = {
	STRIPE: 'STRIPE',
	CHECKOUT: { DEFAULT: 'CHECKOUT_DEFAULT', UAE: 'CHECKOUT_UAE' },
};

export const PAYMENT_METHOD = {
	CARD: 'CARD',
	APPLE_PAY: 'APPLE_PAY',
};

export const CURRENCY_CONVERSION_CODES = [
	'USD',
	'AED',
	'EUR',
	'GBP',
	'ISK',
	'SGD',
	'HKD',
	'INR',
	'AUD',
	'CAD',
	'NZD',
	'CNY',
	'KRW',
	'CHF',
	'JPY',
	'THB',
];

export const ACTIVE_LANGUAGE_CODES = [
	'en',
	'fr',
	'de',
	'it',
	'es',
	'pt',
	'nl',
	'zh',
];

export const DISNEY_SHOWS_PRODUCT_IDS = [2832, 3023];

export const CALENDAR = {
	GOOGLE: 'GOOGLE',
	OUTLOOK: 'OUTLOOK',
	ICAL: 'ICAL',
};

export const BACKEND_EXPERIMENT_COOKIE_NAME = 'server_exp';

export const FREE_GEOIP_ENDPOINT = '//freegeoip.net/json/';

export const GEOLOCATION_PROVIDERS = {
	CALIPSO: 'calipso',
	FREE_GEOIP: 'free_geoip',
};

export const EMAIL_CAPTURE_FORM_SHOWN = 'email_capture_form_shown_v1';
export const EMAIL_CAPTURE_SHOW_DELAY = 3000;
export const TIMER_INFO_EXPERIMENT = 'TIMER_INFO_EXPERIMENT';
export const EXIT_INTENT_EXPERIMENT_KEY = 'exit_intent_shown_v1';

export const REFERRAL_LOGIN = 'REFERRAL_LOGIN';

export const INVENTORY_STRUCTURE = {
	SD_SV_ST: 'SD_SV_ST',
	SD_SV_MT: 'SD_SV_MT',
	SD_MV_ST: 'SD_MV_ST',
	SD_MV_MT: 'SD_MV_MT',
	MD_SV_ST: 'MD_SV_ST',
	MD_SV_MT: 'MD_SV_MT',
	MD_MV_ST: 'MD_MV_ST',
	MD_MV_MT: 'MD_MV_MT',
	UNAVAILABLE: 'Unavailable',
};

export const PRESS_LOGOS_IMAGE =
	'//cdn-s3-open.headout.com/checkout-screen/press-logos-1.png';

export const FLEXIBLE_START_TIME = 'FLEXIBLE_START_TIME';

export const THUNK_ERROR_TYPES = {
	CHECKOUT_PAGE: 'checkout',
	VARIANT_PAGE: 'variantSelection',
};

export const THUNK_ERROR_CODES = {
	INVALID_CARD_DETAILS: 'CHECKOUT_TOKEN_CREATION',
	INVENTORY_EXPIRED: 'INVENTORY_EXPIRED',
};

export const SURVEY = {
	CHECKOUT_EXIT: 'checkoutPageHighIntent',
};

export const GIFT_CARD_CURRENCY_ARRAY = [
	{
		value: 'USD',
		symbol: '$',
	},
	{
		value: 'AED',
		symbol: '',
	},
	{
		value: 'EUR',
		symbol: '€',
	},
	{
		value: 'GBP',
		symbol: '£',
	},
];

export const READ_MORE_BOX_MAX_HEIGHT = '4000px';

export const SALES_TRACKER_ID = 'xKAt5wZBBFuxqR7H2oMHEdeZksNqY2VL';

export const CUSTOM_LANDING_PAGE_CATEGORIES = {
	BURJ_KHALIFA: '158',
	FERRARI_WORLD: '293',
	NIGHT_SAFARI: '522',
	SKI_DUBAI: '295',
};

export const SELECT_SEATS_IMAGE =
	'https://cdn-s3-open.headout.com/seatmap/select-illustration@3x.png';

export const UserProfileTypes = {
	CUSTOMER: 'CUSTOMER',
	AFFILIATE: 'AFFILIATE',
	ANONYMOUS: 'ANONYMOUS',
};

export const CITIES_EXCLUDED_FROM_VIEWING_TICKETS = [
	CITY_CODES.DUBAI,
	CITY_CODES.SINGAPORE,
];

export const PREFIX_TOGGLE_CLASS = 'prefix-hidden';

export const MICROAUTH_STATUS = {
	PENDING: 'PENDING',
	VERIFIED: 'VERIFIED',
	FAILED: 'FAILED',
	INVALID: 'INVALID',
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

export const VARIANT_FLOW_TYPE = {
	MULTI_VARIANT_FLOW: 'multi variant flow',
	SINGLE_VARIANT_FLOW: 'single variant flow',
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
	ACTION: 'ACTION',
	FORM: 'FORM',
};

export const BANNER_DISPLAY_SIZE = {
	PARTIAL: 'PARTIAL',
	FULL: 'FULL',
	TOP: 'TOP',
	BOTTOM: 'BOTTOM',
};

export const LOGIN_TYPE = {
	FACEBOOK: 'facebook',
	GOOGLE: 'google',
	EMAIL: 'email',
};

export const GOOGLE_AUTH_CLIENT_ID =
	'519261007287-b6lj2ppf2r8gk8cnd7bt23d8t1jkro11.apps.googleusercontent.com';

export const LOGIN_EVENT = {
	ATTEMPTED: 'Login Attempted',
	SUCCESSFUL: 'Login Successful',
	FAILED: 'Login Failed',
};

export const ORDER_STATUS_API_POLLING_INTERVAL = 5000;

export const WEBENGAGE_LICENSE_CODE = {
	PROD: '~c2ab2dd0',
	STAGING: '76ab0dc',
};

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

export const IP_INFO_TOKEN = '108f1155413636';

export const FLAGS_IMAGE =
	'https://cdn-imgix-open.headout.com/flags/flags@2x.png';

export const CARD_BIN_LENGTH = 6;

export const PAX_QUERY_PREFIX = 'pax.';

export const USER_STATUS_WHILE_BOOKING = {
	LOGGED_IN: 'LOGGED_IN',
	NOT_LOGGED_IN: 'NOT_LOGGED_IN',
};

export const MAX_LENGTH_FOR_PHONE_NUMBER = 18;

export const HEADOUT_SUPPORT_LINE = '+1 347-897-0100';

export const CUSTOM_DIMENSIONS_KEYS = {
	SIGNED_IN: 'signedIn',
	HSID: 'h-sid',
	CITY: 'city',
	CURRENT_CITY_CODE: 'currentCityCode',
	LANGUAGE: 'language',
	LAST_VISITED_CATEGORY_ID: 'lastVisitedCategoryID',
	LAST_VISITED_CATEGORY_NAME: 'lastVisitedCategoryName',
	PRIMARY_CATEGORY_ID: 'primaryCategoryID',
	PRIMARY_CATEGORY_NAME: 'primaryCategoryName',
	PAGE_TYPE: 'pageType',
	PAGE_ID: 'pageID',
	CURRENCY: 'currency',
	PRODUCT_NAME: 'productName',
	USER_WALLET_CREDITS: 'userWalletCredits',
	CART_VALUE: 'cartValue',
	EXPERIENCE_PRICE: 'experiencePrice',
	TOP_PRODUCT_IDS: 'top10Products',
	TRAFFIC_ORIGIN_COUNTRY: 'trafficOriginCountry',
	CARD_ORIGIN_COUNTRY: 'cardOriginCountry',
};

export const LOCAL_STORAGE_VALID_RESPONSE_KEY = 'aq-valid-status';

export const PERSONA = {
	TOURIST: 'tourist',
	LOCAL: 'local',
};

export const NONE_OF_ABOVE_CITY_OPTIONS = 'Other ...';

export const SEARCH_LOCATION = {
	TOP: 'top',
	MID: 'mid',
	TAB: 'tab',
};

export const SEARCH_EVENT = {
	SEARCH_INITIATED: 'Search Initiated',
	SEARCH_RESULTS_VIEWED: 'Search Results Viewed',
	SEARCH_RESULTS_CLICKED: 'Search Results Clicked',
};

export const SEARCH_ENTITY_TYPE = {
	CATEGORY: 'category',
	EXPERIENCE: 'experience',
};

export const APPLIED_PROMO_CODE = 'appliedCouponCode';

export const PAYMENT_FAILURE_MESSAGE = 'Payment Verification Failed';

export const AMPLITUDE_KEY = {
	PROD: 'b85ab528e443294e83c98f9f1915c23b',
	TEST: 'b85ab528e443294e83c98f9f1915c23b',
	DEV: 'b85ab528e443294e83c98f9f1915c23b',
};

export const INVALID_PHONE_NUMBER_ERROR = 'Invalid Phone Number Error';
