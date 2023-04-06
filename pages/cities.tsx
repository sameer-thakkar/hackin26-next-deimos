import React from 'react';

import CitiesPageDesktop from 'Containers/desktop/citiesPage';
import CitiesPageMobile from 'Containers/mobile/citiesPage';

import { AlgoliaSearchContext } from 'Contexts/algoliaSearchContext';
import {
	getLocalizedMetaTags,
	getLocalizedSelfCanonicalUrl,
} from 'Utils/localizationUtils';
import { getHrefLangTags } from 'Utils/metaTagUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getDiscoverableCityCodes } from 'Utils/stateUtils';
import { getCurrentUrl, getLocationObjectFromRouter } from 'Utils/urlUtils';

import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

const CitiesPage = (props: any) => (
	<AlgoliaSearchContext.Consumer>
		{algoliaSearchIndexes =>
			PlatformUtils.isDesktop() ? (
				// @ts-expect-error TS(2786): 'CitiesPageDesktop' cannot be used as a JSX compon... Remove this comment to see the full error message
				<CitiesPageDesktop {...algoliaSearchIndexes} {...props} />
			) : (
				// @ts-expect-error TS(2322): Type 'any' is not assignable to type 'never'.
				<CitiesPageMobile {...algoliaSearchIndexes} {...props} />
			)
		}
	</AlgoliaSearchContext.Consumer>
);

CitiesPage.getInitialProps = async ({
	store,
	req,
	query,
	pathname,
	asPath,
	localizedStrings,
}: any) => {
	const state = store.getState();
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const { lang = 'en' } = query;

	if (localizedStrings) {
		strings.setContent({
			default: localizedStrings,
		});
	}

	await store.dispatch(changePage(PAGE_TYPE.CITIES));

	const discoverableCityCodes = getDiscoverableCityCodes(state);
	const numberOfLiveCities =
		discoverableCityCodes && discoverableCityCodes.length;
	return {
		location,
		lang,
		params: query,
		helmetFunctions: {
			title: getLocalizedMetaTags(
				lang,
				'GLOBAL_CITIES_PAGE.TITLE',
			)(numberOfLiveCities),
			metaDescription: getLocalizedMetaTags(
				lang,
				'GLOBAL_CITIES_PAGE.DESCRIPTION',
			)(numberOfLiveCities - 7),
			canonicalUrl: getLocalizedSelfCanonicalUrl(lang, asPath),
			metaTags: getHrefLangTags(`/cities/`),
			currentUrl,
		},
	};
};

export default CitiesPage;
