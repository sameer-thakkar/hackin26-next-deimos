import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';

import { renderError } from 'Server/errors';

import {
	ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_DEFAULT_LIMIT,
	ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_DEFAULT_OFFSET,
	ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_PRODUCT_LIST_IDENTIFIER,
} from 'Containers/common/entertainmentCollectionPage/constants';
import { UNSUPPORTED_PRISMIC_COLLECTION_LFC_LANGUAGES } from 'Containers/desktop/collectionsPage/constants';

import { BrandLoader } from 'Components/common/brandLoader';

import useCSRLongform from 'Hooks/useCSRLongform';
import { sendVariableToDataLayer, trackPageView } from 'Utils/analytics';
import {
	canShowRatingsLabelInProductsCard,
	doesCollectionHavePinnedCards,
	getCollectionCanonicalUrl,
	getCollectionSectionTGIDs,
	getLangAlternateTags,
	getPaginationParams,
	getQueryParamsFromPath,
	isNoIndex,
	isOldQueryParameter,
	isValidUTM,
	removeCategoryDefaultParamsKeys,
	shouldShowCollectionRating,
} from 'Utils/collectionsUtils';
import fetchWrapper from 'Utils/fetchWrapper';
import { saveEntitiesToLocalStorage } from 'Utils/localStorageUtils';
import type { VideoMetaInfo } from 'Utils/metaTagUtils';
import {
	getBannerImage,
	getCollectionRatingsScriptMeta,
	getFaqSlicesScriptMeta,
	getListPageScriptMeta,
	getVideoScriptMeta,
} from 'Utils/metaTagUtils';
import { getPrismicSlicesFromApi } from 'Utils/prismicUtils';
import { checkProductBoostersAvailability } from 'Utils/productBoostersUtils';
import { getProductFeedSortKey } from 'Utils/productUtils';
import { redirectTo } from 'Utils/redirectUtils';
import {
	getCollectionById,
	getCollectionCardById,
	getCollectionCitiesRanking,
	getCurrentCity,
	getDeviceType,
	getExperimentsLoading,
	getPoiInfo,
	getProductBoostersExperimentBucket,
	getProductCard,
	getProductIdListByCollectionId,
	getProductListByParams,
} from 'Utils/stateUtils';
import {
	addQueryParamsToUrl,
	getApiCDNBaseUrlV2,
	getApiString,
	getCurrentUrl,
	getLocationObjectFromRouter,
	getLowerCaseLangCodes,
	getStringifiedQueryFromObject,
	normalizeUrl,
} from 'Utils/urlUtils';

import { fetchBlogPosts } from 'Thunks/blogs';
import { fetchCategoriesByCityCode } from 'Thunks/categories';
import { fetchNearByCities } from 'Thunks/city';
import {
	fetchCityCollectionsBySubCategoryId,
	fetchCollectionById,
	fetchCollectionCitiesRanking,
	fetchCollectionProductCardsById,
	fetchCollections,
	fetchCollectionsInfoByIdSections,
	fetchProductsByCollectionId,
	fetchSimilarCollections,
} from 'Thunks/collections';
import { fetchPoiInfo } from 'Thunks/poi';
import {
	bulkFetchProductExtendedMedia,
	fetchProductCards,
} from 'Thunks/product';
import { fetchProductCardsByCollectionId } from 'Thunks/productList';
import { fetchReviewsByCollection } from 'Thunks/review';
import { changeCity, receivePrimaryCityCode } from 'Actions/city';
import { setCollectionProductCardsRatingsLabelVisibility } from 'Actions/collections';
import { changePage } from 'Actions/page';
import { setAPIServerAPIStatus } from 'Actions/serverStatus';
import {
	ECollectionType,
	type TCollectionBasics,
	type TCollectionWithSections,
	type Video,
} from 'ReduxTypes/collection';

import { ANALYTICS_PROPERTIES, BOOLEAN_VALUES } from 'Constants/analytics';
import {
	COLLECTION_PAGE_PRODUCT_CARD_COUNT,
	COLLECTION_PAGE_SECTIONS,
	COLLECTION_TYPE,
	DEFAULT_LANG,
	DEVICE_TYPE,
	ENTERTAINMENT_COLLECTION_IDS,
	LFC_SLICE_TYPES,
	NEXT_NEW_PRODUCTS_PAGINATION,
	PAGE_TYPE,
	PRODUCTS_GRID_DEFAULT_COUNT,
	RECENTLY_VIEWED_ENTITIES,
	SEARCH_ENTITY_TYPE,
	SORT_MODE_KEY,
	SUB_CATEGORY_ID_DAY_TRIPS,
} from 'Constants/constants';
import { VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import { redirectionInfo } from 'Static/json/collectionToCategoryRedirection';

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
	if ((imageData as any)?.imageUrl) {
		params.imageData = imageData;
	}
	return params;
};

