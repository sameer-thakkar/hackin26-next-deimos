import {
	getAboutPoiSectionHeading,
	getAboutPoiSectionStrings,
} from 'Containers/common/collectionsPage/components/aboutPoiSection/intlAdapter';
import { getProductDetailsSwipeSheetLabels } from 'Containers/mobile/collectionsPage/components/ProductDetailsSwipeSheet/intlAdapter';

import {
	getLegacyReviewsSectionStrings,
	getReviewCardStrings,
	getReviewsSectionLabels,
} from 'Components/common/reviewSection/intlAdapter';

import { getGuaranteeTemplateStrings } from 'Utils/guaranteeIntlUtils';

import { createIntlAdapter } from './createIntlAdapter';
import type { TIntlAdapter, TIntlMessages } from './types';

const messages: TIntlMessages = {
	FROM: 'From',
	OFF_PERCENT: '{0}% off',
	GET_CASHBACK: 'Get cashback',
	CLOSE: 'Close',
	CBB_CHECK_AVAIL: 'Check availability',
	LOADING: 'Loading',
	TRUST_TOOLTIP_HEADER: 'Why these reviews matter',
	TRUST_TOOLTIP_CONTENT: 'Reviews from verified guests',
	TRAVELER_MEDIA: 'Traveler photos',
	REVIEW_COUNT: '{0} reviews',
	PPRS_AGGREGATED_COUNTRIES: '{0} reviews from {1}',
	READ_MORE: 'Read more',
	SEE_LESS: 'See less',
	PPPR_SHOW_MORE_CTA: 'Show more reviews',
	RP_SHOW_ALL_REVIEWS: 'Show all reviews',
	PARTNER_INFO: {
		X_MORE: '+{0} more',
	},
	ITINERARY: {
		MORE: '+{0} more',
	},
	REVIEW_LOC: {
		TRANSLATE: 'Translate from {0}',
		VIEW_ORIGINAL: 'View original in {0}',
		VIEW_ORIGINAL_NO_LANG: 'View original',
		LANGUAGES: {
			EN: 'English',
			FR: 'French',
		},
	},
	REVIEWS_SECTION: {
		GLOBAL_SECTION_HEADING: 'Millions love Headout',
		SEE_MORE_BUTTON_TEXT: 'See more reviews',
		SECTION_HEADING: 'Happy travelers',
		ALL_PHOTOS: 'All photos',
		REVIEW_SECTION_HEADER: 'Guest reviews',
		SORTING: {
			MOST_RELEVANT: 'Most relevant',
			MOST_RECENT: 'Most recent',
			SORT_BY: 'Sort by',
		},
		FILTERING: {
			GREATER_THAN_4: '4 stars & above',
			EQUAL_TO_3: '3 stars',
			LESS_THAN_3: 'Less than 3 stars',
			WITH_IMAGES: 'With images',
		},
		EMPTY_STATE: {
			SUB_HEADING: 'No reviews yet',
			CTA: 'See all experiences',
		},
		REVIEW_CARD_MODAL_TITLE: 'All reviews',
		VERIFIED_REVIEW: 'Verified review',
		TRUST_VB_TAG: 'Verified booking',
	},
	COLLECTIONS_PAGE: {
		COMPARISON_TABLE: {
			MORE_DETAILS: 'More details',
		},
	},
	GUARANTEE_PAGE: {
		HERO: {
			PRIMARY_HEADING: 'Book with confidence',
			SCROLL_TO_VIEW: 'Scroll to view',
			PROMO_TITLE: 'Our guarantee',
			PROMO_DESCRIPTION: 'Plans change, we get it',
		},
		CARDS: [
			{
				TITLE_PREFIX: 'Flexible ',
				TITLE_HIGHLIGHT: 'cancellation',
				TITLE_SUFFIX: '',
				POINTS: ['Cancel when eligible'],
			},
		],
		FAQ: {
			TITLE: 'FAQs',
			ITEMS: [
				{
					ID: 'faq-1',
					QUESTION: 'Can I cancel?',
					ANSWER: 'Yes, if your ticket allows it.',
					DEFAULT_EXPANDED: false,
				},
			],
		},
	},
	ABOUT_POI_NAME: 'About {0}',
	GREAT_FOR: 'Great for',
	ADDRESS: 'Address',
	ALSO_KNOWN_AS: 'Also known as',
	YEAR_OPENED: 'Year opened',
	FOUNDED_BY: 'Founded by',
	VISITORS_PER_YEAR: 'Visitors per year',
	EXPECTED_WAIT_TIME_STANDARD: 'Expected wait time',
	UNESCO_STATUS: 'UNESCO status',
	ARCHITECTURE_STYLE: 'Architecture style',
	PEAK_OFF_PEAK_WAIT_TIME: 'Peak vs off-peak wait time',
};

