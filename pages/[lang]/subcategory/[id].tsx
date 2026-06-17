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
	getCatSubCatOGImageParams,
	getCityIdFromFilterViewUrlSlug,
	getSubCategoryCanonicalUrl,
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
	getDeviceType,
	getHost,
	getSubCategoriesInfoById,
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
import { fetchCategoriesByCityCode } from 'Thunks/categories';
import { fetchCollections } from 'Thunks/collections';
import { fetchProductListBySubCategoryId } from 'Thunks/productList';
import { fetchReviewsByCityAndSubCategory } from 'Thunks/review';
import { changePage } from 'Actions/page';

import {
	DEVICE_TYPE,
	FILTER_VIEW_PAGE_TYPE,
	GLOBAL_CITY_CODE,
	NEXT_NEW_PRODUCTS_PAGINATION,
	PAGE_TYPE,
	QUERY_PARAM,
} from 'Constants/constants';

type TPayloadLongFormServerResponse = Awaited<
	ReturnType<typeof getPayloadLongFormContent>
>;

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

const SubCategoryPage = (props: any) => {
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

	const { isGlobalSubCategoryPage } = componentProps;

	const isDesktop = PlatformUtils.isDesktop();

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

export const getServerSideProps = wrapper.getServerSideProps(
	store => async (ctx: any) => {
		const context = initServerContext(ctx, store);
		const { query, req } = ctx;
		const asPath = context.asPath;
		const pathname = context.pathname;
		const zStore = context.zStore;
		const { id, cityId } = query;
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
		const isBotUser = common.isBot;
		const host = getHost(store.getState());

		const cityCode: string | undefined = hasCityId
			? cityFromUrl?.cityCode
			: GLOBAL_CITY_CODE;

		if (!cityCode) {
			return { notFound: true };
		}

		const sanitizedQueryParams: Record<string, string> =
			getSanitizedQueryParams(resolvedQuery, [
				QUERY_PARAM.LIMIT,
				QUERY_PARAM.OFFSET,
			]);
		const pageSortingParams = getStringifiedQueryFromObject({
			subCategoryId: id,
			...addFilterAndSortingKeys(sanitizedQueryParams),
		});
		const payloadLongFormUID =
			cityCode === GLOBAL_CITY_CODE
				? `glsc-${id}`
				: `sc-${id}-${cityCode}`;
		const { changeCity, loadNearByCitiesByCity } = zustandState ?? {};

		const deviceType = getDeviceType(store.getState());
		let productListLimit = NEXT_NEW_PRODUCTS_PAGINATION;
		const isUser = !isBot(store.getState());
		productListLimit = !isUser
			? 2 * NEXT_NEW_PRODUCTS_PAGINATION
			: productListLimit;

		if (cityCode && cityCode !== GLOBAL_CITY_CODE && isUser) {
			productListLimit = deviceType === DEVICE_TYPE.DESKTOP ? 8 : 4;
		}

		const pagePromisesList: Promise<unknown>[] = [];
		if (cityCode && cityCode !== GLOBAL_CITY_CODE) {
			pagePromisesList.push(
				Promise.resolve(
					changeCity?.({
						cityCode,
						cityId: hasCityId ? resolvedCityId : undefined,
						context: ctx,
						language: lang,
					}),
				),
				store.dispatch(
					fetchBlogPosts({ subCategoryId: id, city: cityCode }),
				),
				Promise.resolve(
					loadNearByCitiesByCity?.({
						cityCode,
						language: lang,
					}),
				),
				store.dispatch(
					fetchReviewsByCityAndSubCategory({
						city: cityCode,
						subCategoryId: id,
						limit: 8,
					}),
				),
			);
		} else {
			pagePromisesList.push(
				Promise.resolve(
					changeCity?.({
						cityCode: null,
						context: ctx,
						language: lang,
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

		if (isBotUser && !isExternalWhitelabel({ host })) {
			pagePromisesList.push(
				getPayloadLongFormContent({
					uid: payloadLongFormUID,
					draft: false,
					lang,
				}),
			);
		}

		const promiseResponsesList = await Promise.all(pagePromisesList);
		const serverPayloadLongFormContent: TPayloadLongFormServerResponse =
			(promiseResponsesList.find(
				(result): result is TPayloadLongFormServerResponse =>
					typeof result === 'object' &&
					result !== null &&
					Boolean(
						(result as TPayloadLongFormServerResponse).payloadData,
					),
			) ?? {}) as TPayloadLongFormServerResponse;

		const { payloadData } = serverPayloadLongFormContent;
		zustandState = getZState(zStore);

		const isCityNoIndex = isCityCodeNotGlobal(cityCode)
			? getZCitiesMap(zustandState)?.[cityCode]?.noIndex ?? false
			: false;

		const subCategoryInfo = getSubCategoriesInfoById(
			store.getState(),
			id,
			cityCode,
		);
		if (!subCategoryInfo) {
			return { notFound: true };
		}
		const { heading, metaTitle, metaDescription, categoryId, urlSlugs } =
			subCategoryInfo;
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
		const isSubcategoryNoIndex = isCityCodeNotGlobal(cityCode)
			? isNoIndex({
					isCityNoIndex,
					overrideNoIndexForOldQueryParams,
			  })
			: false;
		const payloadBlocks = payloadData?.data?.content?.blocks;
		const faqBlocks = findBlock({
			payloadBlocks,
			targetBlock: 'accordion',
		});

		return {
			props: {
				...getAppCommonPageProps(common),
				categoryId,
				location,
				query: resolvedQuery,
				lang,
				pageSortingParams,
				cityCode,
				isSubCategoryPage: true,
				isGlobalSubCategoryPage: cityCode === GLOBAL_CITY_CODE,
				pageType: FILTER_VIEW_PAGE_TYPE.SUB_CATEGORY,
				subCategoryId: id,
				serverPayloadLongFormContent,
				payloadLongFormUID,
				productListLimit,
				helmetFunctions: {
					title: metaTitle || `${heading} | Headout`,
					metaDescription,
					canonicalUrl: `${getSubCategoryCanonicalUrl({
						urlSlugs,
						lang,
					})}`,
					openGraphImageParamters: getCatSubCatOGImageParams({
						zState: zustandState,
						url: currentUrl,
						title: metaTitle || `${heading} | Headout`,
						cityCode,
					}),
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
							zState: zustandState,
							params: resolvedQuery,
							listPageInfo: subCategoryInfo,
							pageType: FILTER_VIEW_PAGE_TYPE.SUB_CATEGORY,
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

export default withPageError(SubCategoryPage);
