import React from 'react';
import dynamic from 'next/dynamic';

import { serverFunctions } from 'Containers/common/cityCollectionsPage';

import { BrandLoader } from 'Components/common/brandLoader';

import { isNoIndex } from 'Utils/collectionsUtils';
import { getSanitizedCityName } from 'Utils/gen';
import { getLocalizedSelfCanonicalUrl } from 'Utils/localizationUtils';
import { getPlacesToVisitSlug } from 'Utils/placesToVisit';
import PlatformUtils from 'Utils/platformUtils';
import { redirectTo } from 'Utils/redirectUtils';
import {
	getCitiesMap,
	getCurrentLanguageCode,
	getHost,
} from 'Utils/stateUtils';
import { getCurrentUrl, getLocationObjectFromRouter } from 'Utils/urlUtils';

import { fetchCollections } from 'Thunks/collections';
import { changeCity } from 'Actions/city';
import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

const CityCollectionsPageDesktop = dynamic(
	() => import('Containers/desktop/cityCollectionsPage'),
	{
		loading: () => <BrandLoader isLoading />,
	},
);
const CityCollectionsPageMobile = dynamic(
	() => import('Containers/mobile/cityCollectionsPage'),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const CityCollectionsPage = (props: any) => {
	return PlatformUtils.isDesktop() ? (
		<CityCollectionsPageDesktop {...props} />
	) : (
		<CityCollectionsPageMobile {...props} />
	);
};

CityCollectionsPage.getInitialProps = async (ctx: any) => {
	const { store, query, req, localizedStrings, asPath, res, pathname } = ctx;
	const { city, lang = 'en' } = query;
	const { getTitle, getMetaTags, getMetaDescription } = serverFunctions;
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const currentCityCode = getSanitizedCityName(city);
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const currentLanguage = getCurrentLanguageCode(store.getState());
	const citiesMap = getCitiesMap(store.getState());
	const { noIndex: isCurrentCityNoIndex } =
		citiesMap?.[currentCityCode] || {};
	const host = getHost(store.getState());

	if (localizedStrings) {
		strings.setContent({
			default: localizedStrings,
		});
	}

	const placesToVisitPath = asPath.split('?')[0].split('/')[
		lang !== 'en' ? 2 : 1
	];
	const localizedPlacesToVisitPath = `${getPlacesToVisitSlug(
		lang,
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
		store.dispatch(changeCity({ cityCode: currentCityCode, context: ctx })),
		store.dispatch(
			fetchCollections({
				cityCode: currentCityCode,
				lang,
				limit: 100,
			}),
		),
	]);

	return {
		cityCode: currentCityCode,
		query,
		helmetFunctions: {
			title: getTitle({ store, lang, host }),
			canonicalUrl: getLocalizedSelfCanonicalUrl(lang, asPath),
			metaDescription: getMetaDescription({ store, lang, host }),
			metaTags: getMetaTags({ params: query }),
			isNoIndex: isNoIndex({ isCityNoIndex: isCurrentCityNoIndex }),
			currentUrl,
		},
	};
};

export default CityCollectionsPage;
