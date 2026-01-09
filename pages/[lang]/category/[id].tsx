import React from 'react';
import dynamic from 'next/dynamic';

import { renderError } from 'Server/errors';

import { BrandLoader } from 'Components/common/brandLoader';
import RenderOneOf from 'Components/common/renderOneOf';

import useCSRLongform from 'Hooks/useCSRLongform';
import {
	checkIfTicketCategory,
	getCatSubCatOGImageParams,
} from 'Utils/categoryUtils';
import { isCityCodeNotGlobal } from 'Utils/cityUtils';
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
import { getPrismicSlicesFromApi } from 'Utils/prismicUtils';
import { redirectTo } from 'Utils/redirectUtils';
import {
	getCategoriesInfoById,
	getCitiesMap,
	getCityCodeFromCityId,
	getCollectionCardById,
	getCollectionCardIdsByCategoryId,
	getDeviceType,
	getSubCategoryFiltersDataByCategoryId,
	isBot,
} from 'Utils/stateUtils';
import {
	addFilterAndSortingKeys,
	addQueryParamsToUrl,
	getApiString,
	getCurrentUrl,
	getLocationObjectFromRouter,
	getPayloadPreviewRedirectQueryParams,
	getSanitizedQueryParams,
	getStringifiedQueryFromObject,
	normalizeUrl,
} from 'Utils/urlUtils';

import { fetchBlogPosts } from 'Thunks/blogs';
import {
	fetchCategoriesByCityCode,
	fetchSubcategoryFiltersByCategoryId,
} from 'Thunks/categories';
import { fetchNearByCities } from 'Thunks/city';
import { fetchCollections } from 'Thunks/collections';
import { batchFetchPOIInfo } from 'Thunks/poi';
import { fetchProductListByCategoryId } from 'Thunks/productList';
import { fetchReviewsByCityAndCategory } from 'Thunks/review';
import { changeCity } from 'Actions/city';
import { changePage } from 'Actions/page';
import type { TCollection } from 'ReduxTypes/collection';

