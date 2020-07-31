import {
	getAmpUrl,
	getCanonicalUrl,
	getMetaDescription,
	getMetaTags,
	getTitle,
	isNoIndex,
} from './categoryPage';
import CategoryUtils from './categoryUtils';
import {
	fetchCategoriesByCityCodeWithDepth,
	fetchCategoriesByIdWithDepth,
	fetchCategoryAndCategoriesByCityCodeWithDepth,
} from 'Thunks/category';
import StateUtils from './stateUtils';

const mapStateToProps = (state, ownProps) => {
	const { location, params } = ownProps;
	const { cityCode, categoryId } = CategoryUtils.getCityAndCategoryId({
		store: StateUtils.getMockStore(state),
		location,
		params,
	});
	const hasSuperCategories =
		!categoryId || Boolean(StateUtils.getCategory(state, categoryId));
	const isBot = StateUtils.isBot(state);

	const isSuperCategory =
		hasSuperCategories &&
		CategoryUtils.isSuperCategory({
			store: StateUtils.getMockStore(state),
			location,
			params,
		});
	return {
		cityCode,
		categoryId,
		hasSuperCategories,
		isSuperCategory,
		location,
		params,
		isBot,
	};
};

const mapDispatchToProps = (dispatch, ownProps) => ({
	fetchSuperCategories(cityCode, categoryId) {
		if (cityCode)
			dispatch(
				fetchCategoriesByCityCodeWithDepth({
					cityCode,
					lang: ownProps.router.query.lang,
				}),
			);
		else if (categoryId && cityCode)
			dispatch(
				fetchCategoriesByIdWithDepth({
					categoryId,
					depth: 1,
					lang: ownProps.router.query.lang,
				}),
			);
		else if (categoryId && !cityCode)
			dispatch(
				fetchCategoryAndCategoriesByCityCodeWithDepth({
					categoryId,
					depth: 1,
					lang: ownProps.router.query.lang,
				}),
			);
	},
	fetchCategory(cityCode, categoryId) {
		if (categoryId && !cityCode)
			dispatch(
				fetchCategoryAndCategoriesByCityCodeWithDepth({
					categoryId,
					depth: 0,
					lang: ownProps.router.query.lang,
				}),
			);
	},
});

export {
	getTitle,
	getAmpUrl,
	getCanonicalUrl,
	isNoIndex,
	getMetaDescription,
	getMetaTags,
	mapStateToProps,
	mapDispatchToProps,
};
