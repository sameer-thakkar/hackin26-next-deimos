import React from 'react';
import dynamic from 'next/dynamic';

import { HoBrandAnimation } from 'Components/common/brandLoader';
import PageLoader from 'Components/common/pageLoader';

import { getSanitizedCityName } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';
import { getCurrentUrl } from 'Utils/urlUtils';

import { fetchCategoriesByCityCode } from 'Thunks/categories';
import { fetchCollections } from 'Thunks/collections';
import { changeCity } from 'Actions/city';
import { changePage } from 'Actions/page';

import { GLOBAL_CITY_CODE, PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

const CategoriesPageMobile = dynamic(
	() => import('Containers/mobile/categoriesPage'),
	{
		loading: () => <HoBrandAnimation />,
	},
);

const CategoriesPage = (props: any) => {
	return PlatformUtils.isDesktop() ? null : (
		<CategoriesPageMobile {...props} />
	);
};

CategoriesPage.getInitialProps = async ({
	store,
	query,
	req,
	localizedStrings,
}: any) => {
	const { city, lang } = query;
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const currentCityCode = city && getSanitizedCityName(city);

	if (localizedStrings) {
		strings.setContent({
			default: localizedStrings,
		});
	}
	if (currentCityCode) {
		await store.dispatch(changeCity({ cityCode: currentCityCode }));
	}
	await Promise.all([
		store.dispatch(changePage(PAGE_TYPE.CATEGORY_TAB)),
		store.dispatch(
			fetchCollections({
				cityCode: currentCityCode || GLOBAL_CITY_CODE,
				lang,
				limit: 10,
			}),
		),
		store.dispatch(
			fetchCategoriesByCityCode({
				cityCode: currentCityCode || GLOBAL_CITY_CODE,
				lang,
			}),
		),
	]);

	if (currentCityCode) {
		await store.dispatch(
			fetchCategoriesByCityCode({
				cityCode: GLOBAL_CITY_CODE,
				lang,
			}),
		);
	}

	return {
		cityCode: currentCityCode,
		lang,
		helmetFunctions: {
			isNoIndex: true,
			currentUrl,
			removeCanonical: true,
		},
	};
};

export default CategoriesPage;
