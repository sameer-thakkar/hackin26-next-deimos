import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import {
	getAppCommonPageProps,
	getCommonProps,
	initServerContext,
	loadCommonData,
} from 'Lib/commonServerContext';
import {
	getCityByCode as getZCityByCode,
	getCurrentCity as getZCurrentCity,
} from 'Zustand/slices/cities/utils';
import { getCollectionById } from 'Zustand/slices/collection';
import { useZStore } from 'Zustand/ZustandProvider';

import { DEFAULT_LANGUAGE } from '@headout/espeon/constants/localisation';
import type { TProductCard } from '@headout/espeon/types';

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
import { handleAffiliateRedirect } from 'Utils/app/serverBootstrap/redirects';
import {
	getOpenGraphImageParamters,
	getPaginationParams,
} from 'Utils/collectionsUtils';
import { sendCoralogixLog } from 'Utils/coralogix/log';
import { scheduleIdleTask } from 'Utils/deferUtils';
import { getApiCurrencyParameter } from 'Utils/fetchUtils';
import HelmetUtilities from 'Utils/helmetUtils';
import { isExternalWhitelabel } from 'Utils/hostUtils';
import {
	getCurrentCurrency,
	getCurrentPage,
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

import { wrapper } from 'Store/configureStore';
import { changePage } from 'Actions/page';
import { ECollectionType } from 'ReduxTypes/collection';

import {
	COLLECTION_PAGE_PRODUCT_CARD_COUNT,
	COLLECTION_PAGE_SECTIONS,
	DEVICE_TYPE,
	ENTERTAINMENT_COLLECTION_IDS,
	LOG_CATEGORIES,
	LOG_LEVELS,
	PAGE_TYPE,
	RECENTLY_VIEWED_ENTITIES,
} from 'Constants/constants';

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
	const currentCity = useZStore(getZCurrentCity);

	const { isDesktop, isExternalWhitelabelHost } = useSelector(state => {
		const host = getHost(state);

		return {
			isDesktop: getDeviceType(state) === DEVICE_TYPE.DESKTOP,
			isExternalWhitelabelHost: isExternalWhitelabel({ host }),
		};
	});

	const payloadLongFormContent = useCSRLongform(
		payloadLongFormUID,
		serverPayloadLongFormContent,
		true,
	);

	useEffect(() => {
		if (!id || !collection || !currentCity) return;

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

export const getServerSideProps = wrapper.getServerSideProps(
	store => async (ctx: any) => {
		const { query, req, res } = ctx;
		const context = initServerContext(ctx, store);
		const asPath = context.asPath;
		const pathname = context.pathname;
		const currentUrl = getCurrentUrl(req);
		const currentUrlPath = asPath.split('?')[0];
		const {
			lang,
			id,
			isRWFallbackLang: _filteredRWFallbackLang,
			bypassCache = '',
			...restQueryParams
		} = query;

		// Static redirect table — pure query-param lookup, no bootstrap needed
		const redirectionTarget = redirectionInfo[Number(id)];
		if (redirectionTarget) {
			const redirectUrl = getRedirectUrlForCollection(
				{
					targetPage:
						redirectionTarget.targetPage as RedirectTargetPage,
					targetId: redirectionTarget.targetId,
					cityId: redirectionTarget.cityId,
				},
				{
					lang,
					queryParams: restQueryParams,
				},
			);

			if (redirectUrl) {
				return {
					redirect: { destination: redirectUrl, permanent: true },
				};
			}
		}
		const zStore = context.zStore;
		// isBot is derived from request headers in initServerContext — no async needed
		const isBot = context.isUABot;

		const { loadCollectionBasicInfo, loadCollection } = zStore.getState();

		const location = getLocationObjectFromRouter(query, pathname, asPath);
		const paginationParams = getPaginationParams({
			query,
			id,
			type: COLLECTION_PAGE_SECTIONS.COLLECTION,
		});
		const paramCityCode = location.query?.city;

		// loadCommonData (currencies, domain config, localization) runs in parallel
		// with loadCollectionBasicInfo — the collection CDN fetch only needs the id.
		const commonDataPromise = loadCommonData(context, store, {
			includeOptionalNamespaces: ['RESERVE_NOW_PAY_LATER'],
		});
		let collectionBasicInfo: any;
		try {
			[, [collectionBasicInfo]] = await Promise.all([
				commonDataPromise,
				Promise.all([
					loadCollectionBasicInfo({ collectionId: id }),
					store.dispatch(changePage(PAGE_TYPE.COLLECTION)),
				]),
			]);

			handleAffiliateRedirect({
				host: context.host,
				currentPage: getCurrentPage(store.getState()),
				query: context.query,
				res: ctx.res,
				state: store.getState(),
			});
		} catch (err: any) {
			const statusCode = err?.status || 500;
			ctx.res.statusCode = statusCode;

			sendCoralogixLog({
				title: '[CollectionPage] collection basic-info fetch failed',
				severity: LOG_LEVELS.ERROR as any,
				methodName: 'getServerSideProps',
				metaData: {
					collectionId: id,
					status: statusCode,
					error: err?.message || err,
				},
				category: LOG_CATEGORIES.API_ERROR,
			});

			await commonDataPromise.catch(() => undefined);
			const common = getCommonProps(context);

			return {
				props: {
					...getAppCommonPageProps(common),
					statusCode,
				},
			};
		}

		const common = getCommonProps(context);
		const deviceType = common.deviceType;

		const {
			primaryCityCode: collectionPrimaryCityCode,
			urlSlugs: urlSlugsMutable,
			supportedLanguages: unFormattedSupportedLanguages,
			secondaryCities,
			type: collectionType,
		} = collectionBasicInfo;

		if (collectionPrimaryCityCode) {
			zStore.getState().setPrimaryCityCode(collectionPrimaryCityCode);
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

		const cityCode = isSecondaryCity
			? paramCityCode
			: collectionPrimaryCityCode;
		const currentCity = getZCityByCode(zStore.getState(), cityCode);

		const { noIndex: isCityNoIndex, country } = currentCity || {};

		const { code: countryCode } = country || {};

		const overrideNoIndexForOldQueryParams = isOldQueryParameter(
			getQueryParamsFromPath(asPath),
		);

		const apiLang = getApiString(lang) || getApiString(DEFAULT_LANGUAGE);
		const correctUrlSlug = urlSlugsMutable[apiLang];

		const normalizedCurrentPath = normalizeUrl(currentUrlPath);
		const normalizedCorrectUrl = normalizeUrl(correctUrlSlug);

		if (normalizedCurrentPath !== normalizedCorrectUrl) {
			return {
				redirect: {
					destination: addQueryParamsToUrl(
						correctUrlSlug,
						restQueryParams,
					),
					permanent: true,
				},
			};
		}

		let collectionBannerMedia = null;

		const urlSlugs = urlSlugsMutable;

		// Zustand-based data fetching
		const commonCtx = {
			req,
			res,
			query,
			store,
			zStore,
			isBot,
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
			changeCity: zState.changeCity,
		};

		switch (true) {
			case isDayTripCollection: {
				const dayTripResult = await getDayTripCollectionsPageData(id, {
					limit: COLLECTION_PAGE_PRODUCT_CARD_COUNT,
					collectionPrimaryCityCode,
					secondaryCityCode: isSecondaryCity
						? paramCityCode
						: undefined,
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
							loadProductsByEndpoint:
								zState.loadProductsByEndpoint,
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
				productCards =
					entertainmentResult.collectionPageData.productCards;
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
			return { notFound: true };
		}

		if (collectionInfo?.apiError) {
			sendCoralogixLog({
				title: '[CollectionPage] collection API returned error',
				severity: LOG_LEVELS.ERROR as any,
				methodName: 'getServerSideProps',
				metaData: {
					collectionId: id,
					apiError: collectionInfo.apiError,
				},
				category: LOG_CATEGORIES.API_ERROR,
			});
			const statusCode = collectionInfo.apiError?.statusCode || 500;
			ctx.res.statusCode = statusCode;
			return {
				props: {
					...getAppCommonPageProps(common),
					statusCode,
				},
			};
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
			messages: common.messages,
			getOpenGraphImageParamters,
			productCardImageUrls,
			isEntertainment: isEntertainmentCollection,
		});

		return {
			props: {
				...getAppCommonPageProps(common),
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
			},
		};
	},
);

export default withPageError(CollectionsPage);
