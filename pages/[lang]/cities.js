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
import { getHost } from 'Utils/stateUtils';
import { getWhitelistedCategoryUrl } from 'Utils/categoryUtils';
import { redirectTo } from 'Utils/redirectUtils';

/* Redux Store/Thunks */
import { fetchCities } from 'Thunks/city';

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
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const { lang = 'en' } = query;
	await store.dispatch(changePage(PAGE_TYPE.CITIES));
	if (localizedStrings) {
		strings.setContent({
			default: localizedStrings,
		});
	}

	if (!PlatformUtils.isDesktop()) {
		/* PrePush Server Functions */
		const host = getHost(store.getState());
		const redirectUrl = getWhitelistedCategoryUrl({ host });
		if (redirectUrl) {
			redirectTo(res, redirectUrl);
		}

		/* PreRender Server Functions */
		await store.dispatch(fetchCities());
		const getTitle = () => 'Experience the world with Headout';
		/* eslint-disable max-len */
		const getMetaDescription = () =>
			'Hand-picked experiences that you can browse & book on Headout in  New York, Las Vegas, San Francisco, Los Angeles, Dubai, Abu Dhabi, London, Orlando, Hawaii, Paris, Rome, Amsterdam, Barcelona, Madrid,. ✔ Best Price Guaranteed  ✔ No hidden fees/taxes ✔ Last-minute deals ✔ User reviews ✔ Hassle-free booking process ✔ 24x7 Customer Support';
		/* eslint-enable max-len */
		return {
			location,
			lang,
			params: query,
			helmetFunctions: {
				title: getTitle(),
				canonicalUrl: getCanonicalUrl(),
				metaDescription: getMetaDescription(),
				currentUrl,
			},
		};
	}
	return {
		location,
		lang,
		params: query,
		helmetFunctions: {
			canonicalUrl: getCanonicalUrl(),
			currentUrl,
		},
	};
};

export default CitiesPage;