import {
	DEVICE_TYPE,
	FILTER_VIEW_PAGE_TYPE,
	GLOBAL_CITY_CODE,
	LFC_SLICE_TYPES,
	NEXT_NEW_PRODUCTS_PAGINATION,
	PAGE_TYPE,
	QUERY_PARAM,
	TICKET_CATEGORY_PAGE_SUBCATEGORIES_SECTION_INITIAL_FETCH_COUNT,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

const GlobalCategoryPageDesktop = dynamic(
	() => import('Containers/desktop/globalCategoryPage'),
	{
		loading: () => <BrandLoader isLoading />,
	},
);
const GlobalCategoryPageMobile = dynamic(
	() => import('Containers/mobile/globalCategoryPage'),
	{
		loading: () => <BrandLoader isLoading />,
	},
);
const CityCategoryPage = dynamic(
	() => import('src/containers/common/cityCategoryPage'),
	{
		loading: () => <BrandLoader isLoading />,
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

	const { error, statusCode, cityCode } = componentProps;
	const isDesktop = PlatformUtils.isDesktop();
	const isGlobalCategoryPage = cityCode === GLOBAL_CITY_CODE;

	if (error) return <Error statusCode={statusCode} />;

	return (
		<RenderOneOf
			positionalConditions={[
				isGlobalCategoryPage && isDesktop,
				isGlobalCategoryPage && !isDesktop,
				!isGlobalCategoryPage,
			]}
		>
			<GlobalCategoryPageDesktop {...componentProps} />
			<GlobalCategoryPageMobile {...componentProps} />
			<CityCategoryPage {...componentProps} />
		</RenderOneOf>
	);
};

CategoryPage.getInitialProps = async (ctx: any) => {
	const { store, query, pathname, req, asPath, localizedStrings, res } = ctx;
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const currentUrlPath = asPath.split('?')[0];
	const isServer = !!req;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const state = store.getState();
	const deviceType = getDeviceType(state);
	const { lang, id, cityId, bypassCache = '', subCategoryIds } = query;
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
	const decodedSubCategories = decodeURIComponent(subCategoryIds);

	const subCategoryList = decodedSubCategories
		? decodedSubCategories
				.split(',')
				.map((c: string) => Number(c))
				.filter(c => !isNaN(c))
		: [];
	if (!cityCode) {
		return renderError(res, 404);
	}
	const sanitizedQueryParams: Record<string, string> =
		getSanitizedQueryParams(query, [QUERY_PARAM.LIMIT, QUERY_PARAM.OFFSET]);

	const pageSortingParams = getStringifiedQueryFromObject({
		categoryId: id,
		...addFilterAndSortingKeys(sanitizedQueryParams),
	});
	const isCityNoIndex = isCityCodeNotGlobal(cityCode)
		? getCitiesMap(store.getState())?.[cityCode]?.noIndex
		: false;

	const pagePromisesList = [];
	let productListLimit = NEXT_NEW_PRODUCTS_PAGINATION;
	const isTicketCategory = checkIfTicketCategory({ id });

	await store.dispatch(
		fetchCollections({
			lang,
			cityCode,
			categoryId: id,
			limit: 10,
		}),
	);

	const isUser = !isBot(store.getState());
	productListLimit = !isUser
		? 2 * NEXT_NEW_PRODUCTS_PAGINATION
		: productListLimit;

	if (cityCode && cityCode !== GLOBAL_CITY_CODE) {
		const topCollectionPOIIds = getCollectionCardIdsByCategoryId(
			store.getState(),
			id,
		)
			?.map((collectionId: number) => {
				return getCollectionCardById(store.getState(), collectionId);
			})
			?.map(({ poiId }: TCollection) => {
				return poiId;
			})
			?.filter((id: number) => id);

		if (topCollectionPOIIds?.length) {
			pagePromisesList.push(
				store.dispatch(
					batchFetchPOIInfo({
						poiIds: topCollectionPOIIds,
					}),
				),
			);
		}

		if (isTicketCategory) {
			await store.dispatch(
				fetchSubcategoryFiltersByCategoryId({
					categoryId: id,
					cityCode,
					lang,
					minProductCount: 3,
					useCollectionFilter: true,
				}),
			);
			const subCategoriesInfo = getSubCategoryFiltersDataByCategoryId(
				store.getState(),
				id,
				true,
			);

			const subCategoryFetchCount = isUser
				? TICKET_CATEGORY_PAGE_SUBCATEGORIES_SECTION_INITIAL_FETCH_COUNT
				: subCategoriesInfo.length;

			subCategoriesInfo
				.slice(0, subCategoryFetchCount)
				.forEach(({ id }) => {
					pagePromisesList.push(
						store.dispatch(
							fetchCollections({
								cityCode,
								lang,
								subCategoryId: id.toString(),
							}),
						),
					);
				});
		}

		if (isUser) {
			productListLimit = deviceType === DEVICE_TYPE.DESKTOP ? 8 : 4;
		}

		pagePromisesList.push(
			store.dispatch(changeCity({ cityCode, context: ctx })),
			store.dispatch(fetchBlogPosts({ categoryId: id, city: cityCode })),
			store.dispatch(
				fetchNearByCities({
					cityCode,
				}),
			),
			store.dispatch(
				fetchSubcategoryFiltersByCategoryId({
					categoryId: id,
					cityCode,
					lang,
					minProductCount: 3,
				}),
			),
			store.dispatch(
				fetchReviewsByCityAndCategory({
					city: cityCode,
					categoryId: id,
					limit: 8,
				}),
			),
		);
	} else {
		pagePromisesList.push(
			store.dispatch(changeCity({ cityCode: null, context: ctx })),
		);
	}

	pagePromisesList.push(
		store.dispatch(changePage(PAGE_TYPE.CATEGORY)),
		store.dispatch(
			fetchProductListByCategoryId({
				cityCode,
				params: pageSortingParams,
				limit: productListLimit,
				lang,
				categoryId: id,
				subCategoryIds: subCategoryList,
			}),
		),
		store.dispatch(
			fetchCategoriesByCityCode({
				cityCode: cityCode ?? GLOBAL_CITY_CODE,
				lang,
			}),
		),
	);
	const prismicLongFormUID =
		cityCode === GLOBAL_CITY_CODE ? `glca-${id}` : `ca-${id}-${cityId}`;
	const host = req ? req.headers.host : window.location.host;
	if (isServer && !isUser) {
		pagePromisesList.push(
			getPrismicSlicesFromApi({
				uid: prismicLongFormUID,
				lang,
				bypassCache,
				host,
			}),
		);
	}

	const promiseResponsesList = await Promise.all(pagePromisesList);

	const serverPrismicLongFormContent =
		promiseResponsesList.find(result => !!result?.slices) ?? {};
	const { slices } = serverPrismicLongFormContent;

	const categoryInfo = getCategoriesInfoById(store.getState(), id, cityCode);

	if (!categoryInfo || Object.keys(categoryInfo).length === 0) {
		return renderError(res, 404);
	}
	const { heading, metaTitle, metaDescription, urlSlugs } = categoryInfo;
	const correctUrlSlug = urlSlugs?.[getApiString(lang) || 'EN'];
	if (correctUrlSlug !== currentUrlPath) {
		const normalizedCurrentPath = normalizeUrl(currentUrlPath);
		const normalizedCorrectUrl = normalizeUrl(correctUrlSlug);

		if (normalizedCurrentPath !== normalizedCorrectUrl) {
			const redirectQueryParams =
				getPayloadPreviewRedirectQueryParams(query);

			return redirectTo(
				res,
				addQueryParamsToUrl(correctUrlSlug, redirectQueryParams),
				301,
			);
		}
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
	const isCategoryNoIndex =
		cityCode && cityCode !== GLOBAL_CITY_CODE
			? isNoIndex({
					isCityNoIndex,
					overrideNoIndexForOldQueryParams,
			  })
			: false;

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
		productListLimit,
		helmetFunctions: {
			title: metaTitle || `${heading} | Headout`,
			metaDescription,
			canonicalUrl: `${getCategoryCanonicalUrl({
				urlSlugs,
				lang,
			})}`,
			isNoIndex: isCategoryNoIndex,
			metaTags: getLangAlternateTags({
				urlSlugs,
				lang,
				queryParamsString,
			}),
			openGraphImageParamters: getCatSubCatOGImageParams({
				store,
				url: currentUrl,
				title: metaTitle || `${heading} | Headout`,
				cityCode,
			}),
			currentUrl,
			scripts: [
				getListPageScriptMeta({
					store,
					params: query,
					listPageInfo: categoryInfo,
					pageType: FILTER_VIEW_PAGE_TYPE.CATEGORY,
					localizedStrings,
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
