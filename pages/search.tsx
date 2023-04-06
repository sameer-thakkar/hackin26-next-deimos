import React from 'react';
import dynamic from 'next/dynamic';

import SearchBarPage from 'Containers/mobile/searchBarPage';

import PlatformUtils from 'Utils/platformUtils';
import { getCurrentCity } from 'Utils/stateUtils';
import { getCurrentUrl, getLocationObjectFromRouter } from 'Utils/urlUtils';

import { fetchCollections } from 'Thunks/collections';
import { changePage } from 'Actions/page';

import { GLOBAL_CITY_CODE, PAGE_TYPE } from 'Constants/constants';

const SearchListPageDesktop = dynamic(
	() => import('Containers/desktop/searchListPage'),
);
const SearchListPageMobile = dynamic(
	() => import('Containers/mobile/searchListPage'),
);

const SearchListPageElements = (props: any) => {
	const { q: searchQuery } = props.params;

	if (PlatformUtils.isDesktop()) return <SearchListPageDesktop {...props} />;

	if (!searchQuery)
		return (
			<SearchBarPage
				lang={props?.lang}
				helmetFunctions={props?.helmetFunctions}
			/>
		);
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
	const isNoIndex = () => true;
	const currentCity = getCurrentCity(store.getState());
	let currentCityCode = GLOBAL_CITY_CODE;
	if (currentCity) {
		currentCityCode = currentCity?.cityCode;
	}

	if (query?.q) {
		store.dispatch(changePage(PAGE_TYPE.SEARCH_LIST));
	}

	await store.dispatch(
		fetchCollections({
			cityCode: currentCityCode,
			lang,
			includeChildCollection: true,
		}),
	);
	return {
		location,
		lang,
		params: query,
		helmetFunctions: {
			isNoIndex: isNoIndex(),
			currentUrl,
		},
	};
};

export default SearchListPageElements;
