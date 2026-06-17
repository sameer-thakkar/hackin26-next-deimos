import React from 'react';
import dynamic from 'next/dynamic';
import {
	getAppCommonPageProps,
	getCommonProps,
	initServerContext,
	loadCommonData,
} from 'Lib/commonServerContext';
import { getCitiesMap as getZCitiesMap } from 'Zustand/slices/cities/utils';

import {
	DEFAULT_LANGUAGE,
	type TLanguages,
} from '@headout/espeon/constants/localisation';

import withPageError from 'HOC/withPageError';

import { BrandLoader } from 'Components/common/brandLoader';
import RenderOneOf from 'Components/common/renderOneOf';

import useCSRLongform from 'Hooks/useCSRLongform';
import { findBlock } from 'Utils/blockUtils';
import {
	checkIfTicketCategory,
	getCategoryCanonicalUrl,
	getCatSubCatOGImageParams,
	getCityIdFromFilterViewUrlSlug,
	removeCategoryDefaultParamsKeys,
} from 'Utils/categoryUtils';
import { isCityCodeNotGlobal, isValidCityId } from 'Utils/cityUtils';
import { isExternalWhitelabel } from 'Utils/hostUtils';
import {
	getFaqSlicesScriptMeta,
	getListPageScriptMeta,
} from 'Utils/metaTagUtils';
import { getPayloadLongFormContent } from 'Utils/payloadUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getLangAlternateTags, isNoIndex } from 'Utils/seoUtils';
import {
	getCategoriesInfoById,
	getCollectionCardById,
	getCollectionCardIdsByCategoryId,
	getDeviceType,
	getHost,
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
	getQueryParamsFromPath,
	getSanitizedQueryParams,
	getStringifiedQueryFromObject,
	isOldQueryParameter,
	normalizeUrl,
} from 'Utils/urlUtils';
import { getZState } from 'Utils/zustandUtils';

import { wrapper } from 'Store/configureStore';
import { fetchBlogPosts } from 'Thunks/blogs';
import {
	fetchCategoriesByCityCode,
	fetchSubcategoryFiltersByCategoryId,
} from 'Thunks/categories';
import { fetchCollections } from 'Thunks/collections';
import { batchFetchPOIInfo } from 'Thunks/poi';
import { fetchProductListByCategoryId } from 'Thunks/productList';
import { fetchReviewsByCityAndCategory } from 'Thunks/review';
import { changePage } from 'Actions/page';
import type { TCollection } from 'ReduxTypes/collection';

import {
	DEVICE_TYPE,
	FILTER_VIEW_PAGE_TYPE,
	GLOBAL_CITY_CODE,
	NEXT_NEW_PRODUCTS_PAGINATION,
	PAGE_TYPE,
	QUERY_PARAM,
	TICKET_CATEGORY_PAGE_SUBCATEGORIES_SECTION_INITIAL_FETCH_COUNT,
} from 'Constants/constants';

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

