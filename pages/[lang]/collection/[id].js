/* Node Dependencies */
import React, { useEffect } from 'react';
import Router from 'next/router';
import dynamic from 'next/dynamic';

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import { getDiscoverableCityCodes, getProductCard } from 'Utils/stateUtils';
import {
	getApiString,
	getCurrentUrl,
	getLocationObjectFromRouter,
	getStringifiedQueryFromObject,
	getLowerCaseLangCodes,
} from 'Utils/urlUtils';
import { getPrismicSlicesForEntity } from 'Utils/prismicUtils';
import { sendVariableToDataLayer, trackPageView } from 'Utils/analytics';
import { renderError } from 'Server/errors';
import {
	getCollectionCanonicalUrl,
	getLangAlternateTags,
	getPaginationParams,
	getQueryParamsFromPath,
	getRedirectedExperienceId,
	getRedirectionCollectionToCategoryInfo,
	isNoIndex,
	isOldQueryParameter,
	removeCategoryDefaultParamsKeys,
	shouldShowCollectionRating,
} from 'Utils/collectionsUtils';
import { saveEntitiesToLocalStorage } from 'Utils/cityUtils';
import { redirectTo } from 'Utils/redirectUtils';
import {
	getCollectionRatingsScriptMeta,
	getFaqSlicesScriptMeta,
	getListPageScriptMeta,
	getBannerImage,
} from 'Utils/metaTagUtils';

/* Redux Store */
import { changePage } from 'Actions/page';
import { changeCity } from 'Actions/city';
import { fetchCollections, fetchCollectionsInfoById } from 'Thunks/collections';
import { fetchCategoriesByCityCode } from 'Thunks/categories';
import { fetchBlogPosts } from 'Thunks/blogs';
import { fetchNearByCities } from 'Thunks/city';

/* Constants */
import { strings } from 'Constants/strings';
import {
	COLLECTION_PAGE_SECTIONS,
	COLLECTION_TYPE,
	LFC_SLICE_TYPES,
	NEXT_NEW_PRODUCTS_PAGINATION,
	PAGE_TYPE,
	RECENTLY_VIEWED_ENTITIES,
	WANDERFEST,
} from 'Constants/constants';
import { ANALYTICS_PROPERTIES } from 'Constants/analytics';

/* Components/Containers */
import PageLoader from 'Components/common/pageLoader';
import Error from 'pages/_error';

const getCollectionImageData = ({ state, id }) => {
	const collectionData = state.collectionsStore?.byCardIds?.[id];
	const imageUrl = collectionData?.cardImageUrl;
	return getBannerImage({
		imageUrl,
		width: 768,
		desktopImageHeight: 479,
		mobileImageHeight: 895,
	});
};

const getOpenGraphImageParamters = ({ state, id, url, title }) => {
	const imageData = getCollectionImageData({ state, id });
	let params = { url, title, imageData: {} };
	if (imageData?.image) {
		params.imageData = imageData;
	}
	return params;
};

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
	const { collectionInfo, id, query = {}, error, statusCode } = props;
	const { lang = 'en' } = query;
	const isDesktop = PlatformUtils.isDesktop();

	useEffect(() => {
		if (id === String(WANDERFEST.COLLECTION_ID)) {
			Router.replace(WANDERFEST.LANDING_PAGE_URL);
		}
	}, [id]);

	useEffect(() => {
		if (id && collectionInfo) {
			const {
				id,
				cityCode,
				displayName,
				urlSlugs,
				collectionSectionProductMap,
				cardImageUrl,
				heroImageUrl,
			} = collectionInfo;
			const recentlyViewedCollectionObj = {
				id,
				pageAsPath: urlSlugs[getApiString(lang) || 'EN'],
				displayName,
				cityCode,
				searchType: 'collections',
				imageUrl: heroImageUrl || cardImageUrl,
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
			const carousalSections =
				collectionSectionProductMap[COLLECTION_PAGE_SECTIONS.CAROUSAL];
			const pinnedCardsInfo =
				collectionSectionProductMap[
					COLLECTION_PAGE_SECTIONS.PINNED_CARDS
				];
			const { tourGroupIds: pinnedCardsId } = pinnedCardsInfo;

			sendVariableToDataLayer({
				name: ANALYTICS_PROPERTIES.IS_PINNED_CARD_PRESENT,
				value: !!(pinnedCardsId?.length && pinnedCardsId.length === 1),
			});
			sendVariableToDataLayer({
				name: ANALYTICS_PROPERTIES.IS_COMPARISON_CARD_PRESENT,
				value: isDesktop
					? !!(picksInfoIds?.length >= 1 && picksInfoIds.length <= 3)
					: !!(
							picksInfoIds?.length >= 1 &&
							picksInfoIds?.length <= 3 &&
							!sectionTourGroupIds.length &&
							!carousalSections.length
					  ),
			});

			trackPageView({
				pageType: PAGE_TYPE.COLLECTION,
				'Layout Type': COLLECTION_TYPE.POI,
				'Headout Picks': picksInfoIds.length,
				'Experiences Shown': sectionTourGroupIds.length,
			});
		}
	}, [id]);

	if (error) return <Error statusCode={statusCode} />;

	return isDesktop ? (
		<CollectionsDesktopPage {...props} />
	) : (
		<CollectionsMobilePage {...props} />
	);
};

