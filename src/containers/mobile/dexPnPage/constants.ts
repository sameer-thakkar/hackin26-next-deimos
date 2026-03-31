// Fixed date so review timestamps remain consistent across renders and caches
const BASE_TIME = new Date('2026-03-15').getTime();

export const DEX_QUERY_PARAM_DEEPLINK_URL = 'dex_deeplink_url';
export const DEX_QUERY_PARAM_INVITE_CODE = 'dex_invite_code';

export const HARDCODED_REVIEWS = [
	{
		id: 1,
		nonCustomerName: 'Ekanban',
		rating: 5,
		content:
			'Loved this new style of audio guide which is like a personal guide with whom I can chat and ask questions.',
		reviewTime: BASE_TIME - 86400000 * 5,
		useTranslatedContent: false,
		nonCustomerCountryCode: 'IN',
		nonCustomerCountryName: 'India',
	},
	{
		id: 2,
		nonCustomerName: 'Marco R',
		rating: 5,
		content:
			'Absolutely loved Dex! The audio guide brought every corner of the venue to life. Highly recommend it.',
		reviewTime: BASE_TIME - 86400000 * 5,
		useTranslatedContent: false,
		nonCustomerCountryCode: 'IT',
		nonCustomerCountryName: 'Italy',
	},
	{
		id: 3,
		nonCustomerName: 'Sophie L',
		rating: 5,
		content:
			"The stories were so engaging, my kids couldn't stop listening. A wonderful addition to our visit!",
		reviewTime: BASE_TIME - 86400000 * 7,
		useTranslatedContent: false,
		nonCustomerCountryCode: 'FR',
		nonCustomerCountryName: 'France',
	},
	{
		id: 4,
		nonCustomerName: 'James T',
		rating: 4,
		content:
			'Great experience overall. The real-time Q&A feature was surprisingly helpful and made the tour interactive.',
		reviewTime: BASE_TIME - 86400000 * 10,
		useTranslatedContent: false,
		nonCustomerCountryCode: 'US',
		nonCustomerCountryName: 'United States',
	},
	{
		id: 5,
		nonCustomerName: 'Priya M',
		rating: 5,
		content:
			'Dex transformed a regular museum visit into an immersive journey. The character narrations were delightful!',
		reviewTime: BASE_TIME - 86400000 * 12,
		useTranslatedContent: false,
		nonCustomerCountryCode: 'IN',
		nonCustomerCountryName: 'India',
	},
];

export const CARD_WIDTH = 257;
export const CARD_GAP = 12;
export const CARD_STEP = CARD_WIDTH + CARD_GAP;
export const PAUSE_DURATION = 3000;
export const SLIDE_DURATION = 300;
export const REVIEW_COUNT = HARDCODED_REVIEWS.length;

export const DEX_RIVE_ANIMATION_SRC = '/static/rive/dex.riv';
