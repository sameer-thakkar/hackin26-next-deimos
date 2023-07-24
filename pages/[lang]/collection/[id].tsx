import React, { useEffect } from 'react';
import dynamic from 'next/dynamic';
import Error from 'pages/_error';

import { renderError } from 'Server/errors';

import PageLoader from 'Components/common/pageLoader';

import useCSRLongform from 'Hooks/useCSRLongform';
import { sendVariableToDataLayer, trackPageView } from 'Utils/analytics';
import {
	doesCollectionHavePinnedCards,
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
import { saveEntitiesToLocalStorage } from 'Utils/localStorageUtils';
import {
	getBannerImage,
	getCollectionRatingsScriptMeta,
	getFaqSlicesScriptMeta,
	getListPageScriptMeta,
	getVideoScriptMeta,
	VideoMetaInfo,
} from 'Utils/metaTagUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getPrismicSlicesForEntity } from 'Utils/prismicUtils';
import { redirectTo } from 'Utils/redirectUtils';
import {
	getCollectionCardById,
	getDeviceType,
	getProductCard,
} from 'Utils/stateUtils';
import {
	addQueryParamsToUrl,
	getApiString,
	getCurrentUrl,
	getLocationObjectFromRouter,
	getLowerCaseLangCodes,
	getStringifiedQueryFromObject,
} from 'Utils/urlUtils';

import { fetchBlogPosts } from 'Thunks/blogs';
import { fetchCategoriesByCityCode } from 'Thunks/categories';
import { fetchNearByCities } from 'Thunks/city';
import {
	fetchCollectionBasicsByIds,
	fetchCollections,
	fetchCollectionsInfoById,
} from 'Thunks/collections';
import { changeCity } from 'Actions/city';
import { changePage } from 'Actions/page';
import type { Video } from 'ReduxTypes/collection';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	COLLECTION_PAGE_SECTIONS,
	COLLECTION_TYPE,
	DEVICE_TYPE,
	LFC_SLICE_TYPES,
	NEXT_NEW_PRODUCTS_PAGINATION,
	OLD_LAYOUT_COLLECTION_IDS,
	PAGE_TYPE,
	PRODUCTS_GRID_DEFAULT_COUNT,
	RECENTLY_VIEWED_ENTITIES,
	SEARCH_ENTITY_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

const getCollectionImageData = ({ state, id }: any) => {
	const collectionData = getCollectionCardById(state, id);
	const imageUrl = collectionData?.cardImageUrl;
	return getBannerImage({
		imageUrl,
		width: 768,
		desktopImageHeight: 479,
		mobileImageHeight: 895,
	});
};

// @ts-expect-error TS(7031): Binding element 'state' implicitly has an 'any' ty... Remove this comment to see the full error message
const getOpenGraphImageParamters = ({ state, id, url, title }) => {
	const imageData = getCollectionImageData({ state, id });
	let params = { url, title, imageData: {} };
	if ((imageData as any)?.image) {
		params.imageData = imageData;
	}
	return params;
};

const CollectionsDesktopPage = dynamic(
	() => import('Containers/desktop/collectionsPage'),
	{
		// @ts-expect-error TS(2322): Type '({ className, textToDisplay }: Props) => JSX... Remove this comment to see the full error message
		loading: PageLoader,
	},
);
const CollectionsMobilePage = dynamic(
	() => import('Containers/mobile/collectionsPage'),
	{
		// @ts-expect-error TS(2322): Type '({ className, textToDisplay }: Props) => JSX... Remove this comment to see the full error message
		loading: PageLoader,
	},
);

const CollectionsPage = (props: any) => {
	const {
		collectionInfo,
		id,
		query = {},
		error,
		statusCode,
		prismicLongFormUID,
	} = props;
	const { serverPrismicLongFormContent, ...pagePropsWithoutLFC } = props;
	const { lang = 'en' } = query;
	const isDesktop = PlatformUtils.isDesktop();

	const prismicLongFormContent = useCSRLongform(
		prismicLongFormUID,
		serverPrismicLongFormContent,
	);
	const componentProps = {
		...pagePropsWithoutLFC,
		prismicLongFormContent,
	};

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
				searchType: SEARCH_ENTITY_TYPE.COLLECTION,
				entityType: SEARCH_ENTITY_TYPE.COLLECTION,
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
			const carouselSections =
				collectionSectionProductMap[COLLECTION_PAGE_SECTIONS.CAROUSEL];
			// #REVERT: add IS_PINNED_CARD_PRESENT back here
			sendVariableToDataLayer({
				name: ANALYTICS_PROPERTIES.IS_COMPARISON_CARD_PRESENT,
				value: isDesktop
					? !!(picksInfoIds?.length >= 1 && picksInfoIds.length <= 3)
					: !!(
							picksInfoIds?.length >= 1 &&
							picksInfoIds?.length <= 3 &&
							!sectionTourGroupIds.length &&
							!carouselSections.length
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
		<CollectionsDesktopPage {...componentProps} />
	) : (
		<CollectionsMobilePage {...componentProps} />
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
}: any) => {
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const currentUrlPath = asPath.split('?')[0];
	const isServer = !!req;
	const {
		lang,
		id,
		isRWFallbackLang: _filteredRWFallbackLang,
		...restQueryParams
	} = query;
	const redirectInfo = getRedirectionCollectionToCategoryInfo(id);
	if (localizedStrings) {
		strings.setContent({
			default: localizedStrings,
		});
	}
	const deviceType = getDeviceType(store.getState());

	if (redirectInfo) {
		const { targetPage, targetId, cityId } = redirectInfo;
		switch (targetPage) {
			case 'Category':
				return redirectTo(
					res,
					addQueryParamsToUrl(
						`/${lang ? `${lang}/` : ''}-ca-${targetId}~${cityId}/`,
						restQueryParams,
					),
					301,
				);
			case 'SubCategory':
				return redirectTo(
					res,
					addQueryParamsToUrl(
						`/${lang ? `${lang}/` : ''}-sc-${targetId}~${cityId}/`,
						restQueryParams,
					),
					301,
				);
			case 'Collection':
				return redirectTo(
					res,
					addQueryParamsToUrl(
						`/${lang ? `${lang}/` : ''}-c-${targetId}/`,
						restQueryParams,
					),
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
	const isOldLayoutCollection = OLD_LAYOUT_COLLECTION_IDS.includes(
		Number(id),
	);
	const earlyCollectionFetchPromise = store.dispatch(
		fetchCollectionsInfoById({
			id,
			params: paginationParams,
			lang,
			limit: isOldLayoutCollection
				? NEXT_NEW_PRODUCTS_PAGINATION
				: PRODUCTS_GRID_DEFAULT_COUNT,
			...(isOldLayoutCollection && {
				includeUnavailable: true,
				includeCarouselSections: true,
			}),
		}),
	);
	store.dispatch(changePage(PAGE_TYPE.COLLECTION));
	await store.dispatch(
		fetchCollectionBasicsByIds({
			collectionIds: id,
			lang,
		}),
	);

	const collectionBasicInfo = getCollectionCardById(store.getState(), id);
	if (collectionBasicInfo && collectionBasicInfo.apiError) {
		const {
			apiError: { statusCode },
			// @ts-ignore
		} = collectionInfo;
		return renderError(res, statusCode);
	}

	const {
		noIndex: collectionNoIndexTag,
		cityCode,
		urlSlugs: urlSlugsMutable,
		supportedLanguages: unFormattedSupportedLanguages,
		title,
		metaDescription,
		ratingsInfo,
	} = collectionBasicInfo;

	const currentCity = store.getState()?.city?.citiesMap?.[cityCode];
	const {
		latitude: cityLatitude,
		longitude: cityLongitude,
		noIndex: isCityNoIndex,
	} = currentCity || {};
	const supportedLanguages = getLowerCaseLangCodes(
		unFormattedSupportedLanguages,
	);
	const overrideNoIndexForOldQueryParams = isOldQueryParameter(
		getQueryParamsFromPath(asPath),
	);

	const correctUrlSlug = urlSlugsMutable[getApiString(lang) || 'EN'];
	if (correctUrlSlug !== currentUrlPath) {
		return redirectTo(
			res,
			addQueryParamsToUrl(correctUrlSlug, restQueryParams),
			301,
		);
	}
	const urlSlugs = urlSlugsMutable;
	const pagePromisesList = [
		earlyCollectionFetchPromise,
		store.dispatch(changeCity({ cityCode })),
		store.dispatch(fetchCollections({ cityCode, lang, limit: 10 })),
		store.dispatch(fetchCategoriesByCityCode({ cityCode, lang })),
		store.dispatch(fetchBlogPosts({ collectionId: id })),
		store.dispatch(
			fetchNearByCities({
				cityLatitude,
				cityLongitude,
				cityCode,
			}),
		),
	];
	let prismicLongFormUID = `c-${id}`;
	if (isServer) {
		pagePromisesList.push(
			getPrismicSlicesForEntity({ id: prismicLongFormUID, lang, req }),
		);
	}

	const promiseResponsesList = await Promise.all(pagePromisesList);
	const collectionInfo = store.getState()['collectionsStore']['byId'][id];
	if (collectionInfo && collectionInfo.apiError) {
		const {
			apiError: { statusCode },
		} = collectionInfo;
		return renderError(res, statusCode);
	}

	const { displayName, subtext, heroImageUrl, videos } = collectionInfo;
	const redirectedTourId = getRedirectedExperienceId(collectionInfo);
	if (redirectedTourId) {
		const tourUrlSlug = getProductCard(store.getState(), redirectedTourId)
			?.urlSlugs?.[getApiString(lang) || 'EN'];
		return redirectTo(
			res,
			addQueryParamsToUrl(tourUrlSlug, restQueryParams),
			301,
		);
	}

	const serverPrismicLongFormContent =
		promiseResponsesList.find(result => !!result?.slices) ?? {};
	const { slices } = serverPrismicLongFormContent;

	const queryParamsString = getStringifiedQueryFromObject(
		removeCategoryDefaultParamsKeys(query),
	);

	const isCollectionNoIndex = isNoIndex({
		isCityNoIndex,
		lang,
		overrideNoIndexForOldQueryParams,
		supportedLanguages: unFormattedSupportedLanguages,
		noIndexTag: collectionNoIndexTag,
	});
	const faqSlices = slices?.length
		? slices.filter(
				({ slice_type }: any) => slice_type === LFC_SLICE_TYPES.FAQ_ROW,
		  )
		: [];
	let videoData: VideoMetaInfo | null = null;
	if (videos?.length > 0) {
		const { url, metadata } = videos[0] as Video;
		const { videoDuration: duration, uploadDate } = metadata;
		const isVideoAvailableOnUI =
			deviceType === DEVICE_TYPE.MOBILE
				? doesCollectionHavePinnedCards(collectionInfo)
				: true;

		videoData =
			duration && uploadDate && isVideoAvailableOnUI
				? {
						url,
						name: displayName,
						description: subtext,
						thumbnailUrl: heroImageUrl,
						duration,
						uploadDate,
				  }
				: null;
	}

	return {
		id,
		location,
		query,
		lang,
		cityCode,
		paginationParams,
		collectionInfo,
		prismicLongFormUID,
		serverPrismicLongFormContent,
		helmetFunctions: {
			title,
			metaDescription,
			canonicalUrl: `${getCollectionCanonicalUrl({
				urlSlugs,
				lang,
			})}`,
			isNoIndex: isCollectionNoIndex,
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
					localizedStrings,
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
				...(videoData ? [getVideoScriptMeta(videoData)] : []),
			],
		},
	};
};

export default CollectionsPage;
