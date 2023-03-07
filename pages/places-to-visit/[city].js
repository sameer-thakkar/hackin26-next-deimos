/* Node Dependencies */
import React from 'react';
import dynamic from 'next/dynamic';

/* Utilities */
import { getLocalizedSelfCanonicalUrl } from 'Utils/localizationUtils';
import { serverFunctions } from 'Containers/common/cityCollectionsPage';

/* Constants */
import { strings } from 'Constants/strings';
import { PAGE_TYPE } from 'Constants/constants';

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import { getCurrentUrl, getLocationObjectFromRouter } from 'Utils/urlUtils';
import { getSanitizedCityName } from 'Utils/gen';
import { isNoIndex } from 'Utils/collectionsUtils';
import {
	getCurrentLanguageCode,
	getDiscoverableCityCodes,
} from 'Utils/stateUtils';
import { redirectTo } from 'Utils/redirectUtils';

/* Redux Store/Thunks */
import { changeCity } from 'Actions/city';
import { changePage } from 'Actions/page';
import { fetchCollections } from 'Thunks/collections';

/* Components/Containers */
import PageLoader from 'Components/common/pageLoader';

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

const CityCollectionsPage = props => {
	return PlatformUtils.isDesktop() ? (
		<CityCollectionsPageDesktop {...props} />
	) : (
		<CityCollectionsPageMobile {...props} />
	);
};

CityCollectionsPage.getInitialProps = async ({
	store,
	query,
	req,
	localizedStrings,
	asPath,
	res,
	pathname,
}) => {
	const { city, lang } = query;
	const { getTitle, getMetaTags, getMetaDescription } = serverFunctions;
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const currentCityCode = getSanitizedCityName(city);
	const discoverableCityCodes = getDiscoverableCityCodes(store.getState());
	const isCityDiscoverable = discoverableCityCodes.includes(currentCityCode);
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const currentLanguage = getCurrentLanguageCode(store.getState());

	if (localizedStrings) {
		strings.setContent({
			default: localizedStrings,
		});
	}

	const placesToVisitPath = asPath.split('?')[0].split('/')[
		lang !== 'en' ? 2 : 1
	];
	const localizedPlacesToVisitPath = `${strings.formatString(
		strings.PLACES_TO_VISIT.SLUG,
	)}-pv-${city}`;

	if (
		lang !== currentLanguage ||
		placesToVisitPath !== localizedPlacesToVisitPath
	) {
		const localizedPath = `/${currentLanguage}/${localizedPlacesToVisitPath}${location.search}`;
		redirectTo(res, localizedPath, 301);
	}

	await Promise.all([
		store.dispatch(changePage(PAGE_TYPE.PLACES_TO_VISIT)),
		store.dispatch(changeCity({ cityCode: currentCityCode })),
		store.dispatch(
			fetchCollections({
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

export default CityCollectionsPage;
