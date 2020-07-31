export const categoryActions = {
	REQUEST_CATEGORIES: 'REQUEST_CATEGORIES',
	RECEIVE_CATEGORIES: 'RECEIVE_CATEGORIES',
	RECEIVE_CATEGORY_MAP: 'RECEIVE_CATEGORY_MAP',
	SET_SAFE_CATEGORIES: 'SET_SAFE_CATEGORIES',
};

export const requestCategories = (cityCodes, statusKey) => ({
	cityCodes,
	statusKey,
	type: categoryActions.REQUEST_CATEGORIES,
});

export const receiveCategories = ({ categories, statusKey, url }) => ({
	categories,
	statusKey,
	url,
	type: categoryActions.RECEIVE_CATEGORIES,
});

export const receiveCategoryMap = ({ categoryMap }) => ({
	categoryMap,
	type: categoryActions.RECEIVE_CATEGORY_MAP,
});

export const receiveSafetyCategory = ({ categoryId }) => ({
	type: categoryActions.SET_SAFE_CATEGORIES,
	categoryId,
});
