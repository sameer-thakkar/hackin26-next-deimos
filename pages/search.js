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
import { fetchCollections } from 'Thunks/collections';
import { changePage } from 'Actions/page';

/* Components/Containers */
import SearchBarPage from 'Containers/mobile/searchBarPage';

const SearchListPageDesktop = dynamic(() =>
	import('Containers/desktop/searchListPage'),
);
const SearchListPageMobile = dynamic(() =>
	import('Containers/mobile/searchListPage'),
);

const SearchListPageElements = props => {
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
}) => {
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
