import React from 'react';

import { renderError } from 'Server/errors';

import CollectionsSitemap from 'Containers/common/collectionSitemap';

import { AlgoliaSearchContext } from 'Contexts/algoliaSearchContext';
import { generateLimitOffsetByPage } from 'Utils/cityUtils';
import {
	getCollectionSitemapBasePath,
	getCollectionSitemapFilterSlug,
	getCollectionSitemapPageListURLParams,
	getCollectionSitemapPageSlug,
} from 'Utils/collectionsUtils';
import { getLocalizedSelfCanonicalUrl } from 'Utils/localizationUtils';
import { getHrefLangTags } from 'Utils/metaTagUtils';
import { getCollectionsCodes } from 'Utils/stateUtils';
import { getCurrentUrl, getLocationObjectFromRouter } from 'Utils/urlUtils';

import { fetchCollectionsByParams } from 'Thunks/collectionsList';
import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

const CollectionsSitemapPage = (props: any) => (
	<AlgoliaSearchContext.Consumer>
		{algoliaSearchIndexes => (
			<CollectionsSitemap {...algoliaSearchIndexes} {...props} />
		)}
	</AlgoliaSearchContext.Consumer>
);

CollectionsSitemapPage.getInitialProps = async ({
	store,
	req,
	query,
	pathname,
	asPath,
	localizedStrings,
	res,
}: any) => {
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const { lang = 'en', filter = '', page } = query;

	const filterSlug = getCollectionSitemapFilterSlug(filter);
	const pageSlug = page ? getCollectionSitemapPageSlug(page) : undefined;

	if (localizedStrings) {
		strings.setContent({
			default: localizedStrings,
		});
	}

	const { limit, offset } = generateLimitOffsetByPage(
		pageSlug ?? '1',
		filter,
	);

	await store.dispatch(
		fetchCollectionsByParams({
			params: { filter: filterSlug, limit, offset },
			lang,
		}),
	);

	const urlParams = getCollectionSitemapPageListURLParams({
		filter: filterSlug,
		limit,
		offset,
	});
	const collectionIds = getCollectionsCodes(store.getState(), urlParams);

	if (!collectionIds?.length) return renderError(res, 404);

	await store.dispatch(changePage(PAGE_TYPE.COLLECTIONS_SITEMAP));
	const getMetaTitle = () => {
		return filter
			? strings.formatString(
					strings.COLLECTIONS_SITEMAP_META_TITLE_FILTER_PAGE,
					filterSlug.toUpperCase(),
					page ?? '1',
			  )
			: strings.COLLECTIONS_SITEMAP_META_TITLE_BASE;
	};
	return {
		location,
		lang,
		params: query,
		urlParams,
		helmetFunctions: {
			title: getMetaTitle(),
			metaDescription: strings.COLLECTIONS_SITEMAP_META_DESCRIPTION,
			canonicalUrl: getLocalizedSelfCanonicalUrl(
				lang,
				getCollectionSitemapBasePath({
					filter: filterSlug,
					page: pageSlug,
				}),
			),
			metaTags: getHrefLangTags(
				getCollectionSitemapBasePath({
					filter: filterSlug,
					page: pageSlug,
				}),
			),
			currentUrl,
		},
	};
};

export default CollectionsSitemapPage;
