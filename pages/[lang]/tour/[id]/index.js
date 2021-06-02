/* eslint-disable react/display-name */
/* Node Dependencies */
import React from 'react';
import { strings } from 'Constants/strings';
import dynamic from 'next/dynamic';
import cookie from 'nookies';
import { fromJS } from 'immutable';
import ProductPageBase, {
	connectProductPage,
} from 'Containers/common/productPage';
import embedStructuredData from 'Components/common/embedStructuredData';

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import {
	getProductMetaDescription,
	getProductMetaTags,
	getProductPageTitle,
	getSiteMapMetaData,
	getURLSlugForEntity,
	isNoIndex as isNoIndexfromProductUtils,
} from 'Utils/productUtils';
import {
	getApiCDNBaseUrl,
	getApiString,
	getBookingLandingStageUrl,
	getCurrentUrl,
	getLocationObjectFromRouter,
	isAmpUrl,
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
import { getABTestingVariant } from 'Utils/experiments/experimentUtils';

/* Redux Store/Thunks */
import { changePage } from 'Actions/page';
import { resetBookingStore } from 'Actions/booking';
import { fetchProduct } from 'Thunks/product';
import { fetchSimilarProducts } from 'Thunks/similarProducts';
import { fetchSlots } from 'Thunks/slots';
import {
	fetchReviewsByTgid,
	FILTER_TYPE as REVIEW_FILTER_TYPE,
} from 'Thunks/review';
import { fetchCities } from 'Thunks/city';
import { changeCity } from 'Actions/city';
import { productStore, similarProductStore } from 'Reducers/product';
import { pricingStore } from 'Reducers/pricing';
import { discountedFutures } from 'Reducers/discountedFutures';
import { reviewStore } from 'Reducers/review';
import { bookings } from 'Reducers/booking';
import { injectReducers, withReducers } from 'Store/injectReducers';

/* Constants */
import {
	COOKIE,
	PAGE_TYPE,
	RECENTLY_VIEWED_ENTITIES,
	TOUR_TYPE,
} from 'Constants/constants';
import { EXPERIMENT_NAMES } from 'Constants/experiments';

/* Components/Containers */
import PageLoader from 'Components/common/pageLoader';
const ProductPageDesktopRevamped = dynamic(
	() => import('Containers/desktop/productPageRevamped'),
	{
		loading: () => <PageLoader />,
	},
);
const ProductPageMobileRevamped = dynamic(
	() => import('Containers/mobile/productPageRevamped'),
	{
		loading: () => <PageLoader />,
	},
);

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
	showPPRevamp = false;

	state = {
		isABVariantSelected: this.props.isBot,
	};

	componentDidMount() {
		const { product, lang, isBot, hsid } = this.props;
		const cookies = cookie.get();
		super.componentDidMount();
		const { id, name, urlSlugs, city, imageUploads } = product;
		const recentlyViewedProductObj = {
			id,
			pageAsPath: urlSlugs.get(lang ? lang.toUpperCase() : 'EN'),
			displayName: name,
			cityCode: city.get('code'),
			searchType: 'product',
			imageUrl:
				imageUploads &&
				imageUploads.get(0) &&
				imageUploads.getIn([0, 'url']),
		};
		saveEntitiesToLocalStorage({
			key: RECENTLY_VIEWED_ENTITIES,
			value: recentlyViewedProductObj,
		});
		const updatedHsid = hsid || cookies[COOKIE.SANDBOX_ID];
		if (updatedHsid && !isBot) {
			this.setABTestingVariant(updatedHsid, cookies);
			this.setState({
				isABVariantSelected: true,
			});
		}
	}

	componentDidUpdate(prevProps, prevState) {
		const { isBot, hsid } = this.props;
		const cookies = cookie.get();
		if (hsid && hsid !== prevProps.hsid && !isBot && !this.showPPRevamp) {
			this.setABTestingVariant(hsid, cookies);
			this.setState({
				isABVariantSelected: true,
			});
		}
		super.componentDidUpdate(prevProps, prevState);
	}

	setABTestingVariant = (hsid, cookies) => {
		this.showPPRevamp =
			getABTestingVariant(
				EXPERIMENT_NAMES.NEW_PRODUCT_PAGE,
				fromJS({ [COOKIE.SANDBOX_ID]: hsid }),
			) === 'SHOW' || cookies['showPPRevamp'] === 'true';
	};

	render() {
		const { isBot, isAmp } = this.props;
		const { isABVariantSelected } = this.state;
		const isDesktop = PlatformUtils.isDesktop();
		const oldProductPageVersion = isDesktop ? (
			<ProductPageDesktop {...this.props} />
		) : (
			<ProductPageMobile {...this.props} />
		);
		const revampedProductPageVersion = isDesktop ? (
			<ProductPageDesktopRevamped {...this.props} />
		) : (
			<ProductPageMobileRevamped {...this.props} />
		);
		if (isAmp) this.showPPRevamp = false;
		if (isBot) {
			return oldProductPageVersion;
		} else if (!isABVariantSelected && !isAmp) {
			return <PageLoader />;
		} else {
			return this.showPPRevamp
				? revampedProductPageVersion
				: oldProductPageVersion;
		}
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
	const isAmp = isAmpUrl(query);

	if (!isNumericProductId(id)) {
		return renderError(res, 404);
	}
	const apiLang = getApiString(lang);

	injectReducers(store, reducers);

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
					redirectTo(res, computedUrl);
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

	await store.dispatch(fetchCities());
	await store.dispatch(changePage(PAGE_TYPE.EXPERIENCE));
	await store.dispatch(resetBookingStore({ id }));
	await store.dispatch(fetchProduct({ id, lang, req }));
	await store.dispatch(fetchSimilarProducts({ id, lang, req }));
	await store.dispatch(fetchSlots({ id, forDays: 10 }));
	await store.dispatch(fetchReviewsByTgid({ tgId: id, limit: 10 }));
	await store.dispatch(
		fetchReviewsByTgid({
			tgId: id,
			filterType: REVIEW_FILTER_TYPE.TOP,
		}),
	);

	const { urlSlugs, canonicalUrl } = getProduct(store.getState(), id);
	// In case of multiple nested url and english lang. Lang will be coming wrong.
	const correctLangUrl =
		typeof urlSlugs.get(apiLang) !== 'undefined'
			? urlSlugs.get(apiLang)
			: urlSlugs.get('EN');
	if (currentUrlPath !== correctLangUrl) {
		redirectTo(res, `${correctLangUrl}${location.search}`, 301);
	}

	const getTitle = ({ store, params }) =>
		getProductPageTitle(getProduct(store.getState(), params.id));

	const getExperienceUrl = ({ store, params, isAmp = false }) =>
		getURLSlugForEntity({
			product: getProduct(store.getState(), params.id),
			paramLang: params.lang,
			isAmp,
		});

	const getMetaDescription = ({ store, params }) =>
		getProductMetaDescription(getProduct(store.getState(), params.id));

	const isNoIndex = ({ store, params, isCityDiscoverable }) =>
		isNoIndexfromProductUtils({
			product: getProduct(store.getState(), params.id),
			paramLang: params.lang,
			isCityDiscoverable,
		});

	const getMetaTags = ({ store, params, isAmp }) =>
		getProductMetaTags({
			product: getProduct(store.getState(), params.id),
			isAmp,
		});
	const state = store.getState();
	const currentCityCode = state.getIn(['city', 'currentCityCode']);
	const getMetaScript = ({ params }) => {
		const product = getProduct(state, params.id);
		const slots = getSlots(state, params.id);
		const currentCity = state.getIn(['city', 'citiesMap', currentCityCode]);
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
	return {
		id,
		isAmp,
		lang: lang || 'en',
		query,
		product: getProduct(store.getState(), id),
		cookies: fromJS(allCookies),
		helmetFunctions: {
			title: getTitle({ store, params: query }),
			canonicalUrl: canonicalUrl
				? canonicalUrl
				: getExperienceUrl({ store, params: query }),
			metaDescription: getMetaDescription({ store, params: query }),
			metaTagString: getMetaTags({ store, params: query, isAmp }),
			isNoIndex: isNoIndex({ store, params: query, isCityDiscoverable }),
			ampUrl: getExperienceUrl({ store, params: query, isAmp: true }),
			scripts: getMetaScript({ store, params: query }),
			currentUrl,
		},
		isBot,
	};
};

const reducers = {
	productStore,
	similarProductStore,
	pricingStore,
	discountedFutures,
	reviewStore,
	bookings,
};

const ProductPage = withReducers(
	connectProductPage(ProductPageElements),
	reducers,
);

export const config = { amp: 'hybrid' };

export default ProductPage;
