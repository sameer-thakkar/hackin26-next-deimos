/* eslint-disable react/display-name */

import React from 'react';
import dynamic from 'next/dynamic';
import {
	getAppCommonPageProps,
	getCommonProps,
	getSafeClientCookies,
	initServerContext,
	loadCommonData,
} from 'Lib/commonServerContext';
import cookie from 'nookies';
import { fetchTourGroupBasicInfoById } from 'Services/products/fetchTourGroupBasicInfoById';
import { withZustandStore } from 'Zustand/hocs/withZustandStore';
import {
	getCitiesMap as getZCitiesMap,
	getCurrentCity as getZCurrentCity,
	getCurrentCityCode as getZCurrentCityCode,
	getNearByCitiesMap as getZNearByCitiesMap,
} from 'Zustand/slices/cities/utils';
import type { TStoreState } from 'Zustand/type';

import { DEFAULT_LANGUAGE } from '@headout/espeon/constants/localisation';

import withPageError from 'HOC/withPageError';

import ProductPageBase, {
	connectProductPage,
	wrapProductPageWithIntl,
} from 'Containers/common/productPage';

import { BrandLoader } from 'Components/common/brandLoader';
import embedStructuredData from 'Components/common/embedStructuredData';

import {
	getExperiencePageEventCommonProperties,
	sendVariableToDataLayer,
	trackPageView,
} from 'Utils/analytics';
import { isTourGroupOpenDated } from 'Utils/bookingFlowUtils';
import { getCategoriesAndSubCategoriesInfo } from 'Utils/categoryUtils';
import { sendCoralogixLog } from 'Utils/coralogix/log';
import { isServer } from 'Utils/envUtils';
import { getCountryCodeFromRequestContext } from 'Utils/fetchUtils';
import { saveEntitiesToLocalStorage } from 'Utils/localStorageUtils';
import PlatformUtils from 'Utils/platformUtils';
import {
	getProductMetaDescription,
	getProductMetaTags,
	getProductPageTitle,
	getSiteMapMetaData,
	hasMultipleAvailableVariants,
	isNoIndex,
} from 'Utils/productUtils';
import { getServerTracer } from 'Utils/serverTrace';
import { getProduct, getSlots } from 'Utils/stateUtils';
import { isGeoRestrictedTgid } from 'Utils/tourUtils';
import {
	getApiString,
	getBaseUrl,
	getBookingLandingStageUrl,
	getCurrentUrl,
	getLocationObjectFromRouter,
	isNumericProductId,
	normalizeUrl,
} from 'Utils/urlUtils';
import { getZState } from 'Utils/zustandUtils';

import { wrapper } from 'Store/configureStore';
import { fetchCategoriesByCityCode } from 'Thunks/categories';
import { fetchCollections } from 'Thunks/collections';
import { fetchPoiInfo } from 'Thunks/poi';
import { fetchProduct } from 'Thunks/product';
import { fetchPinnedReviewsByTgid, fetchReviewsByTgid } from 'Thunks/review';
import { fetchItineraryData } from 'Thunks/routesItinerary';
import { fetchSimilarProducts } from 'Thunks/similarProducts';
import { fetchSlots } from 'Thunks/slots';
import { resetBookingStore } from 'Actions/booking';
import { changePage } from 'Actions/page';
import { resetSlots } from 'Actions/slots';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	ANALYTICS_FLOW_TYPE,
	LOG_CATEGORIES,
	LOG_LEVELS,
	PAGE_TYPE,
	RECENTLY_VIEWED_ENTITIES,
	SEARCH_ENTITY_TYPE,
	TOUR_TYPE,
} from 'Constants/constants';

const ProductPageDesktop = dynamic(
	() =>
		import(
			/* webpackChunkName: "product-page-desktop" */
			'Containers/desktop/productPage'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);
const ProductPageMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: "product-page-mobile" */
			'Containers/mobile/productPage'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);
