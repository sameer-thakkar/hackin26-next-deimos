import { fetchGlobalReviews } from 'Services/review/fetchGlobalReviews';
import type { TReview } from 'Zustand/entityTypes/review';
import type { TStateCreator } from 'Zustand/type';

import type { TReviewListLoaders } from './types';
import { generateGlobalReviewKey } from './utils';

export const reviewListStoreLoaders: TStateCreator<TReviewListLoaders> = (
	_set,
	get,
) => ({
	loadGlobalReviews: async (language: string, limit = 10) => {
		const listKey = generateGlobalReviewKey(language);
		try {
			const { result } = await fetchGlobalReviews({ limit, language });
			const reviews = (result?.reviews?.items ?? []) as TReview[];
			const { addReviewList } = get();
			addReviewList(listKey, reviews);
		} finally {
			const { setReviewsDataLoaded } = get();
			setReviewsDataLoaded(listKey, true);
		}
	},
});
