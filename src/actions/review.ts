export const reviewActions = {
	REQUEST_REVIEWS: 'REQUEST_REVIEWS',
	RECEIVE_REVIEWS_BY_TGID: 'RECEIVE_REVIEWS_BY_TGID',
	RECEIVE_REVIEWS_BY_CATEGORY_ID: 'RECEIVE_REVIEWS_BY_CATEGORY_ID',
};

// @ts-expect-error TS(7031): Binding element 'tgId' implicitly has an 'any' typ... Remove this comment to see the full error message
export const requestReviews = ({ tgId }) => ({
	tgId,
	type: reviewActions.REQUEST_REVIEWS,
});

// @ts-expect-error TS(7031): Binding element 'tgId' implicitly has an 'any' typ... Remove this comment to see the full error message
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
}: any) => ({
	categoryId,
	filterType,
	url,
	reviews,
	type: reviewActions.RECEIVE_REVIEWS_BY_CATEGORY_ID,
});
