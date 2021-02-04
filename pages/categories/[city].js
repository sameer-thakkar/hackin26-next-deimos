/* Node Dependencies */
import React from 'react';
/* Components/Containers */
import CollectionsPageDesktop from 'Containers/desktop/collectionsPage';
import CollectionsPageMobile from 'Containers/mobile/collectionsPage';
import { serverFunctions } from 'Containers/common/collectionsPage';
/* Constants */
import { PAGE_TYPE } from 'Constants/constants';
/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import { getCurrentUrl } from 'Utils/urlUtils';
import { getSanitizedCityName } from 'Utils/gen';
/* Redux Store/Thunks */
import { fetchCities } from 'Thunks/city';
import { fetchCategoriesByCityCodeWithDepth } from 'Thunks/category';
import { changePage } from 'Actions/page';
import { changeCity } from 'Actions/city';
import { categoryStore } from 'Reducers/category';
import { injectReducers, withReducers } from 'Store/injectReducers';
import { strings } from 'Constants/strings';

const CollectionsPageElements = props => {
	return PlatformUtils.isDesktop() ? (
		<CollectionsPageDesktop {...props} />
	) : (
		<CollectionsPageMobile {...props} />
	);
};

CollectionsPageElements.getInitialProps = async ({
	store,
	query,
	req,
	localizedStrings,
}) => {
	const { city, lang = 'en' } = query;
	const {
		isNoIndex,
		getTitle,
		getCanonicalUrl,
		getMetaTags,
		getMetaDescription,
	} = serverFunctions;
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const currentCityCode = getSanitizedCityName(city);

	injectReducers(store, reducers);

	if (localizedStrings) {
		strings.setContent({
			default: localizedStrings,
		});
	}

	await store.dispatch(changePage(PAGE_TYPE.COLLECTIONS));
	await store.dispatch(fetchCities());
	await store.dispatch(changeCity({ cityCode: currentCityCode }));
	await store.dispatch(
		fetchCategoriesByCityCodeWithDepth({
			cityCode: currentCityCode,
			depth: 3,
			lang,
		}),
	);

	return {
		params: query,
		helmetFunctions: {
			title: getTitle({ store }),
			canonicalUrl: getCanonicalUrl({ params: query, store }),
			metaDescription: getMetaDescription({ store }),
			metaTags: getMetaTags({ params: query }),
			isNoIndex: isNoIndex(),
			currentUrl,
		},
	};
};

const reducers = {
	categoryStore,
};

export default withReducers(CollectionsPageElements, reducers);
