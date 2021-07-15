/* Node Dependencies */
import React from 'react';

/* Components/Containers */
import CitiesPageDesktop from 'Containers/desktop/citiesPage';
import CitiesPageMobile from 'Containers/mobile/citiesPage';

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import {
	getBaseUrl,
	getCurrentUrl,
	getLocationObjectFromRouter,
} from 'Utils/urlUtils';
import { getDiscoverableCityCodes, getHost } from 'Utils/stateUtils';
import { getWhitelistedCategoryUrl } from 'Utils/categoryUtils';
import { redirectTo } from 'Utils/redirectUtils';

/* Context */
import { AlgoliaSearchContext } from 'Contexts/algoliaSearchContext';
import { changePage } from 'Actions/page';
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
	const getCanonicalUrl = () => `${getBaseUrl()}`;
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
		redirectTo(res, redirectUrl);
	}

	const discoverableCityCodes = getDiscoverableCityCodes(state);
	const numberOfLiveCities =
		discoverableCityCodes && discoverableCityCodes.size;
	const getTitle = () =>
		strings.formatString(
			strings.META_DATA.GLOBAL_CITIES_PAGE.TITLE,
			numberOfLiveCities,
		);
	const getMetaDescription = () =>
		strings.formatString(
			strings.META_DATA.GLOBAL_CITIES_PAGE.DESCRIPTION,
			numberOfLiveCities - 7,
		);

	return {
		location,
		lang,
		params: query,
		helmetFunctions: {
			title: getTitle(),
			metaDescription: getMetaDescription(),
			canonicalUrl: getCanonicalUrl(),
			currentUrl,
		},
	};
};

export default CitiesPage;
