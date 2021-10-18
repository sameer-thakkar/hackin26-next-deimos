/* Node Dependencies */
import React from 'react';
import dynamic from 'next/dynamic';

/* Components/Containers */
import PageLoader from 'Components/common/pageLoader';
const CategoriesPageMobile = dynamic(
	() => import('Containers/mobile/categoriesPage'),
	{
		loading: () => <PageLoader />,
	},
);

/* Constants */
import { strings } from 'Constants/strings';
import { PAGE_TYPE, GLOBAL_CITY_CODE } from 'Constants/constants';

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import { getCurrentUrl } from 'Utils/urlUtils';
import { getSanitizedCityName } from 'Utils/gen';

/* Redux Store/Thunks */
import { changeCity } from 'Actions/city';
import { changePage } from 'Actions/page';
import { injectReducers, withReducers } from 'Store/injectReducers';
import { fetchCollectionsInfoByCityCode } from 'Thunks/collections';
import { collectionsStore } from 'Reducers/collections';
import { categoriesStore } from 'Reducers/categories';
import { fetchCategoriesByCityCode } from 'Thunks/categories';

const CategoriesPageElements = props => {
	return PlatformUtils.isDesktop() ? null : (
		<CategoriesPageMobile {...props} />
	);
};

CategoriesPageElements.getInitialProps = async ({
	store,
	query,
	req,
	localizedStrings,
}) => {
	const { city, lang } = query;
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const currentCityCode = city && getSanitizedCityName(city);

	injectReducers(store, reducers);

	if (localizedStrings) {
		strings.setContent({
			default: localizedStrings,
		});
	}
	if (currentCityCode) {
		await store.dispatch(changeCity({ cityCode: currentCityCode }));
	}
	await Promise.all([
		store.dispatch(changePage(PAGE_TYPE.CATEGORY_TAB)),
		store.dispatch(
			fetchCollectionsInfoByCityCode({
				cityCode: currentCityCode || GLOBAL_CITY_CODE,
				lang,
				limit: 20,
			}),
		),
		store.dispatch(
			fetchCategoriesByCityCode({
				cityCode: currentCityCode || GLOBAL_CITY_CODE,
				lang,
			}),
		),
		store.dispatch(
			fetchCategoriesByCityCode({
				cityCode: GLOBAL_CITY_CODE,
				lang,
			}),
		),
	]);

	return {
		cityCode: currentCityCode,
		lang,
		helmetFunctions: {
			isNoIndex: true,
			currentUrl,
			removeCanonical: true,
		},
	};
};

const reducers = {
	collectionsStore,
	categoriesStore,
};

const CategoriesPage = withReducers(CategoriesPageElements, reducers);
export default CategoriesPage;
