/* eslint-disable react/display-name */
/* Node Dependencies */
import React from 'react';
import { strings } from 'Constants/strings';
import dynamic from 'next/dynamic';
import cookie from 'nookies';
import ProductPageBase, {
	connectProductPage,
} from 'Containers/common/productPage';

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import {
	getOfferBoosterLabel,
	getProductMetaDescription,
	getProductMetaTags,
	getProductPageTitle,
	getSiteMapMetaData,
	getURLSlugForEntity,
	isMultiVariantProduct,
	isNoIndex as isNoIndexfromProductUtils,
} from 'Utils/productUtils';
import {
	getApiCDNBaseUrl,
	getApiString,
	getBookingLandingStageUrl,
	getCurrentUrl,
	getLocationObjectFromRouter,
	isNumericProductId,
} from 'Utils/urlUtils';
import {
	getDiscoverableCityCodes,
	getProduct,
	getSlots,
} from 'Utils/stateUtils';
import fetch from 'Utils/fetchWrapper';
import { renderError } from 'Server/errors';
import { redirectTo } from 'Utils/redirectUtils';
import { saveEntitiesToLocalStorage } from 'Utils/cityUtils';
import {
	getExperiencePageEventCommonProperties,
	sendVariableToDataLayer,
	trackPageView,
} from 'Utils/analytics';

/* Redux Store/Thunks */
import { changePage } from 'Actions/page';
import { resetBookingStore } from 'Actions/booking';
import { fetchProduct } from 'Thunks/product';
import { fetchSimilarProducts } from 'Thunks/similarProducts';
import { fetchSlots } from 'Thunks/slots';
import { fetchReviewsByTgid } from 'Thunks/review';
import { fetchCities, fetchNearByCities } from 'Thunks/city';
import { changeCity } from 'Actions/city';
import { fetchCollections } from 'Thunks/collections';
import { fetchCategoriesByCityCode } from 'Thunks/categories';

/* Constants */
import {
	ANALYTICS_FLOW_TYPE,
	PAGE_TYPE,
	RECENTLY_VIEWED_ENTITIES,
	TOUR_TYPE,
} from 'Constants/constants';
import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import PRODUCT_VIDEOS from 'Constants/productVideos';

/* Components/Containers */
import embedStructuredData from 'Components/common/embedStructuredData';
import PageLoader from 'Components/common/pageLoader';
import Error from 'pages/_error';
import { isTourGroupOpenDated } from 'Utils/bookingFlowUtils';

const ProductPageDesktop = dynamic(
	() => import('Containers/desktop/productPage'),
	{
		loading: () => <PageLoader />,
	},
);
const ProductPageMobile = dynamic(
	() => import('Containers/mobile/productPage'),
	{
		loading: () => <PageLoader />,
	},
);

class ProductPageElements extends ProductPageBase {
	componentDidMount() {
		const { product, lang, error } = this.props;
		if (error) return;
		super.componentDidMount();
		const { id, name, urlSlugs, city, imageUploads, wanderfestOfferData } =
			product;
		const {
			productBoosterType: boosterOfferType,
			productBannerType: bannerOfferType,
		} = wanderfestOfferData || {};
		if (PlatformUtils.isDesktop()) {
			sendVariableToDataLayer({
				name: ANALYTICS_PROPERTIES.IS_VIDEO_PRESENT,
				value: id && !!PRODUCT_VIDEOS[id],
			});
		}
		let flowType;
		const isOpenDated = isTourGroupOpenDated(product);
		if (isOpenDated) {
			flowType = isMultiVariantProduct(product)
				? ANALYTICS_FLOW_TYPE.OPEN_DATED_MULTI_VARIANT
				: ANALYTICS_FLOW_TYPE.OPEN_DATED_NO_VARIANT;
		}
		trackPageView({
			pageType: PAGE_TYPE.EXPERIENCE,
			...getExperiencePageEventCommonProperties(product),
			...(isOpenDated && { 'Flow Type': flowType }),
			...(boosterOfferType && {
				Descriptor: getOfferBoosterLabel(boosterOfferType),
			}),
			...(bannerOfferType && {
				'Banner Type': bannerOfferType,
			}),
		});
		const recentlyViewedProductObj = {
			id,
			pageAsPath: urlSlugs?.[lang ? lang.toUpperCase() : 'EN'],
			displayName: name,
			cityCode: city?.code,
			searchType: 'product',
			imageUrl:
				imageUploads && imageUploads?.[0] && imageUploads?.[0]?.url,
		};
		saveEntitiesToLocalStorage({
			key: RECENTLY_VIEWED_ENTITIES,
			value: recentlyViewedProductObj,
		});
	}

	componentDidUpdate(prevProps, prevState) {
		super.componentDidUpdate(prevProps, prevState);
	}

	render() {
		const { error, statusCode } = this.props;
		if (error) return <Error statusCode={statusCode} />;

		const isDesktop = PlatformUtils.isDesktop();
		return isDesktop ? (
			<ProductPageDesktop {...this.props} />
		) : (
			<ProductPageMobile {...this.props} />
		);
	}
}

ProductPageElements.getMetaScript = ({ currentCity, product, lang, slots }) => {
	const schemaMetaData = getSiteMapMetaData({
		product,
		currentCity,
		lang,
		slots,
	});
	return embedStructuredData({
		id: 'productPageSchemaScript',
		type: 'application/ld+json',
		scriptAsString: JSON.stringify(schemaMetaData),
	});
};