CollectionsPage.displayName = 'CollectionPage';

CollectionsPage.getInitialProps = async ({
	store,
	query,
	pathname,
	asPath,
	req,
	res,
	localizedStrings,
}) => {
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const currentUrlPath = asPath.split('?')[0];
	const { lang, id } = query;
	const redirectInfo = getRedirectionCollectionToCategoryInfo(id);
	if (localizedStrings) {
		strings.setContent({
			default: localizedStrings,
		});
	}

	if (id === String(WANDERFEST.COLLECTION_ID)) {
		return redirectTo(res, WANDERFEST.LANDING_PAGE_URL, 301);
	}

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
	const collectionInfo = store.getState()['collectionsStore']['byId'][id];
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
		supportedLanguages: unFormattedSupportedLanguages,
		ratingsInfo,
	} = collectionInfo;
	const currentCity = store.getState()?.city?.citiesMap?.[cityCode];
	const cityLatitude = currentCity?.latitude;
	const cityLongitude = currentCity?.longitude;
	const supportedLanguages = getLowerCaseLangCodes(
		unFormattedSupportedLanguages,
	);
	const overrideNoIndexForOldQueryParams =
		isOldQueryParameter(getQueryParamsFromPath(asPath)) || noIndex;
	const redirectedTourId = getRedirectedExperienceId(collectionInfo);
	if (redirectedTourId) {
		const tourUrlSlug = getProductCard(store.getState(), redirectedTourId)
			?.urlSlugs?.[getApiString(lang) || 'EN'];
		return redirectTo(res, tourUrlSlug, 301);
	}
	const correctUrlSlug = urlSlugsMutable[getApiString(lang) || 'EN'];
	if (correctUrlSlug !== currentUrlPath) {
		return redirectTo(res, `${correctUrlSlug}`, 301);
	}
	const urlSlugs = urlSlugsMutable;
	const discoverableCityCodes = getDiscoverableCityCodes(store.getState());
	const isCityDiscoverable = discoverableCityCodes.includes(cityCode);
	await Promise.all([
		store.dispatch(changeCity({ cityCode })),
		store.dispatch(fetchCollections({ cityCode, lang, limit: 20 })),
		store.dispatch(fetchCategoriesByCityCode({ cityCode, lang })),
		store.dispatch(fetchBlogPosts({ collectionId: id })),
		store.dispatch(
			fetchNearByCities({
				cityLatitude,
				cityLongitude,
				cityCode,
			}),
		),
	]);
	const queryParamsString = getStringifiedQueryFromObject(
		removeCategoryDefaultParamsKeys(query),
	);
	const {
		slices,
		entityHeadingOverride,
		entitySubtextOverride,
		lfcSuffixOverride,
		wrapInFAQSchema,
	} = await getPrismicSlicesForEntity({ id: `c-${id}`, lang, req });
	const faqSlices = slices?.length
		? slices.filter(
				({ slice_type }) => slice_type === LFC_SLICE_TYPES.FAQ_ROW,
		  )
		: [];

	return {
		id,
		location,
		query,
		lang,
		cityCode,
		paginationParams,
		collectionInfo,
		prismicLongFormContent: {
			slices,
			entityHeadingOverride,
			entitySubtextOverride,
			lfcSuffixOverride,
			wrapInFAQSchema,
		},
		helmetFunctions: {
			title,
			metaDescription,
			canonicalUrl: `${getCollectionCanonicalUrl({
				urlSlugs,
				lang,
				supportedLanguages,
			})}`,
			isNoIndex: isNoIndex({
				isCityDiscoverable,
				overrideNoIndexForOldQueryParams,
				supportedLanguages: unFormattedSupportedLanguages,
				lang,
			}),
			metaTags: getLangAlternateTags({
				urlSlugs,
				lang,
				queryParamsString,
				supportedLanguages,
			}),
			openGraphImageParamters: getOpenGraphImageParamters({
				state: store.getState(),
				id,
				url: currentUrl,
				title,
			}),
			currentUrl,
			scripts: [
				getListPageScriptMeta({
					store,
					params: query,
					listPageInfo: collectionInfo,
					pageType: PAGE_TYPE.COLLECTION,
				}),
				...(shouldShowCollectionRating(ratingsInfo)
					? [
							getCollectionRatingsScriptMeta({
								collection: collectionInfo,
							}),
					  ]
					: []),
				...(faqSlices.length
					? [getFaqSlicesScriptMeta({ slices: faqSlices })]
					: []),
			],
		},
	};
};

export default CollectionsPage;
