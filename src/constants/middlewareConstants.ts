/**
 * Edge / middleware–safe constants: no `translatedConstants` → no i18n / Redux graph.
 * `middleware.ts` imports `middlewareRedirects` which must not pull `Constants/constants`
 * (that module loads translated copy + intlAdapter → configureStore).
 */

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
	PAYMENT_VERIFICATION: 'payment-verification',
	/* SEPARATED-ROUTES */
	RECOMMENDATIONS: 'recommendations',
	PAYMENT: 'payment',
	MANAGE_BOOKING: 'manage-booking',
};

export const POST_CHECKOUT_STAGES = [
	BOOKING_FLOW_STAGE.CONFIRMATION,
	BOOKING_FLOW_STAGE.PAYMENT_VERIFICATION,
];

export const TGID_INDEPENDENT_BOOKING_FLOW_STAGES = [
	BOOKING_FLOW_STAGE.RECOMMENDATIONS,
	BOOKING_FLOW_STAGE.CHECKOUT,
];

export const BOOKING_FLOW_TOP_LEVEL_ROUTES = [
	'book',
	BOOKING_FLOW_STAGE.PAYMENT,
	...POST_CHECKOUT_STAGES,
];

export const NON_LOCALIZED_ROUTE_PREFIXES = [
	'affiliates',
	'alts-cancel',
	'audio-guide',
	'cancellation-policy',
	'categories',
	'choose-alternative',
	'cities',
	'collections',
	'company-details',
	'creators-campaign',
	'credits-policy',
	'dex-pn',
	'feedback',
	'guarantee',
	'places-to-visit',
	'prior-privacy-policy',
	'prior-terms-of-use',
	'privacy-policy',
	'raffels',
	'search',
	'student-and-graduate-discount',
	'supply-partner',
	'terms-of-use',
	'terms-of-use-uk-theatre',
	'tours',
	...BOOKING_FLOW_TOP_LEVEL_ROUTES,
	...TGID_INDEPENDENT_BOOKING_FLOW_STAGES,
];

export const SEO_INDEXABLE_LANGUAGE_CODES = [
	'en',
	'fr',
	'de',
	'it',
	'es',
	'pt',
	'nl',
	'pl',
	'ru',
];

export const SEO_NON_INDEXABLE_LANGUAGE_CODES = [
	'ja',
	'ko',
	'zh-hans',
	// 'zh-hant',
	'ar',
	'id',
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

export const DEFAULT_LANGUAGE_CODE = 'en';

/**
 * First URL segments that must not receive a leading locale from cookie,
 * browser language, or `languageCode` query.
 *
 * Includes:
 * - External CMS/careers/blog proxies (e.g. `about-us`, `careers`, `newsroom`)
 * - Internal routes whose handlers or rewrites only match unprefixed paths
 *   (e.g. `login` — `/login/token/` rewrites to `/api/login/token`; prefixing
 *   `/fr/login/token/` skips that rewrite and 404s)
 */
export const LOCALE_INJECTION_EXEMPT_PATH_PREFIXES = [
	'about-us',
	'blog',
	'careers',
	'dex-pn',
	'feapi',
	'headout-reviews',
	'hsid-provider.html',
	'login',
	'newsroom',
] as const;

export const LANGUAGE_COOKIE = {
	CONTENT_LANG: 'content_lang',
	GOOGLE_TRANSLATE: 'googtrans',
};

/** Subset of `Constants/constants` QUERY_PARAM used by middleware redirects only. */
export const QUERY_PARAM = {
	LANGUAGE_CODE: 'languageCode',
	AFFILIATE_CODE: 'affiliate_code',
};

export const BARCELONA_PASS_URL = 'https://www.barcelonapass.com/';
