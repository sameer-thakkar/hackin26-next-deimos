import React from 'react';
import dynamic from 'next/dynamic';

import { renderError } from 'Server/errors';

import { BrandLoader } from 'Components/common/brandLoader';
import RenderOneOf from 'Components/common/renderOneOf';

import useCSRLongform from 'Hooks/useCSRLongform';
import { isCityCodeNotGlobal } from 'Utils/cityUtils';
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
import { getPrismicSlicesFromApi } from 'Utils/prismicUtils';
import { redirectTo } from 'Utils/redirectUtils';
import {
	getCitiesMap,
	getCityCodeFromCityId,
	getDeviceType,
	getSubCategoriesInfoById,
	isBot,
} from 'Utils/stateUtils';
import {
	addFilterAndSortingKeys,
	getApiString,
	getCurrentUrl,
	getLocationObjectFromRouter,
	getSanitizedQueryParams,
	getStringifiedQueryFromObject,
} from 'Utils/urlUtils';

import { fetchBlogPosts } from 'Thunks/blogs';
import { fetchCategoriesByCityCode } from 'Thunks/categories';
import { fetchNearByCities } from 'Thunks/city';
import { fetchCollections } from 'Thunks/collections';
import { fetchProductListBySubCategoryId } from 'Thunks/productList';
import { fetchReviewsByCityAndSubCategory } from 'Thunks/review';
import { changeCity } from 'Actions/city';
import { changePage } from 'Actions/page';

import {
	DEVICE_TYPE,
	EXTENDED_REVIEWS_ELIGIBLE_SUBCATEGORY_IDS_BY_CITY,
	FILTER_VIEW_PAGE_TYPE,
	GLOBAL_CITY_CODE,
	LFC_SLICE_TYPES,
	NEXT_NEW_PRODUCTS_PAGINATION,
	PAGE_TYPE,
	QUERY_PARAM,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

const GlobalCategoryPageDesktop = dynamic(
	() =>
		import(
			/* webpackChunkName: 'GlobalCategoryPageDesktop' */ 'Containers/desktop/globalCategoryPage'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);
const GlobalCategoryPageMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: 'GlobalCategoryPageMobile' */ 'Containers/mobile/globalCategoryPage'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);
const CitySubCategoryPage = dynamic(
	() =>
		import(
			/* webpackChunkName: 'CitySubCategoryPage' */ 'Containers/common/citySubCategoryPage'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);
const Error = dynamic(() => import('pages/_error'));

const SubCategoryPage = (props: any) => {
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

	const { isGlobalSubCategoryPage, error, statusCode } = componentProps;

	const isDesktop = PlatformUtils.isDesktop();

	if (error) return <Error statusCode={statusCode} />;

	return (
		<RenderOneOf
			positionalConditions={[
				isGlobalSubCategoryPage && isDesktop,
				isGlobalSubCategoryPage && !isDesktop,
				!isGlobalSubCategoryPage,
			]}
		>
			<GlobalCategoryPageDesktop {...componentProps} />
			<GlobalCategoryPageMobile {...componentProps} />
			<CitySubCategoryPage {...componentProps} />
		</RenderOneOf>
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
	const { lang, id, cityId, bypassCache = '' } = query;
	const isServer = !!req;
	const deviceType = getDeviceType(store.getState());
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
	const sanitizedQueryParams: Record<string, string> =
		getSanitizedQueryParams(query, [QUERY_PARAM.LIMIT, QUERY_PARAM.OFFSET]);

	const pageSortingParams = getStringifiedQueryFromObject({
		subCategoryId: id,
		...addFilterAndSortingKeys(sanitizedQueryParams),
	});
	const isCityNoIndex =
		cityCode && cityCode !== GLOBAL_CITY_CODE
			? getCitiesMap(store.getState())?.[cityCode]?.noIndex
			: false;

	const pagePromisesList = [];
	let productListLimit = NEXT_NEW_PRODUCTS_PAGINATION;
	const isUser = !isBot(store.getState());
	productListLimit = !isUser
		? 2 * NEXT_NEW_PRODUCTS_PAGINATION
		: productListLimit;

	if (cityCode && cityCode !== GLOBAL_CITY_CODE) {
		const currentCity = store.getState()?.city?.citiesMap?.[cityCode];
		const cityLatitude = currentCity?.latitude;
		const cityLongitude = currentCity?.longitude;

		if (isUser) {
			productListLimit = deviceType === DEVICE_TYPE.DESKTOP ? 8 : 4;
		}

		const hasExtendedReviewsCount =
			EXTENDED_REVIEWS_ELIGIBLE_SUBCATEGORY_IDS_BY_CITY[
				Number(
					cityId,
				) as keyof typeof EXTENDED_REVIEWS_ELIGIBLE_SUBCATEGORY_IDS_BY_CITY
			]?.[Number(id)] || false;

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
			store.dispatch(
				fetchReviewsByCityAndSubCategory({
					city: cityCode,
					subCategoryId: id,
					limit: hasExtendedReviewsCount ? 40 : 8,
				}),
			),
		);
	}
	pagePromisesList.push(
		store.dispatch(changePage(PAGE_TYPE.SUB_CATEGORY)),
		store.dispatch(
			fetchCategoriesByCityCode({
				cityCode: cityCode ?? GLOBAL_CITY_CODE,
				lang,
			}),
		),
		store.dispatch(
			fetchProductListBySubCategoryId({
				cityCode,
				params: pageSortingParams,
				limit: productListLimit,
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
	if (isServer && !isUser) {
		pagePromisesList.push(
			getPrismicSlicesFromApi({
				uid: prismicLongFormUID,
				lang,
				bypassCache,
				state: store.getState(),
				currentUrl,
			}),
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
	const { heading, metaTitle, metaDescription, categoryId, urlSlugs } =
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
	const isSubcategoryNoIndex = isCityCodeNotGlobal(cityCode)
		? isNoIndex({
				isCityNoIndex,
				overrideNoIndexForOldQueryParams,
		  })
		: false;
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
		isGlobalSubCategoryPage: cityCode === GLOBAL_CITY_CODE,
		pageType: FILTER_VIEW_PAGE_TYPE.SUB_CATEGORY,
		subCategoryId: id,
		serverPrismicLongFormContent,
		prismicLongFormUID,
		helmetFunctions: {
			title: metaTitle || `${heading} | Headout`,
			metaDescription,
			canonicalUrl: `${getSubCategoryCanonicalUrl({
				urlSlugs,
				lang,
			})}`,
			isNoIndex: isSubcategoryNoIndex,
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
					localizedStrings,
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
