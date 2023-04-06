
import React from 'react';
import dynamic from 'next/dynamic';

import { renderError } from 'Server/errors';

import PageLoader from 'Components/common/pageLoader';

import useCSRLongform from 'Hooks/useCSRLongform';
import {
	getLangAlternateTags,
	getQueryParamsFromPath,
	getSubCategoryCanonicalUrl,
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
	getCityCodeFromCityId,
	getDiscoverableCityCodes,
	getSubCategoriesInfoById,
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
import { fetchProductListBySubCategoryId } from 'Thunks/productList';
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

const SubCategoryPage = (props: any) => {
	const { error, statusCode, prismicLongFormUID } = props;
	const { serverPrismicLongFormContent, ...pagePropsWithoutLFC } = props;

	const prismicLongFormContent = useCSRLongform(
		prismicLongFormUID,
		serverPrismicLongFormContent,
	);
	const componentProps = {
		...pagePropsWithoutLFC,
		prismicLongFormContent,
	};

	if (error) return <Error statusCode={statusCode} />;

	return PlatformUtils.isDesktop() ? (
		<CategoryPageDesktop {...componentProps} />
	) : (
		<CategoryPageMobile {...componentProps} />
	);
};

SubCategoryPage.getInitialProps = async ({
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
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const { lang, id, cityId } = query;
	const isServer = !!req;
	if (localizedStrings) {
		strings.setContent({
			default: localizedStrings,
		});
	}
	const cityCode =
		cityId && typeof cityId !== 'undefined' && cityId !== 'undefined'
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
		subCategoryId: id,
		...addFilterAndSortingKeys(query),
	});
	const pagePromisesList = [];
	if (cityCode && cityCode !== GLOBAL_CITY_CODE) {
		const currentCity = store.getState()?.city?.citiesMap?.[cityCode];
		const cityLatitude = currentCity?.latitude;
		const cityLongitude = currentCity?.longitude;

		pagePromisesList.push(
			store.dispatch(changeCity({ cityCode })),
			store.dispatch(
				fetchBlogPosts({ subCategoryId: id, city: cityCode }),
			),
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
		store.dispatch(changePage(PAGE_TYPE.SUB_CATEGORY)),
		store.dispatch(fetchCategoriesByCityCode({ cityCode, lang })),
		store.dispatch(
			fetchCategoriesByCityCode({ cityCode: GLOBAL_CITY_CODE, lang }),
		),
		store.dispatch(
			fetchProductListBySubCategoryId({
				cityCode,
				params: pageSortingParams,
				limit: NEXT_NEW_PRODUCTS_PAGINATION,
				lang,
				subCategoryId: id,
			}),
		),
		store.dispatch(
			fetchCollections({
				lang,
				cityCode,
				subCategoryId: id,
				limit: 10,
			}),
		),
	);

	const prismicLongFormUID =
		cityCode === GLOBAL_CITY_CODE ? `glsc-${id}` : `sc-${id}-${cityId}`;
	if (isServer) {
		pagePromisesList.push(
			getPrismicSlicesForEntity({ id: prismicLongFormUID, lang, req }),
		);
	}

	const promiseResponsesList = await Promise.all(pagePromisesList);

	const serverPrismicLongFormContent =
		promiseResponsesList.find(result => !!result?.slices) ?? {};
	const { slices } = serverPrismicLongFormContent;

	const subCategoryInfo = getSubCategoriesInfoById(
		store.getState(),
		id,
		cityCode,
	);
	if (!subCategoryInfo) {
		return renderError(res, 404);
	}
	const { metaTitle, metaDescription, categoryId, urlSlugs } =
		subCategoryInfo;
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
		categoryId,
		location,
		query,
		lang,
		pageSortingParams,
		cityCode,
		isSubCategoryPage: true,
		pageType: FILTER_VIEW_PAGE_TYPE.SUB_CATEGORY,
		subCategoryId: id,
		serverPrismicLongFormContent,
		prismicLongFormUID,
		helmetFunctions: {
			title: metaTitle,
			metaDescription,
			canonicalUrl: `${getSubCategoryCanonicalUrl({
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
					listPageInfo: subCategoryInfo,
					pageType: FILTER_VIEW_PAGE_TYPE.SUB_CATEGORY,
				}),
				...(faqSlices.length
					? [getFaqSlicesScriptMeta({ slices: faqSlices })]
					: []),
			],
		},
	};
};

SubCategoryPage.displayName = 'SubCategoryPage';

export default SubCategoryPage;
