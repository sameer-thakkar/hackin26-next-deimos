import React from 'react';
import dynamic from 'next/dynamic';
import {
	getAppCommonPageProps,
	getCommonProps,
	initServerContext,
	loadCommonData,
} from 'Lib/commonServerContext';

import withPageError from 'HOC/withPageError';

import PlatformUtils from 'Utils/platformUtils';
import { getCurrentUrl, getLocationObjectFromRouter } from 'Utils/urlUtils';

import { wrapper } from 'Store/configureStore';
import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';

const SearchListPageDesktop = dynamic(
	() =>
		import(
			/* webpackChunkName: "desktop-search-list-page" */ 'Containers/desktop/searchListPage'
		),
	{ ssr: false },
);
const SearchListPageMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: "mobile-search-list-page" */ 'Containers/mobile/searchListPage'
		),
	{ ssr: false },
);

const SearchListPageElements = (props: any) => {
	if (PlatformUtils.isDesktop()) return <SearchListPageDesktop {...props} />;

	return <SearchListPageMobile {...props} />;
};

export const getServerSideProps = wrapper.getServerSideProps(
	store => async (ctx: any) => {
		const context = initServerContext(ctx, store);
		const commonDataPromise = loadCommonData(context, store);
		const { query, req } = ctx;
		const location = getLocationObjectFromRouter(
			query,
			context.pathname,
			context.asPath,
		);
		const lang = context.lang;
		const currentUrl = getCurrentUrl(req);

		await Promise.all([
			commonDataPromise,
			Promise.resolve(store.dispatch(changePage(PAGE_TYPE.SEARCH_LIST))),
		]);

		const common = getCommonProps(context);

		return {
			props: {
				...getAppCommonPageProps(common),
				location,
				lang,
				params: query,
				helmetFunctions: {
					isNoIndex: true,
					currentUrl,
				},
			},
		};
	},
);

export default withPageError(SearchListPageElements);
