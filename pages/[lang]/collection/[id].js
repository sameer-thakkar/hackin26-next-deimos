/* Node Dependencies */
import React from 'react';
import dynamic from 'next/dynamic';
import { fromJS } from 'immutable';

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import { getDiscoverableCityCodes, getProductCard } from 'Utils/stateUtils';
import {
	getApiString,
	getCurrentUrl,
	getLocationObjectFromRouter,
	getStringifiedQueryFromObject,
	isAmpUrl,
} from 'Utils/urlUtils';
import { PrismicClient } from 'config/prismic-config';
import { groupSlices } from 'Utils/prismicUtils';
import { trackPageView } from 'Utils/analytics';
import { renderError } from 'Server/errors';
import {
	getCollectionCanonicalUrl,
	getLangAlternateTags,
	getPaginationParams,
	isNoIndex,
	getRedirectionCollectionToCategoryInfo,
	getRedirectedExperienceId,
	removeCategoryDefaultParamsKeys,
	isOldQueryParameter,
	getQueryParamsFromPath,
} from 'Utils/collectionsUtils';
import { saveEntitiesToLocalStorage } from 'Utils/cityUtils';
import { redirectTo } from 'Utils/redirectUtils';
import { getListPageScriptMeta } from 'Utils/metaTagUtils';

/* Redux Store */
import { changePage } from 'Actions/page';
import { injectReducers, withReducers } from 'Store/injectReducers';
import { banners } from 'Reducers/banner';
import { productList } from 'Reducers/productList';
import { productStore, similarProductStore } from 'Reducers/product';
import { reviewStore } from 'Reducers/review';
import { pricingStore } from 'Reducers/pricing';
import { bookings } from 'Reducers/booking';
import { changeCity } from 'Actions/city';
import { categoriesStore } from 'Reducers/categories';
import {
	fetchCollectionsInfoById,
	fetchCollectionsInfoByCityCode,
} from 'Thunks/collections';
import { collectionsStore } from 'Reducers/collections';
import { fetchingStatus } from 'Reducers/fetch';
import { fetchCategoriesByCityCode } from 'Thunks/categories';

/* Constants */
import {
	COLLECTION_PAGE_SECTIONS,
	COLLECTION_TYPE,
	NEXT_NEW_PRODUCTS_PAGINATION,
	PAGE_TYPE,
	PRISMIC_CUSTOM_TYPES,
	PRISMIC_LANG_MAP,
	RECENTLY_VIEWED_ENTITIES,
} from 'Constants/constants';

/* Components/Containers */
import PageLoader from 'Components/common/pageLoader';
import Error from 'pages/_error';
const CollectionsDesktopPage = dynamic(
	() => import('Containers/desktop/collectionsPage'),
	{
		loading: PageLoader,
	},
);
const CollectionsMobilePage = dynamic(
	() => import('Containers/mobile/collectionsPage'),
	{
		loading: PageLoader,
	},
);

const CollectionsPage = props => {
	const { collectionInfo, id, query = {} } = props;
	const { lang = 'en' } = query;
	React.useEffect(() => {
		if (id && collectionInfo) {
			const {
				id,
				cityCode,
				displayName,
				urlSlugs,
				collectionSectionProductMap,
			} = collectionInfo;
			const recentlyViewedCollectionObj = {
				id,
				pageAsPath: urlSlugs[getApiString(lang) || 'EN'],
				displayName,
				cityCode,
				searchType: 'collections',
			};
			if (
				recentlyViewedCollectionObj &&
				!recentlyViewedCollectionObj.pageAsPath
			) {
				recentlyViewedCollectionObj.pageAsPath =
					urlSlugs[getApiString(lang) || 'EN'];
			}
			saveEntitiesToLocalStorage({
				key: RECENTLY_VIEWED_ENTITIES,
				value: recentlyViewedCollectionObj,
			});

			const comparisonTableInfo =
				collectionSectionProductMap[
					COLLECTION_PAGE_SECTIONS.HEADOUT_PICKS
				];
			const { tourGroupIds: picksInfoIds } = comparisonTableInfo;
			const sectionsInfo =
				collectionSectionProductMap[
					COLLECTION_PAGE_SECTIONS.COLLECTION
				];
			const { tourGroupIds: sectionTourGroupIds } = sectionsInfo;

			trackPageView({
				pageType: PAGE_TYPE.COLLECTION,
				'Layout Type': COLLECTION_TYPE.POI,
				'Headout Picks': picksInfoIds.length,
				'Experiences Shown': sectionTourGroupIds.length,
			});
		}
	}, [id]);

	if (props.error) return <Error statusCode={props.statusCode} />;

	return PlatformUtils.isDesktop() ? (
		<CollectionsDesktopPage {...props} />
	) : (
		<CollectionsMobilePage {...props} />
	);
};

CollectionsPage.displayName = 'CollectionPage';

const reducers = {
	banners,
	productList,
	similarProductStore,
	productStore,
	reviewStore,
	pricingStore,
	bookings,
	collectionsStore,
	categoriesStore,
	fetchingStatus,
};

