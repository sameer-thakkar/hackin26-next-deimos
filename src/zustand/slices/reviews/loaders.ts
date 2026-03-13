import { fetchReviewsByCollection } from 'Services/review/fetchReviewsByCollection';
import { generateCollectionReviewKey } from 'Zustand/slices/reviewList/utils';
import type { TStateCreator } from 'Zustand/type';

import type { TReviewsLoaders } from './types';

export const reviewsStoreLoaders: TStateCreator<TReviewsLoaders> = (
	_,
	get,
) => ({
	loadReviewsByCollection: async ({
		collectionId,
		language,
		secondaryCity,
		limit,
		offset,
	}) => {
		try {
			const data = await fetchReviewsByCollection({
				collectionId,
				language,
				secondaryCity,
				limit,
				offset,
			});

			const { result } = data;
			const { reviews } = result ?? {};

			const { addReviewList, setReviewsDataLoaded } = get();

			if (reviews?.items) {
				// addReviewList handles both adding to reviews store and reviewList
				const reviewListKey = generateCollectionReviewKey(collectionId);
				addReviewList(reviewListKey, reviews.items);
			}

			setReviewsDataLoaded(collectionId, true);
			return data;
		} catch (err) {
			const { setReviewsDataLoaded } = get();
			setReviewsDataLoaded(collectionId, true);
			throw err;
		}
	},
});
