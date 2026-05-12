import type { TIntlAdapter } from 'I18n/types';

import { REVIEWS } from './constants';

export const getReviewsStrings = (intl: TIntlAdapter) => ({
	REVIEWS_SECTION: intl.getMessage<Record<string, string>>('REVIEWS_SECTION'),
	REVIEW_LOC: intl.getMessage<Record<string, string>>('REVIEW_LOC'),
	READ_MORE: intl.t('READ_MORE'),
	X_MORE: intl.t('REVIEWS_SECTION.X_MORE'),
	SHOW_ORIGINAL: intl.t('REVIEWS_SECTION.SHOW_ORIGINAL'),
	SHOW_TRANSLATION: intl.t('REVIEWS_SECTION.SHOW_TRANSLATION'),
	REVIEW_CARD: {
		MODAL_TITLE: intl.t('REVIEWS_SECTION.REVIEW_CARD_MODAL_TITLE'),
		VERIFIED_PARTNER_REVIEW: intl.t('REVIEWS_SECTION.VERIFIED_REVIEW'),
		VERIFIED_BOOKING: intl.t('REVIEWS_SECTION.TRUST_VB_TAG'),
		X_MORE: intl.t('REVIEWS_SECTION.X_MORE'),
		READ_MORE: intl.t('READ_MORE'),
		READ_LESS: intl.t('REVIEWS_SECTION.READ_LESS'),
		REVIEW_LOC: intl.getMessage<Record<string, string>>('REVIEW_LOC'),
	},
	formatString: intl.formatString,
});

export const getLocalisedReviews = (intl: TIntlAdapter) => {
	const personas = intl.getMessage<Record<string, string>>(
		'REVIEWS_SECTION.REVIEW_PERSONAS',
	);
	const reviewTranslations = intl.getMessage<Record<string, string>>(
		'GUARANTEE_PAGE.REVIEWS',
	);
	return REVIEWS.map(review => ({
		...review,
		content: reviewTranslations?.[`REVIEW_${review.id}`] ?? review.content,
		personaLabel: {
			...review.personaLabel,
			localisedLabel: personas
				? personas[
						review.personaLabel
							.reviewPersonaLabel as keyof typeof personas
				  ] || review.personaLabel.localisedLabel
				: review.personaLabel.localisedLabel,
		},
	}));
};
