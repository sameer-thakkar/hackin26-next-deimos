/* Node Dependencies */
import React from 'react';
import dynamic from 'next/dynamic';

/* Components/Containers */
const ProductPageDesktop = dynamic(() =>
	import('Containers/desktop/productPage'),
);
const ProductPageMobile = dynamic(() =>
	import('Containers/mobile/productPage'),
);

import cookie from 'nookies';
import { fromJS } from 'immutable';
import ProductPageBase, {
	connectProductPage,
} from 'Containers/common/productPage';
import embedStructuredData from 'Components/common/embedStructuredData';
/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import {
	getSiteMapMetaData,
	getProductPageTitle,
	getCanonicalURL,
	getProductMetaDescription,
	isNoIndex as isNoIndexfromProductUtils,
	getProductMetaTags,
} from 'Utils/productUtils';
import {
	getApiCDNBaseUrl,
	getBookingLandingStageUrl,
	getCurrentUrl,
	getLocationObjectFromRouter,
	isNumericProductId,
} from 'Utils/urlUtils';
import { getProduct, getSlots } from 'Utils/stateUtils';
import fetch from 'Utils/fetchWrapper';
import { renderError } from 'Server/errors';
import { redirectTo } from 'Utils/redirectUtils';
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
/* Constants */
import { PAGE_TYPE, TOUR_TYPE } from 'Constants/constants';

class ProductPageElements extends ProductPageBase {
	componentDidMount() {
		super.componentDidMount();
	}

	componentDidUpdate(prevProps, prevState) {
		super.componentDidUpdate(prevProps, prevState);
	}

	render() {
		return PlatformUtils.isDesktop() ? (
			<ProductPageDesktop {...this.props} />
		) : (
			<ProductPageMobile {...this.props} />
		);
	}
}

ProductPageElements.getMetaScript = ({ product, lang, slots }) => {
	const schemaMetaData = getSiteMapMetaData({
		product,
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
	const { store, query, req, pathname, asPath, res } = ctx;
	const allCookies = req ? cookie.get(ctx) : cookie.get();
	const { id, lang } = query;
	const currentUrl = req ? getCurrentUrl(req) : window.location.href;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const url = `${location.href}${location.search}`;
	if (!isNumericProductId(id)) {
		return renderError(res, 404);
	}

	/* PrePush Server Functions */
	const checkForRedirect = await fetch(
		`${getApiCDNBaseUrl({
			state: store.getState(),
		})}/api/v2/tour-group/basic-info/get/id/${id}`,
	)
		.then(response => response.json())
		.then(json => {
			const { city, allTags, url: sanitizedUrl } = json;
			store.dispatch(changeCity({ cityCode: city.code }));
			const isOneTimeEvent = allTags.indexOf(TOUR_TYPE.ONE_TIME) !== -1;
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
			if (computedUrl !== url) {
				redirectTo(res, computedUrl);
			}
		})
		.catch(err => {
			if (err && err.status === 404) {
				return renderError(res, 404);
			}
			return renderError(res, 500);
		});

	if (checkForRedirect) {
		return {};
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

	const getTitle = ({ store, params }) =>
		getProductPageTitle(getProduct(store.getState(), params.id));
	const getAmpUrl = ({ store, params }) =>
		getCanonicalURL({
			product: getProduct(store.getState(), params.id),
			paramLang: params.lang,
			isAmp: true,
		});

	const getCanonicalUrl = ({ store, params }) =>
		getCanonicalURL({
			product: getProduct(store.getState(), params.id),
			paramLang: params.lang,
		});

	const getMetaDescription = ({ store, params }) =>
		getProductMetaDescription(getProduct(store.getState(), params.id));

	const isNoIndex = ({ store, params }) =>
		isNoIndexfromProductUtils({
			product: getProduct(store.getState(), params.id),
			paramLang: params.lang,
		});

	const getMetaTags = ({ store, params }) =>
		getProductMetaTags({
			product: getProduct(store.getState(), params.id),
			isAmp: false,
		});

	const getMetaScript = ({ store, params }) => {
		const state = store.getState();
		const product = getProduct(state, params.id);
		const slots = getSlots(state, params.id);
		const currentCityCode = state.getIn(['city', 'currentCityCode']);
		const currentCity = state.getIn(['city', 'citiesMap', currentCityCode]);
		if (!product || !currentCity) {
			return null;
		}
		return ProductPageElements.getMetaScript({
			product,
			lang: params.lang,
			slots,
		});
	};

	return {
		id,
		lang: lang || 'en',
		query,
		cookies: fromJS(allCookies),
		helmetFunctions: {
			title: getTitle({ store, params: query }),
			canonicalUrl: getCanonicalUrl({ store, params: query }),
			metaDescription: getMetaDescription({ store, params: query }),
			metaTagString: getMetaTags({ store, params: query }),
			isNoIndex: isNoIndex({ store, params: query }),
			ampUrl: getAmpUrl({ store, params: query }),
			scripts: getMetaScript({ store, params: query }),
			currentUrl,
		},
	};
};

const ProductPage = connectProductPage(ProductPageElements);

export const config = { amp: 'hybrid' };

export default ProductPage;
