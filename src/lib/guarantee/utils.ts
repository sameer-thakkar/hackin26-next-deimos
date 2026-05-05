import type { TReview } from '@headout/espeon/types';

import { strings } from 'Constants/strings';

import { REVIEWS } from './constants';

export const getReviewsStrings = () => ({
	REVIEWS_SECTION: strings.REVIEWS_SECTION,
	REVIEW_LOC: strings.REVIEW_LOC,
	READ_MORE: strings.READ_MORE,
	X_MORE: strings.REVIEWS_SECTION?.X_MORE,
	SHOW_ORIGINAL: strings.REVIEWS_SECTION?.SHOW_ORIGINAL,
	SHOW_TRANSLATION: strings.REVIEWS_SECTION?.SHOW_TRANSLATION,
	REVIEW_CARD: {
		MODAL_TITLE: strings.REVIEWS_SECTION?.REVIEW_CARD_MODAL_TITLE,
		VERIFIED_PARTNER_REVIEW: strings.REVIEWS_SECTION?.VERIFIED_REVIEW,
		VERIFIED_BOOKING: strings.REVIEWS_SECTION?.TRUST_VB_TAG,
		X_MORE: strings.REVIEWS_SECTION?.X_MORE,
		READ_MORE: strings.READ_MORE,
		READ_LESS: strings.REVIEWS_SECTION?.READ_LESS,
		REVIEW_LOC: strings.REVIEW_LOC,
	},
	formatString: strings.formatString.bind(strings),
});

export const getLocalisedReviews = (): TReview[] => {
	const personas = strings.REVIEWS_SECTION?.REVIEW_PERSONAS;
	const reviewTranslations = strings.GUARANTEE_PAGE?.REVIEWS as Record<
		string,
		string
	>;
	return REVIEWS.map(review => ({
		...review,
		reviewTime: review.reviewTime ?? '',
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
