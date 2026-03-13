import type { TStateCreator } from 'Zustand/type';

import type { TReviewsSliceState } from './types';

export const reviewsStoreState: TStateCreator<TReviewsSliceState> = () => ({
	reviews: {},
	reviewsDataLoaded: {},
});
