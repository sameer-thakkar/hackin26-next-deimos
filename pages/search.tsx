import React from 'react';
import dynamic from 'next/dynamic';

import withPageError from 'HOC/withPageError';

import PlatformUtils from 'Utils/platformUtils';
import { getCurrentUrl, getLocationObjectFromRouter } from 'Utils/urlUtils';

import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';

const SearchListPageDesktop = dynamic(
	() => import('Containers/desktop/searchListPage'),
	{ ssr: false },
);
const SearchListPageMobile = dynamic(
	() => import('Containers/mobile/searchListPage'),
	{ ssr: false },
);

const SearchListPageElements = (props: any) => {
	if (PlatformUtils.isDesktop()) return <SearchListPageDesktop {...props} />;

	return <SearchListPageMobile {...props} />;
};

SearchListPageElements.getInitialProps = async ({
	store,
	query,
	req,
	pathname,
	asPath,
}: any) => {
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const { lang = 'en' } = query;
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;

	await store.dispatch(changePage(PAGE_TYPE.SEARCH_LIST));

	return {
		location,
		lang,
		params: query,
		helmetFunctions: {
			isNoIndex: true,
			currentUrl,
		},
	};
};

export default withPageError(SearchListPageElements);
