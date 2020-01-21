import CategoryUtils from 'Utils/categoryUtils';

import {
	fetchCategoriesByCityCodeWithDepth,
	fetchCategoriesByIdWithDepth,
	fetchCategoryAndCategoriesByCityCodeWithDepth,
} from 'Thunks/category';

export const mapDispatchToProps = (dispatch, ownProps) => ({
	fetchSuperCategory(categoryId) {
		dispatch(
			fetchCategoriesByIdWithDepth({
				categoryId,
				depth: 1,
				lang: ownProps.params.lang,
			}),
		);
	},
	fetchSuperCategories(cityCode, categoryId) {
		if (cityCode)
			dispatch(
				fetchCategoriesByCityCodeWithDepth({
					cityCode,
					lang: ownProps.params.lang,
				}),
			);
		else if (categoryId && cityCode)
			dispatch(
				fetchCategoriesByIdWithDepth({
					categoryId,
					depth: 1,
					lang: ownProps.params.lang,
				}),
			);
		else if (categoryId && !cityCode)
			dispatch(
				fetchCategoryAndCategoriesByCityCodeWithDepth({
					categoryId,
					depth: 1,
					lang: ownProps.params.lang,
				}),
			);
	},
	fetchCategory(cityCode, categoryId) {
		if (categoryId && !cityCode)
			dispatch(
				fetchCategoryAndCategoriesByCityCodeWithDepth({
					categoryId,
					depth: 0,
					lang: ownProps.params.lang,
				}),
			);
	},
});

export const getMetaTags = pageInfo =>
	CategoryUtils.getCategoryMetaTags({
		category: CategoryUtils.getCategory(pageInfo),
		isAmp: true,
	});
