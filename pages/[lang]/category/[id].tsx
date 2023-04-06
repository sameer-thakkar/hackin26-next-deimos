
import React from 'react';
import dynamic from 'next/dynamic';

import { renderError } from 'Server/errors';

import PageLoader from 'Components/common/pageLoader';

import useCSRLongform from 'Hooks/useCSRLongform';
import {
	getCategoryCanonicalUrl,
	getLangAlternateTags,
	getQueryParamsFromPath,
	isNoIndex,
	isOldQueryParameter,
	removeCategoryDefaultParamsKeys,
} from 'Utils/collectionsUtils';
import {
	getFaqSlicesScriptMeta,
	getListPageScriptMeta,
} from 'Utils/metaTagUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getPrismicSlicesForEntity } from 'Utils/prismicUtils';
import { redirectTo } from 'Utils/redirectUtils';
import {
	getCategoriesInfoById,
	getCityCodeFromCityId,
	getDiscoverableCityCodes,
} from 'Utils/stateUtils';
import {
	addFilterAndSortingKeys,
	getApiString,
	getCurrentUrl,
	getLocationObjectFromRouter,
	getStringifiedQueryFromObject,
} from 'Utils/urlUtils';

import { fetchBlogPosts } from 'Thunks/blogs';
import { fetchCategoriesByCityCode } from 'Thunks/categories';
import { fetchNearByCities } from 'Thunks/city';
import { fetchCollections } from 'Thunks/collections';
import { fetchProductListByCategoryId } from 'Thunks/productList';
import { changeCity } from 'Actions/city';
import { changePage } from 'Actions/page';

