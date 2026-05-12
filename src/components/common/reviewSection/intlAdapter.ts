import type { TReviewsSectionLabels } from '@headout/espeon/components/ReviewsSection';

import type { TIntlAdapter } from 'I18n/types';

export type TReviewCardStrings = TReviewsSectionLabels['REVIEW_CARD'] &
	Pick<TReviewsSectionLabels, 'formatString'>;

export const getReviewsSectionLabels = (
	intl: TIntlAdapter,
): TReviewsSectionLabels => ({
	formatString: intl.formatString,
	RATINGS_DISPLAY: {
		REVIEWS_COUNT: intl.getTemplate('REVIEW_COUNT'),
	},
	TRUST_OVERLAY: {
		QUESTION_TEXT: intl.t('TRUST_TOOLTIP_HEADER'),
		CONTENT: intl.t('TRUST_TOOLTIP_CONTENT'),
	},
	AGGREGATE_COUNTRIES: {
		CONTENT: intl.getTemplate('PPRS_AGGREGATED_COUNTRIES'),
	},
	GUEST_SNAPSHOTS: {
		TITLE: intl.t('TRAVELER_MEDIA'),
	},
	REVIEW_STACK: {
		TITLE: intl.t('REVIEWS_SECTION.REVIEW_SECTION_HEADER'),
		REVIEW_FILTERS: {
			SORTING: {
				MOST_RELEVANT: intl.t('REVIEWS_SECTION.SORTING.MOST_RELEVANT'),
				MOST_RECENT: intl.t('REVIEWS_SECTION.SORTING.MOST_RECENT'),
				SORT_BY: intl.t('REVIEWS_SECTION.SORTING.SORT_BY'),
			},
			FILTERING: {
				GREATER_THAN_4: intl.t(
					'REVIEWS_SECTION.FILTERING.GREATER_THAN_4',
				),
				EQUAL_TO_3: intl.t('REVIEWS_SECTION.FILTERING.EQUAL_TO_3'),
				LESS_THAN_3: intl.t('REVIEWS_SECTION.FILTERING.LESS_THAN_3'),
				WITH_IMAGES: intl.t('REVIEWS_SECTION.FILTERING.WITH_IMAGES'),
			},
		},
		EMPTY_STATE: {
			SUB_HEADING: intl.t('REVIEWS_SECTION.EMPTY_STATE.SUB_HEADING'),
			CTA: intl.t('REVIEWS_SECTION.EMPTY_STATE.CTA'),
		},
	},
	REVIEW_CARD: {
		MODAL_TITLE: intl.t('REVIEWS_SECTION.REVIEW_CARD_MODAL_TITLE'),
		VERIFIED_PARTNER_REVIEW: intl.t('REVIEWS_SECTION.VERIFIED_REVIEW'),
		VERIFIED_BOOKING: intl.t('REVIEWS_SECTION.TRUST_VB_TAG'),
		PARTNER_VERIFIED_TOOLTIP_TITLE: intl.t(
			'REVIEWS_SECTION.PARTNER_VERIFIED_TOOLTIP_TITLE',
		),
		PARTNER_VERIFIED_TOOLTIP_CONTENT: intl.t(
			'REVIEWS_SECTION.PARTNER_VERIFIED_TOOLTIP_CONTENT',
		),
		X_MORE: intl.getTemplate('PARTNER_INFO.X_MORE'),
		READ_MORE: intl.t('READ_MORE'),
		READ_LESS: intl.t('SEE_LESS'),
		REVIEW_LOC: {
			VIEW_ORIGINAL: intl.getTemplate('REVIEW_LOC.VIEW_ORIGINAL'),
			VIEW_ORIGINAL_NO_LANG: intl.t('REVIEW_LOC.VIEW_ORIGINAL_NO_LANG'),
			TRANSLATE: intl.getTemplate('REVIEW_LOC.TRANSLATE'),
			LANGUAGES: intl.getMessage<Record<string, string>>(
				'REVIEW_LOC.LANGUAGES',
			),
		},
	},
	SHOW_MORE_REVIEWS: intl.t('PPPR_SHOW_MORE_CTA'),
	SHOW_ALL_REVIEWS: intl.t('RP_SHOW_ALL_REVIEWS'),
	SHOW_REVIEWS_LOADING: intl.t('LOADING'),
});