const Error = dynamic(
	() => import(/* webpackChunkName: "error-page" */ 'pages/_error'),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const CollectionsDesktopPage = dynamic(
	() =>
		import(
			/* webpackChunkName: "collections-desktop-page" */ 'Containers/desktop/collectionsPage'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const CollectionsMobilePage = dynamic(
	() =>
		import(
			/* webpackChunkName: "collections-mobile-page" */ 'Containers/mobile/collectionsPage'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const EntertainmentCollectionPage = dynamic(
	() =>
		import(
			/* webpackChunkName: "entertainment-collection-page" */ 'Containers/common/entertainmentCollectionPage'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const CAROUSEL_SECTION_IDENTIFIER = 'CAROUSEL';

const CollectionsPage = (props: any) => {
	const {
		id,
		query = {},
		error,
		statusCode,
		prismicLongFormUID,
		collectionType,
		countryCode,
		productIds = [],
	} = props;
	const hasError = error || (statusCode !== undefined && statusCode !== 200);

	const { serverPrismicLongFormContent, ...pagePropsWithoutLFC } = props;
	const { lang = 'en' } = query;

	const {
		isDesktop,
		collectionInfo,
		currentCity,
		collectionRank,
		productBoostersExperimentVariant,
		experimentsLoading,
	} = useSelector(state => {
		const currentCity = getCurrentCity(state);
		const citiesRanking: number[] = getCollectionCitiesRanking(
			state,
			currentCity.cityCode,
		);
		const collectionRank =
			citiesRanking?.findIndex((rank: number) => rank === Number(id)) ||
			0;

		const productBoostersExperimentVariant =
			getProductBoostersExperimentBucket(state);

		return {
			isDesktop: getDeviceType(state) === DEVICE_TYPE.DESKTOP,
			collectionInfo: getCollectionById(state, id),
			currentCity,
			collectionRank,
			productBoostersExperimentVariant,
			experimentsLoading: getExperimentsLoading(state),
		};
	});

	const prismicLongFormContent = useCSRLongform(
		prismicLongFormUID,
		serverPrismicLongFormContent,
	);
	const componentProps = {
		...pagePropsWithoutLFC,
		prismicLongFormContent,
	};

	useEffect(() => {
		if (id && collectionInfo && !experimentsLoading) {
			const {
				id,
				displayName,
				urlSlugs,
				collectionSectionProductMap,
				cardImageUrl,
				heroImageUrl,
			} = collectionInfo;

			const {
				cityCode,
				displayName: cityDisplayName,
				country,
				urlSlugs: cityUrlSlugs,
			} = currentCity;

			const recentlyViewedCollectionObj = {
				id,
				pageAsPath: urlSlugs[getApiString(lang) || 'EN'],
				displayName,
				cityCode,
				searchType: SEARCH_ENTITY_TYPE.COLLECTION,
				entityType: SEARCH_ENTITY_TYPE.COLLECTION,
				imageUrl: heroImageUrl || cardImageUrl,
				cityDisplayName,
				countryDisplayName: country?.displayName,
				cityPagePath: cityUrlSlugs?.[lang ? lang.toUpperCase() : 'EN'],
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

			const isRankedInCity =
				collectionType === ECollectionType.POI && collectionRank > 0;
			const shouldEnableProductBoosters =
				productBoostersExperimentVariant && lang === DEFAULT_LANG;
			let boostersAvailable = false;
			if (shouldEnableProductBoosters) {
				boostersAvailable = checkProductBoostersAvailability(
					id,
					productIds,
					productBoostersExperimentVariant,
				);
			}
			let pageViewedDataPayload = {
				'Layout Type': COLLECTION_TYPE.POI,
				...(isRankedInCity && {
					'Ranked In City': collectionRank + 1,
				}),
				...(query?.clusterId !== null &&
					query?.clusterId !== undefined && {
						'Cluster ID': query.clusterId,
					}),
				...(countryCode && {
					[ANALYTICS_PROPERTIES.COUNTRY_CODE]: countryCode,
				}),
				...(shouldEnableProductBoosters && {
					[ANALYTICS_PROPERTIES.BOOSTERS_AVAILABLE]: boostersAvailable
						? BOOLEAN_VALUES.TRUE
						: BOOLEAN_VALUES.FALSE,
				}),
			};

			if (collectionSectionProductMap) {
				const comparisonTableInfo =
					collectionSectionProductMap[
						COLLECTION_PAGE_SECTIONS.HEADOUT_PICKS
					];
				const { tourGroupIds: picksInfoIds } =
					comparisonTableInfo ?? {};
				const sectionsInfo =
					collectionSectionProductMap[
						COLLECTION_PAGE_SECTIONS.COLLECTION
					];
				const { tourGroupIds: sectionTourGroupIds } =
					sectionsInfo ?? {};
				const carouselSections =
					collectionSectionProductMap[
						COLLECTION_PAGE_SECTIONS.CAROUSEL
					];

				// #REVERT: add IS_PINNED_CARD_PRESENT back here

				sendVariableToDataLayer({
					name: ANALYTICS_PROPERTIES.IS_COMPARISON_CARD_PRESENT,
					value: isDesktop
						? !!(
								picksInfoIds?.length >= 1 &&
								picksInfoIds.length <= 3
						  )
						: !!(
								picksInfoIds?.length >= 1 &&
								picksInfoIds?.length <= 3 &&
								!sectionTourGroupIds.length &&
								!carouselSections.length
						  ),
				});
				pageViewedDataPayload = {
					...pageViewedDataPayload,
					...(picksInfoIds?.length > 0 && {
						[ANALYTICS_PROPERTIES.HEADOUT_PICKS]:
							picksInfoIds.length,
					}),
					...(sectionTourGroupIds?.length > 0 && {
						[ANALYTICS_PROPERTIES.EXPERIENCES_SHOWN]:
							sectionTourGroupIds.length,
					}),
				};
			}

			trackPageView({
				pageType: PAGE_TYPE.COLLECTION,
				...pageViewedDataPayload,
			});
		}
	}, [id, experimentsLoading]);

	if (hasError) return <Error statusCode={statusCode} />;

	if (ENTERTAINMENT_COLLECTION_IDS.includes(Number(id))) {
		return <EntertainmentCollectionPage {...componentProps} />;
	}

	return isDesktop ? (
		<CollectionsDesktopPage {...componentProps} />
	) : (
		<CollectionsMobilePage {...componentProps} />
	);
};

CollectionsPage.displayName = 'CollectionPage';

const getRedirectionCollectionToCategoryInfo = (collectionId: any) => {
	let targetDestinationInfo = null;
	redirectionInfo.every(redirectInfo => {
		const { id } = redirectInfo;
		const isIdToRedirection = Number(collectionId) === Number(id);
		targetDestinationInfo = isIdToRedirection ? redirectInfo : null;
		return !isIdToRedirection;
	});
	return targetDestinationInfo;
};

CollectionsPage.getInitialProps = async (ctx: any) => {
	const {
		store,
		query,
		pathname,
		req,
		asPath,
		res,
		localizedStrings,
		isBot,
	} = ctx;
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const currentUrlPath = asPath.split('?')[0];
	const isServer = !!req;
	const {
		lang,
		id,
		isRWFallbackLang: _filteredRWFallbackLang,
		experimentOverride = VARIANTS.CONTROL,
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
	const paramCityCode = location.query?.city;

	let collectionBasicInfo: TCollectionBasics | null = null;

	const url = `${getApiCDNBaseUrlV2({
		state: store.getState(),
	})}/api/v1/collection/${id}/basic-info/`;

	try {
		const res = await fetchWrapper(url);
		const json = await res.json();
		collectionBasicInfo = json as TCollectionBasics;
		await store.dispatch(changePage(PAGE_TYPE.COLLECTION));
	} catch (err) {
		const status = (err as any).status;
		setAPIServerAPIStatus(url, status);
		return renderError(res, status);
	}

	const {
		primaryCityCode: collectionPrimaryCityCode,
		urlSlugs: urlSlugsMutable,
		supportedLanguages: unFormattedSupportedLanguages,
		secondaryCities,
		useOldDesign,
		type: collectionType,
	} = collectionBasicInfo;

	if (collectionPrimaryCityCode) {
		store.dispatch(receivePrimaryCityCode(collectionPrimaryCityCode));
	}

	const isDayTripCollection = collectionType === ECollectionType.DAY_TRIP;
	const isPoiCollection = collectionType === ECollectionType.POI;
	const isEntertainmentCollection = ENTERTAINMENT_COLLECTION_IDS.includes(
		Number(id),
	);

	const earlyCollectionSectionsFetchPromise = () =>
		store.dispatch(
			fetchCollectionsInfoByIdSections({
				id,
				params: paginationParams,
				cityCode: paramCityCode ?? cityCode,
				lang,
				limit: useOldDesign
					? NEXT_NEW_PRODUCTS_PAGINATION
					: PRODUCTS_GRID_DEFAULT_COUNT,
				...(useOldDesign && {
					includeCarouselSections: true,
				}),
			}),
		);

	const earlyCollectionFetchPromise = (cityCode: string) =>
		//TODO: migrate to new product-cards api (fetchCollectionProductCardsById)
		store.dispatch(
			fetchProductsByCollectionId({
				id,
				params: paginationParams,
				cityCode,
				lang,
				limit: COLLECTION_PAGE_PRODUCT_CARD_COUNT,
			}),
		);

	const earlyDayTripCollectionFetchPromise = () =>
		store.dispatch(
			fetchCollectionProductCardsById({
				id,
				params: paginationParams,
				secondaryCityCode: paramCityCode,
				cityCode: collectionPrimaryCityCode,
				lang,
				limit: COLLECTION_PAGE_PRODUCT_CARD_COUNT,
			}),
		);

	const isSecondaryCity =
		secondaryCities &&
		secondaryCities.length &&
		secondaryCities.includes(paramCityCode);

	const citiesMap = store.getState()?.city?.citiesMap;
	const cityCode = isSecondaryCity
		? paramCityCode
		: collectionPrimaryCityCode;
	const currentCity = citiesMap?.[cityCode];

	const { noIndex: isCityNoIndex, country } = currentCity || {};

	const { code: countryCode } = country || {};

	const supportedLanguages = getLowerCaseLangCodes(
		unFormattedSupportedLanguages,
	);

	const overrideNoIndexForOldQueryParams = isOldQueryParameter(
		getQueryParamsFromPath(asPath),
	);

	const correctUrlSlug = urlSlugsMutable[getApiString(lang) || 'EN'];

	const normalizedCurrentPath = normalizeUrl(currentUrlPath);
	const normalizedCorrectUrl = normalizeUrl(correctUrlSlug);

	if (normalizedCurrentPath !== normalizedCorrectUrl) {
		return redirectTo(
			res,
			addQueryParamsToUrl(correctUrlSlug, restQueryParams),
			301,
		);
	}

	let collectionBannerMedia;

	const urlSlugs = urlSlugsMutable;

	const pagePromisesList = [
		...(isDayTripCollection
			? [earlyDayTripCollectionFetchPromise()]
			: useOldDesign
			? [earlyCollectionSectionsFetchPromise()]
			: [
					earlyCollectionFetchPromise(cityCode),
					store.dispatch(fetchCollectionById({ id, cityCode, lang })),
			  ]),
		store.dispatch(changeCity({ cityCode, context: ctx })),
		store.dispatch(fetchCollections({ cityCode, lang, limit: 10 })),
		store.dispatch(fetchCategoriesByCityCode({ cityCode, lang })),
		store.dispatch(fetchBlogPosts({ collectionId: id })),
		store.dispatch(
			fetchNearByCities({
				cityCode,
			}),
		),
		store.dispatch(
			fetchReviewsByCollection({
				collectionId: id,
				secondaryCity: isSecondaryCity ? cityCode : null,
				limit: 8,
			}),
		),
		store.dispatch(
			fetchSimilarCollections({
				collectionId: Number(id),
				limit: 16,
				lang,
			}),
		),
		store.dispatch(
			fetchPoiInfo({
				collectionId: id,
				operatingSchedules: true,
				content: true,
				location: true,
			}),
		),
	];

	if (isDayTripCollection) {
		pagePromisesList.push(
			store.dispatch(fetchCollectionById({ id, lang })),
			store.dispatch(
				fetchCityCollectionsBySubCategoryId({
					cityCode,
					subCategoryId: SUB_CATEGORY_ID_DAY_TRIPS,
					lang,
					limit: 10,
				}),
			),
		);
	}

	if (isPoiCollection) {
		pagePromisesList.push(
			store.dispatch(
				fetchCollectionCitiesRanking({
					cityCode: collectionPrimaryCityCode,
					secondaryCityCode:
						paramCityCode &&
						paramCityCode !== collectionPrimaryCityCode
							? paramCityCode
							: null,
				}),
			),
		);
	}

	const { product_id, utm_source, utm_medium } = query;

	if (isValidUTM(product_id, utm_source, utm_medium)) {
		pagePromisesList.push(
			store.dispatch(
				fetchProductCards({
					productIds: [product_id],
					lang,
				}),
			),
		);
	}

	if (isEntertainmentCollection) {
		const limit =
			ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_DEFAULT_LIMIT[
				deviceType === DEVICE_TYPE.MOBILE ? 'mweb' : 'dweb'
			];
		const offset =
			ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_DEFAULT_OFFSET[
				deviceType === DEVICE_TYPE.MOBILE ? 'mweb' : 'dweb'
			];
		pagePromisesList.push(
			store.dispatch(
				fetchProductCardsByCollectionId({
					collectionId: id,
					limit,
					offset,
					productFeedKeyIdentifier:
						ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_PRODUCT_LIST_IDENTIFIER,
				}),
			),
		);
	}

	let prismicLongFormUID = `c-${id}`;

	await Promise.all(pagePromisesList);

	if (isEntertainmentCollection) {
		const collectionInfo = getCollectionById(store.getState(), id);
		const collectionSectionTGIDs = getCollectionSectionTGIDs(
			collectionInfo as TCollectionWithSections,
			CAROUSEL_SECTION_IDENTIFIER,
		);

		const topProductIds = getProductIdListByCollectionId(
			store.getState(),
			id,
			getProductFeedSortKey({
				sortType: SORT_MODE_KEY.POPULARITY,
				ids: [
					ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_PRODUCT_LIST_IDENTIFIER,
				],
			}),
		);
		const productIds = Array.from(
			new Set([...collectionSectionTGIDs, ...topProductIds]),
		);

		await store.dispatch(
			bulkFetchProductExtendedMedia({
				productIds,
			}),
		);
	}
	const poiInfo = getPoiInfo(store.getState(), {
		collectionID: Number(id),
	})?.[0];

	let serverPrismicLongFormContent: Record<string, any> = {};
	const shouldFetchPrismicLongFormContent =
		isServer &&
		isBot &&
		!poiInfo &&
		!UNSUPPORTED_PRISMIC_COLLECTION_LFC_LANGUAGES.includes(lang);

	if (shouldFetchPrismicLongFormContent) {
		const host = req ? req.headers.host : window.location.host;
		const { bypassCache = '' } = query;
		serverPrismicLongFormContent = await getPrismicSlicesFromApi({
			uid: prismicLongFormUID,
			lang,
			bypassCache,
			host,
		});
	}

	const collectionInfo = store.getState()['collectionsStore']['byId'][id];
	const productList = getProductListByParams(
		store.getState(),
		cityCode,
		paginationParams,
	);
	const productCards = productList.productIds.map((productId: number) =>
		getProductCard(store.getState(), productId),
	);

	if (collectionInfo && collectionInfo.apiError) {
		const {
			apiError: { statusCode },
		} = collectionInfo;
		return renderError(res, statusCode);
	}

	const showRatingsLabelsInCollectionProductCards =
		canShowRatingsLabelInProductsCard(productCards);

	store.dispatch(
		setCollectionProductCardsRatingsLabelVisibility({
			collectionId: id,
			showLabel: showRatingsLabelsInCollectionProductCards,
		}),
	);

	const {
		title,
		metaDescription,
		displayName,
		subtext,
		heroImageUrl,
		videos,
		noIndex: collectionNoIndexTag,
		ratingsInfo,
	} = collectionInfo;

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
		if (!metadata) return;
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
		countryCode,
		paginationParams,
		prismicLongFormUID,
		serverPrismicLongFormContent,
		collectionBannerMedia,
		collectionType,
		productIds: productList.productIds,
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
