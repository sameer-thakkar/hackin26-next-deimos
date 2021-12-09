/* Node Dependencies */
import React from 'react';

/* Components/Containers */
import CitiesPageDesktop from 'Containers/desktop/citiesPage';
import CitiesPageMobile from 'Containers/mobile/citiesPage';

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import { getCurrentUrl, getLocationObjectFromRouter } from 'Utils/urlUtils';
import { getDiscoverableCityCodes, getHost } from 'Utils/stateUtils';
import { getWhitelistedCategoryUrl } from 'Utils/categoryUtils';
import { redirectTo } from 'Utils/redirectUtils';
import { getLocalizedMetaTags } from 'Utils/localizationUtils';
import { getLocalizedSelfCanonicalUrl } from 'Utils/localizationUtils';
import { getHrefLangTags } from 'Utils/metaTagUtils';

/* Context */
import { AlgoliaSearchContext } from 'Contexts/algoliaSearchContext';
import { changePage } from 'Actions/page';

/* Constants */
import { PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

const CitiesPage = props => (
	<AlgoliaSearchContext.Consumer>
		{algoliaSearchIndexes =>
			PlatformUtils.isDesktop() ? (
				<CitiesPageDesktop {...algoliaSearchIndexes} {...props} />
			) : (
				<CitiesPageMobile {...algoliaSearchIndexes} {...props} />
			)
		}
	</AlgoliaSearchContext.Consumer>
);

CitiesPage.getInitialProps = async ({
	store,
	req,
	res,
	query,
	pathname,
	asPath,
	localizedStrings,
}) => {
	const state = store.getState();
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const host = getHost(store.getState());
	const redirectUrl = getWhitelistedCategoryUrl({ host });
	const { lang = 'en' } = query;

	if (localizedStrings) {
		strings.setContent({
			default: localizedStrings,
		});
	}

	await store.dispatch(changePage(PAGE_TYPE.CITIES));

	if (redirectUrl) {
		return redirectTo(res, redirectUrl);
	}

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
