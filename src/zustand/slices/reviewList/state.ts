import type { TStateCreator } from 'Zustand/type';

import type { TReviewList, TReviewListState } from './types';

export const reviewListStoreState: TStateCreator<TReviewListState> = () => ({
	reviewList: {} as TReviewList,
});
