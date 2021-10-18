/* Node Dependencies */
import React from 'react';
import dynamic from 'next/dynamic';

/* Components/Containers */
import PageLoader from 'Components/common/pageLoader';

/* Utilities */
import { getLocalizedSelfCanonicalUrl } from 'Utils/localizationUtils';
const CityCollectionsPageDesktop = dynamic(
	() => import('Containers/desktop/cityCollectionsPage'),
	{
		loading: () => <PageLoader />,
	},
);
const CityCollectionsPageMobile = dynamic(
	() => import('Containers/mobile/cityCollectionsPage'),
	{
		loading: () => <PageLoader />,
	},
);
import { serverFunctions } from 'Containers/common/cityCollectionsPage';

/* Constants */
import { strings } from 'Constants/strings';
import { PAGE_TYPE } from 'Constants/constants';

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import { getCurrentUrl } from 'Utils/urlUtils';
import { getSanitizedCityName } from 'Utils/gen';
import { isNoIndex } from 'Utils/collectionsUtils';
import { getDiscoverableCityCodes } from 'Utils/stateUtils';

/* Redux Store/Thunks */
import { changeCity } from 'Actions/city';
import { changePage } from 'Actions/page';
import { injectReducers, withReducers } from 'Store/injectReducers';
import { fetchCollectionsInfoByCityCode } from 'Thunks/collections';
import { collectionsStore } from 'Reducers/collections';
import { categoriesStore } from 'Reducers/categories';

const CityCollectionsPageElements = props => {
	return PlatformUtils.isDesktop() ? (
		<CityCollectionsPageDesktop {...props} />
	) : (
		<CityCollectionsPageMobile {...props} />
	);
};

CityCollectionsPageElements.getInitialProps = async ({
	store,
	query,
	req,
	localizedStrings,
	asPath,
}) => {
	const { city, lang } = query;
	const { getTitle, getMetaTags, getMetaDescription } = serverFunctions;
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const currentCityCode = getSanitizedCityName(city);
	const discoverableCityCodes = getDiscoverableCityCodes(store.getState());
	const isCityDiscoverable = discoverableCityCodes.includes(currentCityCode);
	injectReducers(store, reducers);

	if (localizedStrings) {
		strings.setContent({
			default: localizedStrings,
		});
	}

	await Promise.all([
		store.dispatch(changePage(PAGE_TYPE.ATTRACTIONS)),
		store.dispatch(changeCity({ cityCode: currentCityCode })),
		store.dispatch(
			fetchCollectionsInfoByCityCode({
				cityCode: currentCityCode,
				lang,
				includeChildCollection: true,
				limit: 100,
			}),
		),
	]);

	return {
		cityCode: currentCityCode,
		query,
		helmetFunctions: {
			title: getTitle({ store, lang }),
			canonicalUrl: getLocalizedSelfCanonicalUrl(lang, asPath),
			metaDescription: getMetaDescription({ store, lang }),
			metaTags: getMetaTags({ params: query }),
			isNoIndex: isNoIndex({ isCityDiscoverable }),
			currentUrl,
		},
	};
};

const reducers = {
	collectionsStore,
	categoriesStore,
};

const CityCollectionsPage = withReducers(CityCollectionsPageElements, reducers);
export default CityCollectionsPage;