const CategoryPage = (props: any) => {
	const { payloadLongFormUID } = props;
	const { serverPayloadLongFormContent, ...pagePropsWithoutLFC } = props;

	const payloadLongFormContent = useCSRLongform(
		payloadLongFormUID,
		serverPayloadLongFormContent,
	);
	const componentProps = {
		...pagePropsWithoutLFC,
		payloadLongFormContent,
	};

	const { cityCode } = componentProps;
	const isDesktop = PlatformUtils.isDesktop();
	const isGlobalCategoryPage = cityCode === GLOBAL_CITY_CODE;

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

CategoryPage.displayName = 'CategoryPage';

export const getServerSideProps = wrapper.getServerSideProps(
	store => async (ctx: any) => {
		const context = initServerContext(ctx, store);
		const { query, req } = ctx;
		const asPath = context.asPath;
		const pathname = context.pathname;
		const zStore = context.zStore;
		const { id, cityId, subCategoryIds } = query;
		const lang = (context.lang || DEFAULT_LANGUAGE) as TLanguages;
		const apiLang = getApiString(lang) || getApiString(DEFAULT_LANGUAGE);
		const resolvedCityId = isValidCityId(cityId)
			? cityId
			: getCityIdFromFilterViewUrlSlug(asPath);
		const hasCityId = isValidCityId(resolvedCityId);
		const resolvedQuery =
			hasCityId && !isValidCityId(cityId)
				? { ...query, cityId: resolvedCityId }
				: query;
		const commonDataPromise = loadCommonData(context, store, {
			skipCookieCityHydration: true,
		});
		const cityFromUrlPromise = hasCityId
			? zStore.getState().loadCityDetailById({
					cityId: resolvedCityId,
					language: apiLang,
			  })
			: Promise.resolve(undefined);
		const [, cityFromUrl] = await Promise.all([
			commonDataPromise,
			cityFromUrlPromise,
		]);

		const currentUrl = getCurrentUrl(req);
		const currentUrlPath = pathname;
		const location = getLocationObjectFromRouter(
			resolvedQuery,
			pathname,
			asPath,
		);

		const common = getCommonProps(context);
		let zustandState = getZState(zStore);

		const cityCode: string | undefined = hasCityId
			? cityFromUrl?.cityCode
			: GLOBAL_CITY_CODE;

		const decodedSubCategories =
			typeof subCategoryIds === 'string'
				? decodeURIComponent(subCategoryIds)
				: '';
		const subCategoryList = decodedSubCategories
			? decodedSubCategories
					.split(',')
					.map((c: string) => Number(c))
					.filter(c => !isNaN(c))
			: [];

		if (!cityCode) {
			return { notFound: true };
		}

		const sanitizedQueryParams: Record<string, string> =
			getSanitizedQueryParams(resolvedQuery, [
				QUERY_PARAM.LIMIT,
				QUERY_PARAM.OFFSET,
			]);
		const pageSortingParams = getStringifiedQueryFromObject({
			categoryId: id,
			...addFilterAndSortingKeys(sanitizedQueryParams),
		});
		const isTicketCategory = checkIfTicketCategory({ id });
		const payloadLongFormUID =
			cityCode === GLOBAL_CITY_CODE
				? `glca-${id}`
				: `ca-${id}-${cityCode}`;
		const { changeCity, loadNearByCitiesByCity } = zustandState ?? {};

		const deviceType = getDeviceType(store.getState());
		const host = getHost(store.getState());
		let productListLimit = NEXT_NEW_PRODUCTS_PAGINATION;
		const isUser = !isBot(store.getState());
		if (!isUser) {
			productListLimit = 2 * NEXT_NEW_PRODUCTS_PAGINATION;
		} else if (cityCode && cityCode !== GLOBAL_CITY_CODE) {
			productListLimit = deviceType === DEVICE_TYPE.DESKTOP ? 8 : 4;
		}

		const phase1Fetches: Promise<unknown>[] = [
			store.dispatch(
				fetchCollections({
					lang: apiLang,
					cityCode,
					categoryId: id,
					limit: 10,
				}),
			),
			store.dispatch(changePage(PAGE_TYPE.CATEGORY)),
			store.dispatch(
				fetchProductListByCategoryId({
					cityCode,
					params: pageSortingParams,
					limit: productListLimit,
					lang: apiLang,
					categoryId: id,
					subCategoryIds: subCategoryList,
				}),
			),
			store.dispatch(
				fetchCategoriesByCityCode({
					cityCode: cityCode ?? GLOBAL_CITY_CODE,
					lang: apiLang,
				}),
			),
		];

		if (cityCode && cityCode !== GLOBAL_CITY_CODE && isTicketCategory) {
			phase1Fetches.push(
				store.dispatch(
					fetchSubcategoryFiltersByCategoryId({
						categoryId: id,
						cityCode,
						lang: apiLang,
						minProductCount: 3,
						useCollectionFilter: true,
					}),
				),
			);
		}

		if (cityCode && cityCode !== GLOBAL_CITY_CODE) {
			phase1Fetches.push(
				Promise.resolve(
					changeCity?.({
						cityCode,
						cityId: hasCityId ? resolvedCityId : undefined,
						language: apiLang,
						context: ctx,
					}),
				),
				store.dispatch(
					fetchBlogPosts({ categoryId: id, city: cityCode }),
				),
				Promise.resolve(
					loadNearByCitiesByCity?.({
						cityCode,
						language: apiLang,
					}),
				),
				store.dispatch(
					fetchSubcategoryFiltersByCategoryId({
						categoryId: id,
						cityCode,
						lang: apiLang,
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
			phase1Fetches.push(
				Promise.resolve(
					changeCity?.({
						cityCode: null,
						language: apiLang,
						context: ctx,
					}),
				),
			);
		}

		let payloadLongFormPromise: Promise<any> = Promise.resolve({});
		if (!isUser && !isExternalWhitelabel({ host })) {
			payloadLongFormPromise = getPayloadLongFormContent({
				uid: payloadLongFormUID,
				draft: false,
				lang,
			});
			phase1Fetches.push(payloadLongFormPromise);
		}

		await Promise.all(phase1Fetches);

		// Phase 2: only fetches that genuinely depend on Phase 1 results
		// (POI info needs collection IDs; per-subcategory collections need filter data)
		const pagePromisesList = [];
		if (cityCode && cityCode !== GLOBAL_CITY_CODE) {
			const topCollectionPOIIds = getCollectionCardIdsByCategoryId(
				store.getState(),
				id,
			)
				?.map((collectionId: number) => {
					return getCollectionCardById(
						store.getState(),
						collectionId,
					);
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
									lang: apiLang,
									subCategoryId: id.toString(),
								}),
							),
						);
					});
			}
		}

		await Promise.all(pagePromisesList);

		const serverPayloadLongFormContent = await payloadLongFormPromise;
		const { payloadData } = serverPayloadLongFormContent;
		zustandState = getZState(zStore);

		const isCityNoIndex = isCityCodeNotGlobal(cityCode)
			? getZCitiesMap(zustandState)?.[cityCode]?.noIndex ?? false
			: false;

		const categoryInfo = getCategoriesInfoById(
			store.getState(),
			id,
			cityCode,
		);

		if (!categoryInfo || Object.keys(categoryInfo).length === 0) {
			return { notFound: true };
		}
		const { heading, metaTitle, metaDescription, urlSlugs } = categoryInfo;
		const correctUrlSlug = urlSlugs?.[apiLang];
		if (correctUrlSlug !== currentUrlPath) {
			const normalizedCurrentPath = normalizeUrl(currentUrlPath);
			const normalizedCorrectUrl = normalizeUrl(correctUrlSlug);

			if (normalizedCurrentPath !== normalizedCorrectUrl) {
				const redirectQueryParams =
					getPayloadPreviewRedirectQueryParams(resolvedQuery);

				return {
					redirect: {
						destination: addQueryParamsToUrl(
							correctUrlSlug,
							redirectQueryParams,
						),
						permanent: true,
					},
				};
			}
		}
		const queryParamsString = getStringifiedQueryFromObject(
			removeCategoryDefaultParamsKeys(resolvedQuery),
		);
		const overrideNoIndexForOldQueryParams = isOldQueryParameter(
			getQueryParamsFromPath(asPath),
		);

		const payloadBlocks = payloadData?.data?.content?.blocks;
		const faqBlocks = findBlock({
			payloadBlocks,
			targetBlock: 'accordion',
		});
		const isCategoryNoIndex =
			cityCode && cityCode !== GLOBAL_CITY_CODE
				? isNoIndex({
						isCityNoIndex,
						overrideNoIndexForOldQueryParams,
				  })
				: false;

		return {
			props: {
				...getAppCommonPageProps(common),
				categoryId: id,
				location,
				query: resolvedQuery,
				lang,
				pageSortingParams,
				cityCode,
				isCategoryPage: true,
				pageType: FILTER_VIEW_PAGE_TYPE.CATEGORY,
				payloadLongFormUID,
				serverPayloadLongFormContent,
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
						zState: zustandState,
						url: currentUrl,
						title: metaTitle || `${heading} | Headout`,
						cityCode,
					}),
					currentUrl,
					scripts: [
						getListPageScriptMeta({
							store,
							zState: zustandState,
							params: resolvedQuery,
							listPageInfo: categoryInfo,
							pageType: FILTER_VIEW_PAGE_TYPE.CATEGORY,
							messages: common.messages,
						}),
						...(faqBlocks?.length
							? [getFaqSlicesScriptMeta(faqBlocks)]
							: []),
					],
				},
			},
		};
	},
);

export default withPageError(CategoryPage);