export type TLegacyReviewsSectionStrings = {
	REVIEWS_SECTION: Record<string, string>;
	REVIEW_LOC: {
		VIEW_ORIGINAL: string;
		VIEW_ORIGINAL_NO_LANG: string;
		TRANSLATE: string;
		LANGUAGES: Record<string, string>;
	};
	formatString: TIntlAdapter['formatString'];
	X_MORE: string;
	REVIEW_CARD: {
		MODAL_TITLE: string;
		VERIFIED_PARTNER_REVIEW: string;
		VERIFIED_BOOKING: string;
		PARTNER_VERIFIED_TOOLTIP_TITLE: string;
		PARTNER_VERIFIED_TOOLTIP_CONTENT: string;
		X_MORE: string;
		READ_MORE: string;
		READ_LESS: string;
		REVIEW_LOC: {
			VIEW_ORIGINAL: string;
			VIEW_ORIGINAL_NO_LANG: string;
			TRANSLATE: string;
			LANGUAGES: Record<string, string>;
		};
	};
};

export const getReviewCardStrings = (
	intl: TIntlAdapter,
): TReviewCardStrings => ({
	formatString: intl.formatString,
	MODAL_TITLE: intl.t('REVIEWS_SECTION.REVIEW_CARD_MODAL_TITLE'),
	VERIFIED_PARTNER_REVIEW: intl.t('REVIEWS_SECTION.VERIFIED_REVIEW'),
	VERIFIED_BOOKING: intl.t('REVIEWS_SECTION.TRUST_VB_TAG'),
	PARTNER_VERIFIED_TOOLTIP_TITLE: intl.t(
		'REVIEWS_SECTION.PARTNER_VERIFIED_TOOLTIP_TITLE',
	),
	PARTNER_VERIFIED_TOOLTIP_CONTENT: intl.t(
		'REVIEWS_SECTION.PARTNER_VERIFIED_TOOLTIP_CONTENT',
	),
	X_MORE: intl.getTemplate('PARTNER_INFO.X_MORE'),
	READ_MORE: intl.t('READ_MORE'),
	READ_LESS: intl.t('SEE_LESS'),
	REVIEW_LOC: {
		VIEW_ORIGINAL: intl.getTemplate('REVIEW_LOC.VIEW_ORIGINAL'),
		VIEW_ORIGINAL_NO_LANG: intl.t('REVIEW_LOC.VIEW_ORIGINAL_NO_LANG'),
		TRANSLATE: intl.getTemplate('REVIEW_LOC.TRANSLATE'),
		LANGUAGES: intl.getMessage<Record<string, string>>(
			'REVIEW_LOC.LANGUAGES',
		),
	},
});

export const getLegacyReviewsSectionStrings = (
	intl: TIntlAdapter,
): TLegacyReviewsSectionStrings => ({
	REVIEWS_SECTION: intl.getMessage<Record<string, string>>('REVIEWS_SECTION'),
	REVIEW_LOC: {
		VIEW_ORIGINAL: intl.getTemplate('REVIEW_LOC.VIEW_ORIGINAL'),
		VIEW_ORIGINAL_NO_LANG: intl.t('REVIEW_LOC.VIEW_ORIGINAL_NO_LANG'),
		TRANSLATE: intl.getTemplate('REVIEW_LOC.TRANSLATE'),
		LANGUAGES: intl.getMessage<Record<string, string>>(
			'REVIEW_LOC.LANGUAGES',
		),
	},
	formatString: intl.formatString,
	X_MORE: intl.getTemplate('ITINERARY.MORE'),
	REVIEW_CARD: getReviewCardStrings(intl),
});