import {
	FILTER_VIEW_PAGE_TYPE,
	GLOBAL_CITY_CODE,
	LFC_SLICE_TYPES,
	NEXT_NEW_PRODUCTS_PAGINATION,
	PAGE_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

const CategoryPageDesktop = dynamic(
	() => import('Containers/desktop/categoryPage'),
	{
		// @ts-expect-error TS(2322): Type '({ className, textToDisplay }: Props) => JSX... Remove this comment to see the full error message
		loading: PageLoader,
	},
);
const CategoryPageMobile = dynamic(
	() => import('Containers/mobile/categoryPage'),
	{
		// @ts-expect-error TS(2322): Type '({ className, textToDisplay }: Props) => JSX... Remove this comment to see the full error message
		loading: PageLoader,
	},
);
const Error = dynamic(() => import('pages/_error'));

const CategoryPage = (props: any) => {
	const { prismicLongFormUID } = props;
	const { serverPrismicLongFormContent, ...pagePropsWithoutLFC } = props;

	const prismicLongFormContent = useCSRLongform(
		prismicLongFormUID,
		serverPrismicLongFormContent,
	);
	const componentProps = {
		...pagePropsWithoutLFC,
		prismicLongFormContent,
	};

	if (props.error) return <Error statusCode={props.statusCode} />;

	return PlatformUtils.isDesktop() ? (
		<CategoryPageDesktop {...componentProps} />
	) : (
		<CategoryPageMobile {...componentProps} />
	);
};

CategoryPage.getInitialProps = async ({
	store,
	query,
	pathname,
	req,
	asPath,
	localizedStrings,
	res,
}: any) => {
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const currentUrlPath = asPath.split('?')[0];
	const isServer = !!req;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const { lang, id, cityId } = query;
	if (localizedStrings) {
		strings.setContent({
			default: localizedStrings,
		});
	}
	const cityCode =
		cityId && cityId !== 'undefined' && typeof cityId !== 'undefined'
			? getCityCodeFromCityId({
					state: store.getState(),
					cityId,
			  })
			: GLOBAL_CITY_CODE;
	if (!cityCode) {
		return renderError(res, 404);
	}
	const discoverableCityCodes = getDiscoverableCityCodes(store.getState());
	const isCityDiscoverable = discoverableCityCodes.includes(cityCode);
	const pageSortingParams = getStringifiedQueryFromObject({
		categoryId: id,
		...addFilterAndSortingKeys(query),
	});

	const pagePromisesList = [];

	if (cityCode && cityCode !== GLOBAL_CITY_CODE) {
		const currentCity = store.getState()?.city?.citiesMap?.[cityCode];
		const cityLatitude = currentCity?.latitude;
		const cityLongitude = currentCity?.longitude;

		pagePromisesList.push(
			store.dispatch(changeCity({ cityCode })),
			store.dispatch(fetchBlogPosts({ categoryId: id, city: cityCode })),
			store.dispatch(
				fetchNearByCities({
					cityLatitude,
					cityLongitude,
					cityCode,
				}),
			),
		);
	}
	pagePromisesList.push(
		store.dispatch(changePage(PAGE_TYPE.CATEGORY)),

		store.dispatch(fetchCategoriesByCityCode({ cityCode, lang })),
		store.dispatch(
			fetchCategoriesByCityCode({ cityCode: GLOBAL_CITY_CODE, lang }),
		),
		store.dispatch(
			fetchProductListByCategoryId({
				cityCode,
				params: pageSortingParams,
				limit: NEXT_NEW_PRODUCTS_PAGINATION,
				lang,
				categoryId: id,
			}),
		),
		store.dispatch(
			fetchCollections({
				lang,
				cityCode,
				categoryId: id,
				limit: 10,
			}),
		),
	);
	const prismicLongFormUID =
		cityCode === GLOBAL_CITY_CODE ? `glca-${id}` : `ca-${id}-${cityId}`;
	if (isServer) {
		pagePromisesList.push(
			getPrismicSlicesForEntity({ id: prismicLongFormUID, lang, req }),
		);
	}

	const promiseResponsesList = await Promise.all(pagePromisesList);

	const serverPrismicLongFormContent =
		promiseResponsesList.find(result => !!result?.slices) ?? {};
	const { slices } = serverPrismicLongFormContent;

	const categoryInfo = getCategoriesInfoById(store.getState(), id, cityCode);
	if (!categoryInfo) {
		return renderError(res, 404);
	}
	const { metaTitle, metaDescription, urlSlugs } = categoryInfo;
	const correctUrlSlug = urlSlugs?.[getApiString(lang) || 'EN'];
	if (correctUrlSlug !== currentUrlPath) {
		return redirectTo(res, `${correctUrlSlug}`, 301);
	}
	const queryParamsString = getStringifiedQueryFromObject(
		removeCategoryDefaultParamsKeys(query),
	);
	const overrideNoIndexForOldQueryParams = isOldQueryParameter(
		getQueryParamsFromPath(asPath),
	);

	const faqSlices = slices?.length
		? slices.filter(
				({ slice_type }: any) => slice_type === LFC_SLICE_TYPES.FAQ_ROW,
		  )
		: [];
	return {
		categoryId: id,
		location,
		query,
		lang,
		pageSortingParams,
		cityCode,
		isCategoryPage: true,
		pageType: FILTER_VIEW_PAGE_TYPE.CATEGORY,
		prismicLongFormUID,
		serverPrismicLongFormContent,
		helmetFunctions: {
			title: metaTitle,
			metaDescription,
			canonicalUrl: `${getCategoryCanonicalUrl({
				urlSlugs,
				lang,
			})}`,
			isNoIndex:
				cityCode && cityCode !== GLOBAL_CITY_CODE
					? // @ts-expect-error TS(2345): Argument of type '{ isCityDiscoverable: any; overr... Remove this comment to see the full error message
					  isNoIndex({
							isCityDiscoverable,
							overrideNoIndexForOldQueryParams,
					  })
					: false,
			metaTags: getLangAlternateTags({
				urlSlugs,
				lang,
				queryParamsString,
			}),
			currentUrl,
			scripts: [
				getListPageScriptMeta({
					store,
					params: query,
					listPageInfo: categoryInfo,
					pageType: FILTER_VIEW_PAGE_TYPE.CATEGORY,
				}),
				...(faqSlices.length
					? [getFaqSlicesScriptMeta({ slices: faqSlices })]
					: []),
			],
		},
	};
};

CategoryPage.displayName = 'CategoryPage';

export default CategoryPage;
