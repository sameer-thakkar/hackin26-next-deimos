import { ActionTypes } from 'Actions/actions';

interface requestCategoryFeedAction {
	type: typeof ActionTypes.REQUEST_CATEGORY_FEED;
	cityCode: string;
}

interface receiveCategoryFeedAction {
	type: typeof ActionTypes.RECEIVE_CATEGORY_FEED;
	categoryMap: object;
	url: string;
}

export type CategoryFeedActionTypes =
	| requestCategoryFeedAction
	| receiveCategoryFeedAction;