ProductPageElements.getInitialProps = async ctx => {
	const { store, query, req, pathname, asPath, res, localizedStrings } = ctx;
	const userAgent = req ? req.headers['user-agent'] : navigator.userAgent;
	const isBot = req
		? req.headers['x-bot'] === 'true'
		: PlatformUtils.isBot(userAgent);
	const allCookies = req ? cookie.get(ctx) : cookie.get();
	const { id, lang } = query;
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const currentUrlPath = asPath.split('?')[0];
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const url = `${location.href}${location.search}`;
	if (!isNumericProductId(id)) {
		return renderError(res, 404);
	}
	const apiLang = getApiString(lang);

	if (localizedStrings) {
		strings.setContent({
			default: localizedStrings,
		});
	}

	/* PrePush Server Functions */
	try {
		await fetch(
			`${getApiCDNBaseUrl({
				state: store.getState(),
			})}/api/v2/tour-group/basic-info/get/id/${id}`,
		)
			.then(response => response.json())
			.then(json => {
				const { city, allTags, url: sanitizedUrl } = json;
				store.dispatch(changeCity({ cityCode: city.code }));
				const isOneTimeEvent =
					allTags.indexOf(TOUR_TYPE.ONE_TIME) !== -1;
				if (isOneTimeEvent) {
					const computedUrl = `${getBookingLandingStageUrl(
						sanitizedUrl,
					)}${location.search}`;
					return redirectTo(res, computedUrl);
				}
				const langParam = lang ? `/${lang.toLowerCase()}` : '';
				const computedUrl = `${langParam}${sanitizedUrl}${location.search}`;
				if (computedUrl === url) {
					return Promise.resolve();
				}
			});
	} catch (err) {
		if (err && err.status === 404) {
			return renderError(res, 404);
		}
		return renderError(res, 500);
	}
	/* PreRender Server Functions */

	await Promise.all([
		store.dispatch(fetchCities()),
		store.dispatch(changePage(PAGE_TYPE.EXPERIENCE)),
		store.dispatch(resetBookingStore({ id })),
		store.dispatch(fetchProduct({ id, lang, req })),
		store.dispatch(fetchSimilarProducts({ id, lang, req })),
		store.dispatch(fetchSlots({ id, forDays: 10 })),
		store.dispatch(fetchReviewsByTgid({ tgId: id, limit: 500 })),
	]);

	const { urlSlugs, canonicalUrl } = getProduct(store.getState(), id);
	// In case of multiple nested url and english lang. Lang will be coming wrong.
	const correctLangUrl =
		typeof urlSlugs?.[apiLang] !== 'undefined'
			? urlSlugs?.[apiLang]
			: urlSlugs?.EN;
	if (currentUrlPath !== correctLangUrl) {
		return redirectTo(res, `${correctLangUrl}${location.search}`, 301);
	}

	const getTitle = ({ store, params }) =>
		getProductPageTitle(getProduct(store.getState(), params.id));

	const getExperienceUrl = ({ store, params }) =>
		getURLSlugForEntity({
			product: getProduct(store.getState(), params.id),
			paramLang: params.lang,
		});

	const getMetaDescription = ({ store, params }) =>
		getProductMetaDescription(getProduct(store.getState(), params.id));

	const isNoIndex = ({ store, params, isCityDiscoverable }) =>
		isNoIndexfromProductUtils({
			product: getProduct(store.getState(), params.id),
			paramLang: params.lang,
			isCityDiscoverable,
		});

	const getMetaTags = ({ store, params }) =>
		getProductMetaTags({
			product: getProduct(store.getState(), params.id),
			paramLang: params.lang,
		});
	const state = store.getState();
	const currentCityCode = state?.city?.currentCityCode;
	const currentCity = state?.city?.citiesMap?.[currentCityCode];
	const getMetaScript = ({ params }) => {
		const product = getProduct(state, params.id);
		const slots = getSlots(state, params.id);
		if (!product || !currentCity) {
			return null;
		}
		return ProductPageElements.getMetaScript({
			currentCity,
			product,
			lang: params.lang,
			slots,
		});
	};
	const discoverableCityCodes = getDiscoverableCityCodes(store.getState());
	const isCityDiscoverable = discoverableCityCodes.includes(currentCityCode);
	const cityLatitude = currentCity?.latitude;
	const cityLongitude = currentCity?.longitude;

	await Promise.all([
		store.dispatch(
			fetchCollections({
				cityCode: currentCityCode,
				lang,
				limit: 10,
			}),
		),
		store.dispatch(
			fetchCategoriesByCityCode({ cityCode: currentCityCode, lang }),
		),
		store.dispatch(
			fetchNearByCities({
				cityLatitude,
				cityLongitude,
				cityCode: currentCityCode,
			}),
		),
	]);

	return {
		id,
		lang: lang || 'en',
		query,
		product: getProduct(store.getState(), id),
		location,
		cookies: allCookies,
		helmetFunctions: {
			title: getTitle({ store, params: query }),
			canonicalUrl: canonicalUrl
				? canonicalUrl
				: getExperienceUrl({ store, params: query }),
			metaDescription: getMetaDescription({ store, params: query }),
			metaTagString: getMetaTags({ store, params: query }),
			isNoIndex: isNoIndex({ store, params: query, isCityDiscoverable }),
			scripts: [getMetaScript({ store, params: query })],
			currentUrl,
		},
		isBot,
	};
};

const ProductPage = connectProductPage(ProductPageElements);

export default ProductPage;
