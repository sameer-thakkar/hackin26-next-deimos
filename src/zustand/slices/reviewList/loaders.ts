import { fetchGlobalReviews } from 'Services/review/fetchGlobalReviews';
import type { TReview } from 'Zustand/entityTypes/review';
import type { TStateCreator } from 'Zustand/type';

import type { TReviewListLoaders } from './types';

const GLOBAL_REVIEWS_KEY = 'global-reviews';

export const reviewListStoreLoaders: TStateCreator<TReviewListLoaders> = (
	_set,
	get,
) => ({
	loadGlobalReviews: async (language: string, limit = 10) => {
		const { result } = await fetchGlobalReviews({ limit, language });
		const reviews = (result?.reviews?.items ?? []) as TReview[];
		const { addReviewList } = get();
		addReviewList(GLOBAL_REVIEWS_KEY, reviews);
	},
});
