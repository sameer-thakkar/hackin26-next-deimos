export const APP_ROUTES = {
	PRIVACY_POLICY: '/privacy-policy',
	RESCHEDULE_FLOW: '/choose-alternative/',
	SUPPLY_PARTNER: 'supply-partner',
	FEEDBACK: '/feedback',
	DEX_PN: '/dex-pn',
	GUARANTEE: '/guarantee',
	AUDIO_GUIDE_DEEPLINK: '/audio-guide/deeplink',
	AUDIO_GUIDE: '/audio-guide',
	TOUR: '/tour',
	COLLECTION: '/collection',
	VOUCHER: '/voucher',
	TTD: '-ttd-',
	TTD_LANDING: '/ttd/',
	SEARCH: '/search',
} as const;

export const APP_DURATION_MS = {
	ONE_HOUR: 60 * 60 * 1000,
	THIRTY_DAYS: 30 * 24 * 60 * 60 * 1000,
} as const;

export const APP_SERVER_BOOTSTRAP_SPANS = {
	INIT_COOKIES: 'init_cookies',
	PARALLEL_FETCHES_AND_LOCALIZATION:
		'parallel_api_fetches_and_localization_label_init',
} as const;
