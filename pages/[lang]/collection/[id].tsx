import { useEffect } from 'react';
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
import { TTD_GRID_REVIEWS_LIMIT } from 'Containers/common/ttdGridPage/constants';
import type { TTDGridPageProps } from 'Containers/common/ttdGridPage/types';

import { BrandLoader } from 'Components/common/brandLoader';

import { useABTesting } from 'Hooks/useABTesting';
import { useAppSelector } from 'Hooks/useAppSelector';
import useCSRLongform from 'Hooks/useCSRLongform';
import {
	getOpenGraphImageParamters,
	getPaginationParams,
} from 'Utils/collectionsUtils';
import { sendCoralogixLog } from 'Utils/coralogix/log';
import { scheduleIdleTask } from 'Utils/deferUtils';
import { getApiCurrencyParameter } from 'Utils/fetchUtils';
import HelmetUtilities from 'Utils/helmetUtils';
import { isExternalWhitelabel } from 'Utils/hostUtils';
import { getCurrentCurrency, getDeviceType, getHost } from 'Utils/stateUtils';
import {
	getTTDGridHelmetData,
	getTTDGridProducts,
	isTTDTraffic,
} from 'Utils/ttdUtils';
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
import { fetchReviewsByCity } from 'Thunks/review';
import { changePage } from 'Actions/page';
import { getExperiment } from 'Reducers/experiments';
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
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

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

const TTDGridPage = dynamic(
	() =>
		import(
			/* webpackChunkName: "TTDGridPage" */ 'Containers/common/ttdGridPage'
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
		ttdGridProducts,
		highlightedProductId,
		ttdExperimentVariant,
		isBot,
		clusterId,
	} = props;
	const { lang = DEFAULT_LANGUAGE } = query;

	useABTesting({
		experimentName: EXPERIMENT_NAMES.TTD_GRID,
		noTrack: !ttdExperimentVariant,
	});
	const isTTDGridTreatment = ttdExperimentVariant === VARIANTS.TREATMENT;

	const { collection, collectionRank } = useZStore(state => {
		const rank = state.collectionRankingsByCity[cityCode]?.[Number(id)];
		return {
			collection: state.collections[String(id)],
			collectionRank: rank ?? -1,
		};
	});
	const currentCity = useZStore(getZCurrentCity);

	const { isDesktop, isExternalWhitelabelHost, isMobile, currency } =
		useAppSelector(state => {
			const host = getHost(state);
			const deviceType = getDeviceType(state);

			return {
				isDesktop: deviceType === DEVICE_TYPE.DESKTOP,
				isMobile: deviceType === DEVICE_TYPE.MOBILE,
				isExternalWhitelabelHost: isExternalWhitelabel({ host }),
				currency: getCurrentCurrency(state),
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

	if (isTTDGridTreatment) {
		return (
			<>
				<HelmetUtilities {...helmetFunctions} />
				<TTDGridPage
					products={ttdGridProducts}
					highlightedProductId={highlightedProductId}
					cityCode={cityCode}
					lang={lang}
					isMobile={isMobile}
					isBot={isBot}
					currency={currency}
					clusterId={clusterId}
				/>
			</>
		);
	}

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
		let ttdGridProducts: TTDGridPageProps['products'] = [];
		let highlightedProductId: number | undefined;

		const currencyParam = getApiCurrencyParameter(
			commonCtx.store.getState(),
			currency,
		);

		const isTTDRequest = isTTDTraffic(query);
		const ttdGridVariant = getExperiment(
			store.getState(),
			EXPERIMENT_NAMES.TTD_GRID,
		);
		const ttdProductId = Number(query.product_id);
		const isTTDGridTreatment =
			isTTDRequest && ttdGridVariant === VARIANTS.TREATMENT;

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

		if (isTTDGridTreatment) {
			// Treatment: fetch TTD grid products, reviews, and the minimal
			// collection data needed for helmet generation — all in parallel.
			// changeCity is included so the city display name is in the zStore
			// for getTTDGridHelmetData (title/description use it).
			try {
				const [ttdResult] = await Promise.all([
					getTTDGridProducts({
						productId: ttdProductId,
						lang,
						currency,
						state: store.getState(),
						utmSource: query.utm_source,
						utmMedium: query.utm_medium,
					}),
					store
						.dispatch(
							fetchReviewsByCity({
								city: cityCode,
								limit: TTD_GRID_REVIEWS_LIMIT,
							}),
						)
						.catch(() => undefined),
					zState
						.changeCity?.({
							cityCode,
							context: { res },
							language: lang,
							loadDetail: false,
						})
						?.catch(() => undefined),
				]);
				ttdGridProducts = ttdResult.products;
				highlightedProductId =
					ttdResult.highlightedProductId ?? undefined;
			} catch (err: unknown) {
				sendCoralogixLog({
					title: '[CollectionPage] TTD grid experiment data fetch failed',
					severity: LOG_LEVELS.ERROR,
					methodName: 'getServerSideProps',
					metaData: {
						collectionId: id,
						cityCode,
						error: err instanceof Error ? err.message : String(err),
					},
					category: LOG_CATEGORIES.API_ERROR,
				});
			}
		} else {
			switch (true) {
				case isDayTripCollection: {
					const dayTripResult = await getDayTripCollectionsPageData(
						id,
						{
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
								loadPoisByCollectionId:
									zState.loadPoisByCollectionId,
							},
							getState: getZState,
							dispatch: commonCtx.store.dispatch,
							req: commonCtx.req,
							res: commonCtx.res,
							query: commonCtx.query,
							collectionId: id,
							bypassCache,
						},
					);
					serverPayloadLongFormContent =
						dayTripResult.serverPayloadLongFormContent;
					productCards =
						dayTripResult.collectionPageData.productCards;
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
							loadPoisByCollectionId:
								zState.loadPoisByCollectionId,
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
		}

		const collectionInfo = isTTDGridTreatment
			? undefined
			: getCollectionById(zStore.getState(), id);

		if (!isTTDGridTreatment) {
			if (!collectionInfo) {
				return { notFound: true };
			}

			if (collectionInfo.apiError) {
				sendCoralogixLog({
					title: '[CollectionPage] collection API returned error',
					severity: LOG_LEVELS.ERROR,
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
		const helmetFunctions = isTTDGridTreatment
			? getTTDGridHelmetData({ zStore: common.zStore, lang, currentUrl })
			: getCollectionHelmetData({
					collectionInfo: collectionInfo!,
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
				...(isTTDRequest && {
					ttdExperimentVariant: ttdGridVariant ?? null,
					...(isTTDGridTreatment && {
						ttdGridProducts,
						highlightedProductId,
						isBot: common.isBot,
						clusterId: (query.clusterId as string) ?? null,
					}),
				}),
			},
		};
	},
);

export default withPageError(CollectionsPage);