const createTestIntlAdapter = (): TIntlAdapter =>
	createIntlAdapter(
		messages as unknown as TIntlMessages,
	) as unknown as TIntlAdapter;

describe('component-local intl adapters', () => {
	it('builds reviews section labels with preserved legacy templates', () => {
		const labels = getReviewsSectionLabels(createTestIntlAdapter());

		expect(labels.REVIEW_STACK.TITLE).toBe('Guest reviews');
		expect(labels.REVIEW_CARD.REVIEW_LOC.LANGUAGES.FR).toBe('French');
		expect(
			labels.formatString(labels.RATINGS_DISPLAY.REVIEWS_COUNT, '42'),
		).toBe('42 reviews');
		expect(labels.formatString(labels.REVIEW_CARD.X_MORE, '3')).toBe(
			'+3 more',
		);
	});

	it('builds legacy reviews section strings for object-shaped consumers', () => {
		const labels = getLegacyReviewsSectionStrings(createTestIntlAdapter());

		expect(labels.REVIEWS_SECTION.SECTION_HEADING).toBe('Happy travelers');
		expect(labels.REVIEWS_SECTION.ALL_PHOTOS).toBe('All photos');
		expect(
			labels.formatString(labels.REVIEW_LOC.VIEW_ORIGINAL, 'French'),
		).toBe('View original in French');
		expect(labels.REVIEW_CARD.REVIEW_LOC.LANGUAGES.FR).toBe('French');
		expect(labels.REVIEWS_SECTION.SEE_MORE_BUTTON_TEXT).toBe(
			'See more reviews',
		);
	});

	it('builds review card strings for direct review-card consumers', () => {
		const labels = getReviewCardStrings(createTestIntlAdapter());

		expect(labels.MODAL_TITLE).toBe('All reviews');
		expect(labels.READ_MORE).toBe('Read more');
		expect(labels.REVIEW_LOC.LANGUAGES.EN).toBe('English');
	});

	it('builds product details swipe sheet labels as plain strings', () => {
		const labels = getProductDetailsSwipeSheetLabels(
			createTestIntlAdapter(),
		);

		expect(labels.pricing.from).toBe('From');
		expect(labels.highlightsMoreDetails).toBe('More details');
		expect(labels.mainCta).toBe('Check availability');
	});

	it('returns a guarantee template strings object without legacy imports', () => {
		const intl = createTestIntlAdapter();
		const labels = getGuaranteeTemplateStrings({
			messages: {
				GUARANTEE_PAGE: intl.getMessage('GUARANTEE_PAGE'),
			} as TIntlMessages,
		});

		expect(labels.HERO.PRIMARY_HEADING).toBe('Book with confidence');
		expect(labels.HERO.PROMO_TITLE).toBe('Our guarantee');
		expect(labels.CARDS[0]?.TITLE_HIGHLIGHT).toBe('cancellation');
		expect(labels.FAQ.ITEMS[0]?.QUESTION).toBe('Can I cancel?');
	});

	it('builds about poi strings and heading for object-shaped consumers', () => {
		const labels = getAboutPoiSectionStrings(createTestIntlAdapter());
		const heading = getAboutPoiSectionHeading(
			createTestIntlAdapter(),
			'Colosseum',
		);

		expect(heading).toBe('About Colosseum');
		expect(labels.greatForTitle).toBe('Great for');
		expect(labels.quickInfo.address).toBe('Address');
		expect(labels.peakOffPeakWaitTime).toBe('Peak vs off-peak wait time');
	});
});
