import type { ActionTypes } from 'Actions/actions';

interface requestBlogPostsAction {
	type: typeof ActionTypes.REQUEST_BLOG_POSTS;
	payload: object;
}

interface receiveBlogPostsAction {
	type: typeof ActionTypes.RECEIVE_BLOG_POSTS;
	payload: object;
}

export type BlogPostsAction = requestBlogPostsAction | receiveBlogPostsAction;