const NoSearchResultFound = dynamic(
	() =>
		import(
			/* webpackChunkName: "tour-page-geo-restricted" */
			'Containers/common/noSearchResultFound'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const getCollectionIdFromUrl = (url: string): number | null => {
	const match = url.match(/-c-(\d+)/);
	return match ? parseInt(match[1], 10) : null;
};

class ProductPageElements extends ProductPageBase {
	static getMetaScript: any;

	initBroadwayRevampExperiment = () => {};

	componentDidMount() {
		const {
			product,
			lang,

			currentCityCode,
			query,
			currentCity,
			hsid: _hsid,
			// @ts-expect-error TS(2339): Property 'error' does not exist on type 'Readonly<... Remove this comment to see the full error message
			error,
			countryCode,
			isGeoRestricted,
		} = this.props;

		if (error || isGeoRestricted) return;

		super.componentDidMount();

		if (!product) return;

		const { id, name, urlSlugs, imageUploads, experienceVideo } =
			product ?? {};
		const { host } = location;
		const { referrer } = document;
		const isInlinkReferrer = referrer?.includes(host);
		const referrerCollectionId = isInlinkReferrer
			? getCollectionIdFromUrl(referrer)
			: null;

		sendVariableToDataLayer({
			name: ANALYTICS_PROPERTIES.IS_VIDEO_PRESENT,
			value: !!experienceVideo?.url,
		});

		let flowType;

		const isOpenDated = isTourGroupOpenDated(product);

		if (isOpenDated) {
			flowType = hasMultipleAvailableVariants(product)
				? ANALYTICS_FLOW_TYPE.OPEN_DATED_MULTI_VARIANT
				: ANALYTICS_FLOW_TYPE.OPEN_DATED_NO_VARIANT;
		}

		const isFlexibleCancellationProduct = product?.insuranceConfigs?.length;

		if (referrerCollectionId) {
			sendVariableToDataLayer({
				name: ANALYTICS_PROPERTIES.REFERRER_COLLECTION_ID,
				value: Number(referrerCollectionId),
			});
		}

		trackPageView({
			pageType: PAGE_TYPE.EXPERIENCE,
			...getExperiencePageEventCommonProperties(
				product,
				currentCityCode ?? undefined,
			),
			...(isOpenDated && { 'Flow Type': flowType }),
			[ANALYTICS_PROPERTIES.EXPERIENCE_CONTENT_TYPE]:
				product?.contentMachineTranslated ? 'MT' : 'HT',
			...(query?.clusterId !== null &&
				query?.clusterId !== undefined && {
					'Cluster ID': query.clusterId,
				}),
			[ANALYTICS_PROPERTIES.FLEXIBLE_CANCELLATION]:
				isFlexibleCancellationProduct ? 'True' : 'False',
			...(countryCode && {
				[ANALYTICS_PROPERTIES.COUNTRY_CODE]: countryCode,
			}),
		});

		if (!currentCity) return;

		const {
			cityCode,
			displayName: cityDisplayName,
			country,
			urlSlugs: cityUrlSlugs,
		} = currentCity;

		const recentlyViewedProductObj = {
			id,
			pageAsPath: urlSlugs?.[lang ? lang.toUpperCase() : 'EN'],
			displayName: name,
			cityCode,
			searchType: SEARCH_ENTITY_TYPE.PRODUCT,
			entityType: SEARCH_ENTITY_TYPE.PRODUCT,
			imageUrl:
				imageUploads && imageUploads?.[0] && imageUploads?.[0]?.url,
			cityDisplayName,
			countryDisplayName: country?.displayName,
			cityPagePath: cityUrlSlugs?.[lang ? lang.toUpperCase() : 'EN'],
		};

		saveEntitiesToLocalStorage({
			key: RECENTLY_VIEWED_ENTITIES,
			value: recentlyViewedProductObj,
		});
	}

	// @ts-expect-error TS(2416): Property 'componentDidUpdate' in type 'ProductPage... Remove this comment to see the full error message
	componentDidUpdate(prevProps, prevState) {
		// @ts-expect-error TS(2554): Expected 1 arguments, but got 2.
		super.componentDidUpdate(prevProps, prevState);
	}

	render() {
		// @ts-expect-error TS(2339)
		const { isGeoRestricted, helmetFunctions, intl } = this.props;

		if (isGeoRestricted) {
			return (
				<NoSearchResultFound
					helmetFunctions={helmetFunctions}
					subtext={intl.t('GEO_RESTRICTED_SUBTITLE')}
					title={intl.t('SEARCH_LIST_PAGE.NO_RESULT_TITLE')}
					ctaTitle={intl.t('SEARCH_LIST_PAGE.BROWSE_EXPERIENCES')}
				/>
			);
		}

		const isDesktop = PlatformUtils.isDesktop();

		return isDesktop ? (
			<ProductPageDesktop {...this.props} />
		) : (
			<ProductPageMobile {...this.props} />
		);
	}
}

ProductPageElements.getMetaScript = ({
	currentCity,
	product,
	lang,
	slots,
	categoriesAndSubCategoriesInfo,
}: {
	currentCity: any;
	product: any;
	lang: any;
	slots: any;
	categoriesAndSubCategoriesInfo: any;
}) => {
	const schemaMetaData = getSiteMapMetaData({
		product,
		currentCity,
		lang,
		slots,
		categoriesAndSubCategoriesInfo,
	});
	return embedStructuredData({
		id: 'productPageSchemaScript',
		type: 'application/ld+json',
		scriptAsString: JSON.stringify(schemaMetaData),
	});
};

export const getServerSideProps = wrapper.getServerSideProps(
	store => async (ctx: any) => {
		const { query, req } = ctx;
		const { id, lang, bypassCache, itineraryPreviewId } = query;

		if (!isNumericProductId(id)) {
			return { notFound: true };
		}

		const context = initServerContext(ctx, store);
		const asPath = context.asPath;
		const pathname = context.pathname;
		const { zStore } = context;
		const isBot = context.isUABot;
		const allCookies = cookie.get(ctx);
		const apiLang = getApiString(lang) || getApiString(DEFAULT_LANGUAGE);
		const currentUrl = getCurrentUrl(req);
		const currentUrlPath = asPath.split('?')[0];
		const location = getLocationObjectFromRouter(query, pathname, asPath);
		const url = `${location.href}${location.search}`;

		const tracer = getServerTracer();
		const activeSpan = tracer?.scope?.()?.active?.();
		const parentSpan = tracer?.startSpan?.(
			'product_page_getServerSideProps',
			activeSpan ? { childOf: activeSpan } : {},
		);

		try {
			const cityParam = location.query?.city;
			let zustandState = getZState(zStore);
			if (!zustandState) {
				throw new Error('Missing zustand state in product page GSSP');
			}

			let basicInfoData: any = null;
			let basicInfoFetchError: any = null;
			let basicInfoFetchStatus: number | null = null;
			const basicInfoPromise = fetchTourGroupBasicInfoById({
				tourGroupId: id,
				state: store.getState(),
			})
				.then(json => {
					basicInfoFetchStatus = 200;
					basicInfoData = json;
				})
				.catch(err => {
					basicInfoFetchError = err;
					basicInfoFetchStatus = err?.status ?? null;
				});

			// Bot-only id-only fetches: SEO content fetched on the client for humans.
			const idOnlyBotPromises = isBot
				? [
						// @ts-expect-error TS(2345): Argument of type '{ id: any; lang: any; req: any; ... Remove this comment to see the full error message
						store.dispatch(fetchSimilarProducts({ id, lang, req })),
						store.dispatch(
							fetchPinnedReviewsByTgid({ tgId: id, lang }),
						),
				  ]
				: [];

			await Promise.all([
				loadCommonData(context, store, {
					includeOptionalNamespaces: [
						'RESERVE_NOW_PAY_LATER',
						'FLEXIBLE_CANCELLATION',
						'CANCELLATION_POLICY',
					],
					skipCookieCityHydration: true,
				}),
				basicInfoPromise,
			]);

			// Run id-only fetches after common bootstrap so currency-dependent
			// requests like slots use the hydrated SSR currency.
			await Promise.all([
				store.dispatch(changePage(PAGE_TYPE.EXPERIENCE)),
				store.dispatch(resetBookingStore({ id })),
				zustandState.loadProductMeetingPointDetails(id, lang),
				store.dispatch(fetchSlots({ id, forDays: 10 })),
				store.dispatch(
					fetchPoiInfo({
						tourgroupId: id,
						operatingSchedules: true,
					}),
				),
				store.dispatch(
					fetchReviewsByTgid({ tgId: id, lang, limit: 5 }),
				),
				store.dispatch(
					fetchItineraryData({
						id,
						sections: true,
						lang,
						bypassCache:
							bypassCache === 'true' && !!itineraryPreviewId,
					}),
				),
				...idOnlyBotPromises,
			]).catch((err: any) => {
				sendCoralogixLog({
					title: '[ProductPage] id-only parallel fetches failed',
					severity: LOG_LEVELS.WARNING as any,
					methodName: 'getServerSideProps',
					metaData: {
						productId: id,
						error: err?.message || err,
					},
					category: LOG_CATEGORIES.API_ERROR,
				});
			});

			const common = getCommonProps(context);

			if (basicInfoFetchError || !basicInfoData) {
				sendCoralogixLog({
					title: '[ProductPage] basic-info fetch failed',
					severity: LOG_LEVELS.ERROR as any,
					methodName: 'getServerSideProps',
					metaData: {
						productId: id,
						status: basicInfoFetchStatus,
						error:
							basicInfoFetchError?.message || basicInfoFetchError,
					},
					category: LOG_CATEGORIES.API_ERROR,
				});
				if (basicInfoFetchStatus === 404) {
					return { notFound: true };
				}
				ctx.res.statusCode = basicInfoFetchStatus || 500;
				throw (
					basicInfoFetchError ?? new Error('basic-info fetch failed')
				);
			}

			const {
				city,
				allTags,
				url: sanitizedUrl,
				secondaryCities,
			} = basicInfoData;

			const isSecondaryCity =
				secondaryCities &&
				secondaryCities.length &&
				secondaryCities.includes(cityParam);

			const cityCode = isSecondaryCity ? cityParam : city.code;
			const cityCodeForRequests = cityCode || undefined;
			const changeCityPromise = zustandState?.changeCity({
				cityCode,
				language: lang,
				context: ctx,
			});

			const isOneTimeEvent = allTags.indexOf(TOUR_TYPE.ONE_TIME) !== -1;

			if (isOneTimeEvent) {
				const computedUrl = `${getBookingLandingStageUrl(
					sanitizedUrl,
				)}${location.search}`;

				return {
					redirect: {
						destination: computedUrl,
						permanent: false,
					},
				};
			}

			const langParam = lang ? `/${lang.toLowerCase()}` : '';
			const computedUrl = `${langParam}${sanitizedUrl}${location.search}`;

			if (computedUrl !== url) {
				// URL differs — will fall through to prerender with fetched data
			}

			// Bot-only city-dependent fetches: SEO content fetched on the client for humans.
			const cityDependentBotPromises = isBot
				? [
						store.dispatch(
							fetchCollections({
								cityCode: cityCodeForRequests,
								lang,
								limit: 12,
							}),
						),
						store.dispatch(
							fetchCategoriesByCityCode({
								cityCode: cityCodeForRequests,
								lang,
							}),
						),
						cityCodeForRequests
							? Promise.resolve(
									zustandState.loadNearByCitiesByCity({
										cityCode: cityCodeForRequests,
										language: lang,
									}),
							  )
							: Promise.resolve(),
				  ]
				: [];

			/* PreRender Server Functions — city-dependent fetches (id-only already complete) */
			await Promise.all([
				changeCityPromise,
				store.dispatch(
					fetchProduct({
						id,
						lang,
						req,
						secondaryCity: isSecondaryCity ? cityParam : '',
						message: `product page - server - ${url}`,
					}),
				),
				...cityDependentBotPromises,
			]);

			zustandState = getZState(zStore);
			const currentCity = getZCurrentCity(zustandState);
			const { noIndex: isCityNoIndex } = currentCity || {};
			const product = getProduct(store.getState(), id);

			if (!product) {
				return { notFound: true };
			}

			const country = currentCity?.country;
			const countryCode = country?.code ?? null;
			const userCountryCode = getCountryCodeFromRequestContext(
				(req?.headers as Record<string, string>) ?? {},
				store.getState(),
			);
			const isGeoRestricted = userCountryCode
				? isGeoRestrictedTgid({
						countryCode: userCountryCode,
						tgid: String(id),
				  })
				: false;
			const { urlSlugs, canonicalUrl } = product;
			// In case of multiple nested url and english lang. Lang will be coming wrong.
			const correctLangUrl =
				typeof urlSlugs?.[apiLang] !== 'undefined'
					? urlSlugs?.[apiLang]
					: urlSlugs?.EN;

			if (currentUrlPath !== correctLangUrl) {
				const normalizedCurrentPath = normalizeUrl(currentUrlPath);
				const normalizedCorrectUrl = normalizeUrl(correctLangUrl);

				if (normalizedCurrentPath !== normalizedCorrectUrl) {
					return {
						redirect: {
							destination: `${correctLangUrl}${location.search}`,
							permanent: true,
						},
					};
				}
			}

			const getTitle = ({ store: s, params }: any) => {
				return getProductPageTitle(
					getProduct(s.getState(), params.id),
					undefined,
					params.lang,
					common.messages,
				);
			};
			const getExperienceUrl = ({ store: s, params }: any) => {
				const prod = getProduct(s.getState(), params.id);
				return `${getBaseUrl()}${prod?.urlSlugs?.[apiLang]}`;
			};
			const getMetaDescription = ({ store: s, params }: any) =>
				getProductMetaDescription(
					getProduct(s.getState(), params.id),
					undefined,
					params.lang,
					common.messages,
				);
			const getMetaTags = ({ store: s, params }: any) =>
				getProductMetaTags({
					product: getProduct(s.getState(), params.id),
					paramLang: params.lang,
					messages: common.messages,
				});

			const getMetaScript = ({ store: s, params }: any) => {
				const getMetaScriptSpan = tracer?.startSpan?.(
					'get_meta_script',
					{
						childOf: parentSpan,
					},
				);
				try {
					const prod = getProduct(s.getState(), params.id);
					const slots = getSlots(s.getState(), params.id);
					const categoriesAndSubCategoriesInfo =
						getCategoriesAndSubCategoriesInfo(s.getState(), {
							cityCode: cityCodeForRequests,
							lang,
							messages: common.messages,
							parentSpan: getMetaScriptSpan?.context?.(),
						});

					if (!prod || !currentCity) {
						return null;
					}
					return ProductPageElements.getMetaScript({
						currentCity,
						product: prod,
						lang: params.lang,
						slots,
						categoriesAndSubCategoriesInfo,
					});
				} finally {
					getMetaScriptSpan?.finish?.();
				}
			};

			const isProductNoIndex = isNoIndex({
				product,
				paramLang: query?.lang || 'en',
				isCityNoIndex,
			});
			const scripts = [
				getMetaScript({
					store,
					params: query,
				}),
			];

			// Slots are only used for generating Meta.
			if (isServer()) {
				store.dispatch(resetSlots({ productId: id }));
			}

			return {
				props: {
					...getAppCommonPageProps(common),
					id,
					cityCode: cityCodeForRequests,
					lang: lang || 'en',
					query,
					location,
					cookies: getSafeClientCookies(allCookies),
					helmetFunctions: {
						title: getTitle({ store, params: query }),
						canonicalUrl: canonicalUrl
							? canonicalUrl
							: getExperienceUrl({ store, params: query }),
						metaDescription: getMetaDescription({
							store,
							params: query,
						}),
						metaTagString: getMetaTags({ store, params: query }),
						isNoIndex: isProductNoIndex,
						scripts,
						currentUrl,
					},
					isBot,
					countryCode,
					isGeoRestricted,
				},
			};
		} finally {
			parentSpan?.finish?.();
		}
	},
);

const ConnectedProductPage = connectProductPage(
	wrapProductPageWithIntl(ProductPageElements),
);
const ProductPageWithZStore = withZustandStore<
	React.ComponentProps<typeof ConnectedProductPage>,
	Pick<
		TStoreState,
		| 'productMeetingPointDetails'
		| 'cities'
		| 'currentCityCode'
		| 'nearByCities'
	>
>(ConnectedProductPage, {
	selector: state => ({
		productMeetingPointDetails: state.productMeetingPointDetails,
		cities: getZCitiesMap(state),
		currentCityCode: getZCurrentCityCode(state),
		nearByCities: getZNearByCitiesMap(state),
	}),
});

const ProductPage = withPageError(ProductPageWithZStore);

export default ProductPage;
