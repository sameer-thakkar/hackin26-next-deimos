import {
	evaluatePinnedReviewStoreKey,
	getPinnedReviewsConfig,
	getReviewsFromStore,
} from 'Utils/reviewUtils';

import { ActionTypes } from 'Actions/actions';
import { reviewStore } from 'Reducers/review';

jest.mock('Utils/fetchWrapper', () => jest.fn());

const makePinnedReview = (content: string) => ({
	content,
	id: 1,
	nonCustomerName: 'Test User',
	rating: 5,
	reviewTime: 1710000000000,
	useTranslatedContent: false,
});

describe('reviewStore pinned reviews', () => {
	it('stores pinned reviews per language', () => {
		const tgId = '16990';
		const englishReview = makePinnedReview('Great exciting day');
		const italianReview = makePinnedReview(
			'Una giornata fantastica ed emozionante',
		);
		const displayConfig = {
			exposeLoadMore: true,
			exposePinnedReviews: true,
		};

		const stateWithEnglishReviews = reviewStore(undefined, {
			payload: {
				lang: 'en',
				result: {
					displayConfig,
					items: [englishReview],
				},
				tgId,
			},
			type: ActionTypes.RECEIVE_PINNED_REVIEWS_BY_TGID,
		} as any) as any;
		const stateWithItalianReviews = reviewStore(stateWithEnglishReviews, {
			payload: {
				lang: 'it',
				result: {
					displayConfig,
					items: [italianReview],
				},
				tgId,
			},
			type: ActionTypes.RECEIVE_PINNED_REVIEWS_BY_TGID,
		} as any) as any;
		const rootState = {
			reviewStore: stateWithItalianReviews,
		};

		expect(
			stateWithItalianReviews.byTgIdAndFilter[
				evaluatePinnedReviewStoreKey(tgId, 'en')
			],
		).toEqual([englishReview]);
		expect(
			getReviewsFromStore(stateWithItalianReviews, tgId, 'pinned', 'it'),
		).toEqual([italianReview]);
		expect(getPinnedReviewsConfig(rootState, tgId, 'it')).toEqual(
			displayConfig,
		);
	});

	it('does not reuse legacy pinned reviews for non-English languages', () => {
		const tgId = '16990';
		const legacyReview = makePinnedReview('Great exciting day');
		const legacyStore = {
			byTgIdAndFilter: {
				[`${tgId}-pinned`]: [legacyReview],
			},
		};

		expect(getReviewsFromStore(legacyStore, tgId, 'pinned', 'en')).toEqual([
			legacyReview,
		]);
		expect(
			getReviewsFromStore(legacyStore, tgId, 'pinned', 'it'),
		).toBeUndefined();
	});
});
