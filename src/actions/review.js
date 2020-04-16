export const reviewActions = {
	REQUEST_REVIEWS: 'REQUEST_REVIEWS',
	RECEIVE_REVIEWS_BY_TGID: 'RECEIVE_REVIEWS_BY_TGID',
	RECEIVE_REVIEWS_BY_CATEGORY_ID: 'RECEIVE_REVIEWS_BY_CATEGORY_ID',
};

export const requestReviews = ({ tgId }) => ({
	tgId,
	type: reviewActions.REQUEST_REVIEWS,
});

export const receiveReviewsByTgid = ({ tgId, filterType, reviews, url }) => ({
	tgId,
	filterType,
	url,
	reviews,
	type: reviewActions.RECEIVE_REVIEWS_BY_TGID,
});

export const receiveReviewsByCategoryId = ({
	categoryId,
	filterType,
	reviews,
	url,
}) => ({
	categoryId,
	filterType,
	url,
	reviews,
	type: reviewActions.RECEIVE_REVIEWS_BY_CATEGORY_ID,
});
