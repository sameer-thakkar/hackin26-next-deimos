import React from 'react';

import CitiesSitemap from 'Containers/common/citySitemap';

import { AlgoliaSearchContext } from 'Contexts/algoliaSearchContext';
import {
	generateLimitOffsetByPage,
	getCitySitemapBasePath,
	getCitySitemapPageListURLParams,
} from 'Utils/cityUtils';
import { getLocalizedSelfCanonicalUrl } from 'Utils/localizationUtils';
import { getHrefLangTags } from 'Utils/metaTagUtils';
import { getCurrentUrl, getLocationObjectFromRouter } from 'Utils/urlUtils';

import { fetchCitiesByParams } from 'Thunks/cityList';
import { changePage } from 'Actions/page';

import { CITIES_SITEMAP_FILTERS, PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

const CitiesSitemapPage = (props: any) => (
	<AlgoliaSearchContext.Consumer>
		{algoliaSearchIndexes => (
			<CitiesSitemap {...algoliaSearchIndexes} {...props} />
		)}
	</AlgoliaSearchContext.Consumer>
);

CitiesSitemapPage.getInitialProps = async ({
	store,
	req,
	query,
	pathname,
	asPath,
	localizedStrings,
}: any) => {
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;

	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const { lang = 'en', filter = '', page } = query;

	if (localizedStrings) {
		strings.setContent({
			default: localizedStrings,
		});
	}

	await store.dispatch(changePage(PAGE_TYPE.CITIES_SITEMAP));

	const { limit, offset } = generateLimitOffsetByPage(page ?? '1', filter);

	await store.dispatch(
		fetchCitiesByParams({ params: { filter, limit, offset } }),
	);

	const urlParams = getCitySitemapPageListURLParams({
		filter,
		limit,
		offset,
	});

	const getMetaTitle = () => {
		const filterObject = CITIES_SITEMAP_FILTERS.find(
			(filterObj: any) => filterObj.urlParam === filter,
		);
		const filterLabel = strings[filterObject?.label ?? ''];
		return filter
			? strings.formatString(
					strings.CITIES_SITEMAP_META_TITLE_FILTER_PAGE,
					filterLabel,
					page ?? '1',
			  )
			: strings.CITIES_SITEMAP_META_TITLE_WORLD_BASE;
	};

	return {
		location,
		lang,
		params: query,
		urlParams,
		helmetFunctions: {
			title: getMetaTitle(),
			metaDescription: strings.CITIES_SITEMAP_META_DESCRIPTION,
			canonicalUrl: getLocalizedSelfCanonicalUrl(
				lang,
				getCitySitemapBasePath({
					filter,
					page,
				}),
			),
			metaTags: getHrefLangTags(
				getCitySitemapBasePath({
					filter,
					page,
				}),
			),
			currentUrl,
		},
	};
};

export default CitiesSitemapPage;
