import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import { getCollectionById } from 'Zustand/slices/collection';
import { useZStore } from 'Zustand/ZustandProvider';

import type { TProductCard } from '@headout/espeon/types';

import { renderError } from 'Server/errors';

import withPageError from 'HOC/withPageError';

import {
	getCollectionHelmetData,
	getDayTripCollectionsPageData,
	getEntertainmentCollectionsPageData,
	getPayloadLongFormUID,
	getPOICollectionsPageData,
	getRedirectUrlForCollection,
	saveRecentlyViewedCollection,
	trackCollectionPageView,
} from 'Containers/common/collectionsPage/utils';
import type { RedirectTargetPage } from 'Containers/common/collectionsPage/utils/types';
import { ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_DEFAULT_OFFSET } from 'Containers/common/entertainmentCollectionPage/constants';

import { BrandLoader } from 'Components/common/brandLoader';

import useCSRLongform from 'Hooks/useCSRLongform';
import {
	getOpenGraphImageParamters,
	getPaginationParams,
} from 'Utils/collectionsUtils';
import { scheduleIdleTask } from 'Utils/deferUtils';
import { getApiCurrencyParameter } from 'Utils/fetchUtils';
import HelmetUtilities from 'Utils/helmetUtils';
import { isExternalWhitelabel } from 'Utils/hostUtils';
import { redirectTo } from 'Utils/redirectUtils';
import {
	getCurrentCity,
	getCurrentCurrency,
	getDeviceType,
	getHost,
} from 'Utils/stateUtils';
import {
	addQueryParamsToUrl,
	getApiString,
	getCurrentUrl,
	getLocationObjectFromRouter,
	getQueryParamsFromPath,
	isOldQueryParameter,
	normalizeUrl,
} from 'Utils/urlUtils';

import { receivePrimaryCityCode } from 'Actions/city';
import { changePage } from 'Actions/page';
import { ECollectionType } from 'ReduxTypes/collection';

