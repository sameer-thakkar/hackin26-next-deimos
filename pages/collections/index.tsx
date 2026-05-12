import React from 'react';
import {
	getAppCommonPageProps,
	getCommonProps,
	initServerContext,
	loadCommonData,
} from 'Lib/commonServerContext';

import withPageError from 'HOC/withPageError';

import CollectionsSitemap from 'Containers/common/collectionSitemap';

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
import { intlAdapter } from 'I18n/intlAdapter';

import { wrapper } from 'Store/configureStore';
import { fetchCollectionsByParams } from 'Thunks/collectionsList';
import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';

const CollectionsSitemapPage = (props: any) => {
	return <CollectionsSitemap {...props} />;
};

export const getServerSideProps = wrapper.getServerSideProps(
	store => async (ctx: any) => {
		const context = initServerContext(ctx, store);
		const { query, req } = ctx;
		const asPath = context.asPath;
		const pathname = context.pathname;

		const currentUrl = getCurrentUrl(req);
		const location = getLocationObjectFromRouter(query, pathname, asPath);
		const { lang = 'en', filter = '', page } = query;

		const filterSlug = getCollectionSitemapFilterSlug(filter);
		const pageSlug = page ? getCollectionSitemapPageSlug(page) : undefined;

		const { limit, offset } = generateLimitOffsetByPage(
			pageSlug ?? '1',
			filter,
		);

		await Promise.all([
			loadCommonData(context, store),
			store.dispatch(
				fetchCollectionsByParams({
					params: { filter: filterSlug, limit, offset },
					lang,
				}),
			),
			store.dispatch(changePage(PAGE_TYPE.COLLECTIONS_SITEMAP)),
		]);

		const common = getCommonProps(context);

		const intl = intlAdapter({
			messages: common.messages,
		});

		const urlParams = getCollectionSitemapPageListURLParams({
			filter: filterSlug,
			limit,
			offset,
		});
		const collectionIds = getCollectionsCodes(store.getState(), urlParams);

		if (!collectionIds?.length) return { notFound: true };
		const getMetaTitle = () => {
			return filter
				? intl.formatString(
						intl.t('COLLECTIONS_SITEMAP_META_TITLE_FILTER_PAGE'),
						filterSlug.toUpperCase(),
						page ?? '1',
				  )
				: intl.t('COLLECTIONS_SITEMAP_META_TITLE_BASE');
		};
		return {
			props: {
				...getAppCommonPageProps(common),
				location,
				lang,
				params: query,
				urlParams,
				helmetFunctions: {
					title: getMetaTitle(),
					metaDescription: intl.t(
						'COLLECTIONS_SITEMAP_META_DESCRIPTION',
					),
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
			},
		};
	},
);

export default withPageError(CollectionsSitemapPage);
