/* Node Dependencies */
import React from 'react';
import dynamic from 'next/dynamic';
/* Constants */
import { GLOBAL_CITY_CODE, PAGE_TYPE } from 'Constants/constants';

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import { getCurrentUrl, getLocationObjectFromRouter } from 'Utils/urlUtils';
import { getCurrentCity } from 'Utils/stateUtils';

/* Redux Store/Thunks */
import { changePage } from 'Actions/page';
import { fetchCollectionsInfoByCityCode } from 'Thunks/collections';

/* Components/Containers */
const SearchListPageDesktop = dynamic(() =>
	import('Containers/desktop/searchListPage'),
);
const SearchListPageMobile = dynamic(() =>
	import('Containers/mobile/searchListPage'),
);

const SearchListPageElements = props => {
	return PlatformUtils.isDesktop() ? (
		<SearchListPageDesktop {...props} />
	) : (
		<SearchListPageMobile {...props} />
	);
};

SearchListPageElements.getInitialProps = async ({
	store,
	query,
	req,
	pathname,
	asPath,
}) => {
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const { lang } = query;
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	await store.dispatch(changePage(PAGE_TYPE.SEARCH_LIST));
	const isNoIndex = () => true;
	const currentCity = getCurrentCity(store.getState());
	let currentCityCode = GLOBAL_CITY_CODE;
	if (currentCity) {
		currentCityCode = currentCity?.cityCode;
	}
	await store.dispatch(
		fetchCollectionsInfoByCityCode({
			cityCode: currentCityCode,
			lang,
			includeChildCollection: true,
		}),
	);
	return {
		location,
		params: query,
		helmetFunctions: {
			isNoIndex: isNoIndex(),
			currentUrl,
		},
	};
};

export default SearchListPageElements;
