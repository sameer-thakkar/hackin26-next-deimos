import type { ActionTypes } from 'Actions/actions';

interface requestCategoryFeedAction {
	type: typeof ActionTypes.REQUEST_CATEGORY_FEED;
	cityCode: string;
}

interface receiveCategoryFeedAction {
	type: typeof ActionTypes.RECEIVE_CATEGORY_SECTIONS;
	payload: object;
}

export type CategoryFeedActionTypes =
	| requestCategoryFeedAction
	| receiveCategoryFeedAction;