import {
	COLLECTION_PAGE_PRODUCT_CARD_COUNT,
	COLLECTION_PAGE_SECTIONS,
	DEVICE_TYPE,
	ENTERTAINMENT_COLLECTION_IDS,
	PAGE_TYPE,
	RECENTLY_VIEWED_ENTITIES,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import { redirectionInfo } from 'Static/json/collectionToCategoryRedirection';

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

const CollectionsPage = (props: any) => {
	const {
		id,
		query = {},
		payloadLongFormUID,
		collectionType,
		countryCode,
		cityCode,
		productCards = [],
		serverPayloadLongFormContent,
		helmetFunctions,
	} = props;
	const { lang = 'en' } = query;

	useEffect(() => {
		const cancel = scheduleIdleTask(() => {
			window.scrollTo(0, 0);
		});
		return cancel;
	}, [id]);

	const { collection, collectionRank } = useZStore(state => {
		const rank = state.collectionRankingsByCity[cityCode]?.[Number(id)];
		return {
			collection: state.collections[String(id)],
			collectionRank: rank ?? -1,
		};
	});

	const { isDesktop, currentCity, isExternalWhitelabelHost } = useSelector(
		state => {
			const currentCity = getCurrentCity(state);
			const host = getHost(state);

			return {
				isDesktop: getDeviceType(state) === DEVICE_TYPE.DESKTOP,
				currentCity,
				isExternalWhitelabelHost: isExternalWhitelabel({ host }),
			};
		},
	);

	const payloadLongFormContent = useCSRLongform(
		payloadLongFormUID,
		serverPayloadLongFormContent,
		true,
	);

	useEffect(() => {
		if (!id || !collection) return;

		const cancel = scheduleIdleTask(() => {
			saveRecentlyViewedCollection({
				collection,
				lang,
				currentCity,
				storageKey: RECENTLY_VIEWED_ENTITIES,
			});

			trackCollectionPageView({
				collectionId: id,
				collectionType,
				collectionRank: Number(collectionRank),
				query,
				countryCode,
				lang,
				productCards,
			});
		});

		return cancel;
	}, [
		id,
		collection,
		lang,
		currentCity,
		collectionType,
		collectionRank,
		query,
		countryCode,
		productCards,
	]);

	if (ENTERTAINMENT_COLLECTION_IDS.includes(Number(id))) {
		return (
			<>
				<HelmetUtilities {...helmetFunctions} />
				<EntertainmentCollectionPage
					id={id}
					lang={lang}
					payloadLongFormContent={payloadLongFormContent}
					hideHeadoutCarousel={isExternalWhitelabelHost}
					hideDownloadSection={isExternalWhitelabelHost}
					hideWhyHeadoutStrip={isExternalWhitelabelHost}
				/>
			</>
		);
	}

	return (
		<>
			<HelmetUtilities {...helmetFunctions} />
			{isDesktop ? (
				<CollectionsDesktopPage
					id={id}
					collectionType={collectionType}
					lang={lang}
					payloadLongFormContent={payloadLongFormContent}
					query={query}
					hideHeadoutCarousel={isExternalWhitelabelHost}
					hideDownloadSection={isExternalWhitelabelHost}
				/>
			) : (
				<CollectionsMobilePage
					id={id}
					collectionType={collectionType}
					lang={lang}
					payloadLongFormContent={payloadLongFormContent}
					query={query}
					hideHeadoutCarousel={isExternalWhitelabelHost}
				/>
			)}
		</>
	);
};

CollectionsPage.displayName = 'CollectionPage';

CollectionsPage.getInitialProps = async (ctx: any) => {
	const {
		store,
		query,
		pathname,
		req,
		asPath,
		res,
		localizedStrings,
		zStore,
	} = ctx;
	const { loadCollectionBasicInfo, loadCollection } = zStore.getState();
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const currentUrlPath = asPath.split('?')[0];
	const isServer = !!req;
	const {
		lang,
		id,
		isRWFallbackLang: _filteredRWFallbackLang,
		bypassCache = '',
		...restQueryParams
	} = query;

	const redirectionTarget = redirectionInfo[Number(id)];

	if (localizedStrings) {
		strings.setContent({
			default: localizedStrings,
		});
	}
	const deviceType = getDeviceType(store.getState());

	if (redirectionTarget) {
		const redirectUrl = getRedirectUrlForCollection(
			{
				targetPage: redirectionTarget.targetPage as RedirectTargetPage,
				targetId: redirectionTarget.targetId,
				cityId: redirectionTarget.cityId,
			},
			{
				lang,
				queryParams: restQueryParams,
			},
		);

		if (redirectUrl) {
			return redirectTo(res, redirectUrl, 301);
		}
	}

	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const paginationParams = getPaginationParams({
		query,
		id,
		type: COLLECTION_PAGE_SECTIONS.COLLECTION,
	});
	const paramCityCode = location.query?.city;

	// Fetch collection basic info using Zustand
	let collectionBasicInfo;
	try {
		collectionBasicInfo = await loadCollectionBasicInfo({
			collectionId: id,
		});
		await store.dispatch(changePage(PAGE_TYPE.COLLECTION));
	} catch (err) {
		const status = (err as any).status || 500;
		return renderError(res, status);
	}

	const {
		primaryCityCode: collectionPrimaryCityCode,
		urlSlugs: urlSlugsMutable,
		supportedLanguages: unFormattedSupportedLanguages,
		secondaryCities,
		type: collectionType,
	} = collectionBasicInfo;

	if (collectionPrimaryCityCode) {
		store.dispatch(receivePrimaryCityCode(collectionPrimaryCityCode));
	}

	const isDayTripCollection = collectionType === ECollectionType.DAY_TRIP;
	const isEntertainmentCollection = ENTERTAINMENT_COLLECTION_IDS.includes(
		Number(id),
	);

	const isSecondaryCity = !!(
		secondaryCities &&
		secondaryCities.length &&
		secondaryCities.includes(paramCityCode)
	);

	const citiesMap = store.getState()?.city?.citiesMap;
	const cityCode = isSecondaryCity
		? paramCityCode
		: collectionPrimaryCityCode;
	const currentCity = citiesMap?.[cityCode];

	const { noIndex: isCityNoIndex, country } = currentCity || {};

	const { code: countryCode } = country || {};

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

	// Zustand-based data fetching
	const commonCtx = {
		...ctx,
		isServer,
	};

	const currency = getCurrentCurrency(commonCtx.store.getState());
	let serverPayloadLongFormContent: Record<string, any> = {};

	let productCards: TProductCard[] = [];

	const currencyParam = getApiCurrencyParameter(
		commonCtx.store.getState(),
		currency,
	);

	const zState = commonCtx.zStore.getState();
	const getZState = commonCtx.zStore.getState;
	const baseLoaders = {
		loadCollection,
		loadTopCollectionsByCity: zState.loadTopCollectionsByCity,
		loadNearByCitiesByCity: zState.loadNearByCitiesByCity,
		loadReviewsByCollection: zState.loadReviewsByCollection,
		loadSimilarCollectionsByCollectionId:
			zState.loadSimilarCollectionsByCollectionId,
		loadCollectionRankingsByCity: zState.loadCollectionRankingsByCity,
		setCollectionProductCardsRatingsLabelVisibility:
			zState.setCollectionProductCardsRatingsLabelVisibility,
		loadBlogsByCollection: zState.loadBlogsByCollection,
		loadCategoriesByCity: zState.loadCategoriesByCity,
	};

	switch (true) {
		case isDayTripCollection: {
			const dayTripResult = await getDayTripCollectionsPageData(id, {
				limit: COLLECTION_PAGE_PRODUCT_CARD_COUNT,
				collectionPrimaryCityCode,
				secondaryCityCode: isSecondaryCity ? paramCityCode : undefined,
				lang,
				currency,
				currencyParam,
				isBot: commonCtx.isBot,
				loaders: {
					...baseLoaders,
					loadProductsByCollectionId:
						zState.loadProductsByCollectionId,
					loadProductById: zState.loadProductById,
					loadNearbyDestinationsByCityAndSubcategory:
						zState.loadNearbyDestinationsByCityAndSubcategory,
					loadPoisByCollectionId: zState.loadPoisByCollectionId,
				},
				getState: getZState,
				dispatch: commonCtx.store.dispatch,
				req: commonCtx.req,
				res: commonCtx.res,
				query: commonCtx.query,
				collectionId: id,
				bypassCache,
			});
			serverPayloadLongFormContent =
				dayTripResult.serverPayloadLongFormContent;
			productCards = dayTripResult.collectionPageData.productCards;
			break;
		}

		case isEntertainmentCollection: {
			const entertainmentResult =
				await getEntertainmentCollectionsPageData(id, {
					isMobile: deviceType === DEVICE_TYPE.MOBILE,
					offset: ENTERTAINMENT_COLLECTION_PAGE_TOP_SHOWS_DEFAULT_OFFSET,
					cityCode,
					lang,
					currency,
					currencyParam,
					isBot: commonCtx.isBot,
					loaders: {
						...baseLoaders,
						loadCollectionSectionsMetadata:
							zState.loadCollectionSectionsMetadata,
						loadProductsByEndpoint: zState.loadProductsByEndpoint,
					},
					getState: getZState,
					dispatch: commonCtx.store.dispatch,
					req: commonCtx.req,
					res: commonCtx.res,
					deviceType,
					collectionId: id,
					bypassCache,
				});
			serverPayloadLongFormContent =
				entertainmentResult.serverPayloadLongFormContent;
			productCards = entertainmentResult.collectionPageData.productCards;
			break;
		}

		default: {
			// POI Collection
			const poiResult = await getPOICollectionsPageData(id, {
				cityCode,
				lang,
				currency,
				currencyParam,
				isBot: commonCtx.isBot,
				loaders: {
					...baseLoaders,
					loadProductsByCollectionId:
						zState.loadProductsByCollectionId,
					loadPoisByCollectionId: zState.loadPoisByCollectionId,
					loadProductById: zState.loadProductById,
				},
				getState: getZState,
				dispatch: commonCtx.store.dispatch,
				req: commonCtx.req,
				res: commonCtx.res,
				query: commonCtx.query,
				isSecondaryCity,
				collectionId: id,
				bypassCache,
			});
			serverPayloadLongFormContent =
				poiResult.serverPayloadLongFormContent;
			productCards = poiResult.collectionPageData.productCards;
			break;
		}
	}

	const collectionInfo = getCollectionById(zStore.getState(), id);

	if (!collectionInfo) {
		return renderError(res, 404);
	}

	if (collectionInfo?.apiError) {
		const {
			apiError: { statusCode },
		} = collectionInfo;
		return renderError(res, statusCode);
	}

	const payloadLongFormUID = getPayloadLongFormUID(id);

	const productCardImageUrls = productCards
		?.slice(0, 2)
		.map(
			(card: TProductCard) =>
				card.verticalImageUrl || card.medias?.[0]?.url,
		)
		.filter(Boolean) as string[];

	// Generate helmet metadata
	const helmetFunctions = getCollectionHelmetData({
		collectionInfo,
		urlSlugs,
		lang,
		query,
		supportedLanguages: unFormattedSupportedLanguages,
		isCityNoIndex,
		overrideNoIndexForOldQueryParams,
		currentUrl,
		store,
		id,
		deviceType,
		zState: zStore.getState(),
		serverPayloadLongFormContent,
		localizedStrings,
		getOpenGraphImageParamters,
		productCardImageUrls,
		isEntertainment: isEntertainmentCollection,
	});

	return {
		id,
		location,
		query,
		lang,
		cityCode,
		countryCode,
		paginationParams,
		payloadLongFormUID,
		serverPayloadLongFormContent,
		collectionBannerMedia,
		collectionType,
		productCards,
		helmetFunctions,
	};
};

export default withPageError(CollectionsPage);