CollectionsPage.getInitialProps = async ({
	store,
	query,
	pathname,
	asPath,
	req,
	res,
}) => {
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const currentUrlPath = asPath.split('?')[0];
	const { lang, id } = query;
	const redirectInfo = getRedirectionCollectionToCategoryInfo(id);
	if (redirectInfo) {
		const { targetPage, targetId, cityId } = redirectInfo;
		switch (targetPage) {
			case 'Category':
				return redirectTo(
					res,
					`/${lang ? `${lang}/` : ''}-ca-${targetId}~${cityId}/`,
					301,
				);
			case 'SubCategory':
				return redirectTo(
					res,
					`/${lang ? `${lang}/` : ''}-sc-${targetId}~${cityId}/`,
					301,
				);
			case 'Collection':
				return redirectTo(
					res,
					`/${lang ? `${lang}/` : ''}-c-${targetId}/`,
					301,
				);
			default:
				break;
		}
	}
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const isAmp = isAmpUrl(query);
	injectReducers(store, reducers);
	const paginationParams = getPaginationParams({
		query,
		id,
		type: COLLECTION_PAGE_SECTIONS.COLLECTION,
	});
	await store.dispatch(changePage(PAGE_TYPE.COLLECTION));
	await store.dispatch(
		fetchCollectionsInfoById({
			id,
			params: paginationParams,
			lang,
			limit: NEXT_NEW_PRODUCTS_PAGINATION,
		}),
	);
	const collectionInfo = store.getState().toJS()['collectionsStore']['byId'][
		id
	];
	if (collectionInfo && collectionInfo.apiError) {
		const {
			apiError: { statusCode },
		} = collectionInfo;
		return renderError(res, statusCode);
	}
	const {
		cityCode,
		title,
		metaDescription,
		urlSlugs: urlSlugsMutable,
		noIndex,
	} = collectionInfo;
	const overrideNoIndexForOldQueryParams =
		isOldQueryParameter(getQueryParamsFromPath(asPath)) || noIndex;
	const redirectedTourId = getRedirectedExperienceId(collectionInfo);
	if (redirectedTourId) {
		const tourUrlSlug = getProductCard(
			store.getState(),
			redirectedTourId,
		)?.getIn(['urlSlugs', getApiString(lang) || 'EN']);
		return redirectTo(res, tourUrlSlug, 301);
	}
	const correctUrlSlug = urlSlugsMutable[getApiString(lang) || 'EN'];
	if (correctUrlSlug !== currentUrlPath) {
		return redirectTo(res, `${correctUrlSlug}`, 301);
	}
	const urlSlugs = fromJS(urlSlugsMutable);
	const discoverableCityCodes = getDiscoverableCityCodes(store.getState());
	const isCityDiscoverable = discoverableCityCodes.includes(cityCode);
	await Promise.all([
		store.dispatch(changeCity({ cityCode })),
		store.dispatch(
			fetchCollectionsInfoByCityCode({ cityCode, lang, limit: 20 }),
		),
		store.dispatch(fetchCategoriesByCityCode({ cityCode, lang })),
	]);
	const queryParamsString = getStringifiedQueryFromObject(
		removeCategoryDefaultParamsKeys(query),
	);
	const {
		slices,
		categoryHeadingOverride,
		categorySubtextOverride,
		lfcSuffixOverride,
	} =
		(await PrismicClient(req)
			.getByUID(PRISMIC_CUSTOM_TYPES.HO_CATEGORY_CONTENT, id, {
				lang: PRISMIC_LANG_MAP[lang || 'en'] || PRISMIC_LANG_MAP.en,
			})
			.then(async prismicDoc => {
				if (!prismicDoc) return;
				const { data: categoryBody } = prismicDoc;
				if (categoryBody && categoryBody.content_framework.id) {
					const {
						meta_description_override: metaDescriptionOverride,
						meta_title_override: metaTitleOverride,
						category_heading_override: categoryHeadingOverride,
						category_subtext_override: categorySubtextOverride,
						lfc_suffix_override: lfcSuffixOverride,
					} = categoryBody;
					const contentFramework = await PrismicClient(req).getByID(
						categoryBody.content_framework.id,
					);
					let slices;
					if (contentFramework) {
						const {
							data: { body: cfBody },
						} = contentFramework;
						slices = groupSlices(cfBody);
					}
					return {
						slices,
						metaDescriptionOverride,
						metaTitleOverride,
						categoryHeadingOverride,
						categorySubtextOverride,
						lfcSuffixOverride,
					};
				}
			})
			.catch(() => {
				return {};
			})) || {};
	return {
		id,
		location,
		query,
		lang,
		cityCode,
		paginationParams,
		collectionInfo,
		isAmp,
		prismicCategoryContent: {
			slices,
			categoryHeadingOverride,
			categorySubtextOverride,
			lfcSuffixOverride,
		},
		helmetFunctions: {
			title,
			metaDescription,
			canonicalUrl: `${getCollectionCanonicalUrl({
				urlSlugs,
				lang,
			})}${queryParamsString ? `?${queryParamsString}` : ''}`,
			isNoIndex: isNoIndex({
				isCityDiscoverable,
				overrideNoIndexForOldQueryParams,
			}),
			metaTags: getLangAlternateTags({
				urlSlugs,
				lang,
				isAmp: isAmp,
				queryParamsString,
			}),
			currentUrl,
			scripts: await getListPageScriptMeta({
				store,
				params: query,
				listPageInfo: collectionInfo,
			}),
		},
	};
};

export const config = { amp: 'hybrid' };

export default withReducers(CollectionsPage, reducers);
