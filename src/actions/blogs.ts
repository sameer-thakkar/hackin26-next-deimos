import { ActionTypes } from 'Actions/actions';
import type { BlogPostsAction } from 'ReduxTypes/blogs';

export const requestBlogPosts = ({
	city,
	categoryId,
	subCategoryId,
	collectionId,
}: any): BlogPostsAction => ({
	type: ActionTypes.REQUEST_BLOG_POSTS,
	payload: { city, categoryId, subCategoryId, collectionId },
});

export const receiveBlogPosts = ({
	city,
	categoryId,
	subCategoryId,
	collectionId,
	data,
}: any): BlogPostsAction => ({
	type: ActionTypes.RECEIVE_BLOG_POSTS,
	payload: { city, categoryId, subCategoryId, collectionId, ...data },
});
