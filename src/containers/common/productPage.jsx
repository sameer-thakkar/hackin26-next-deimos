import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { List } from 'immutable';
import { Cookies } from 'react-cookie';
import { resetBookingStore, setBookingStage } from 'Actions/booking';
import { changeCity } from 'Actions/city';
import { notFound, redirect } from 'Server/errors';
import { fetchCities } from 'Thunks/city';
import { fetchSimilarProducts } from 'Thunks/similarProducts';
import { fetchProduct } from 'Thunks/product';
import { fetchSlots } from 'Thunks/slots';
import { fetchPricing } from 'Thunks/pricing';
import {
	fetchReviewsByTgid,
	FILTER_TYPE as REVIEW_FILTER_TYPE,
} from 'Thunks/review';
import { changePage } from 'Actions/page';
import embedScript from 'Components/common/embedScript';
import {
	CUSTOM_DIMENSIONS_KEYS,
	PAGE_TYPES,
	TOUR_TYPE,
} from 'Constants/constants';
import ProductUtils from 'Utils/productUtils';
import UrlUtils from 'Utils/urlUtils';
import StateUtils from 'Utils/stateUtils';
import fetch from 'Utils/fetchWrapper';
import ReviewUtils from 'Utils/reviewUtils';
import Gen from 'Utils/gen';
import Analytics from 'Utils/analytics';

class ProductPageElements extends React.PureComponent {
	static propTypes = {
		citiesMap: PropTypes.object.isRequired,
		currentCity: PropTypes.object,
		currentCityCode: PropTypes.string,
		product: PropTypes.object,
		pricing: PropTypes.object,
		// TODO: Overall reviews is not used in product page now. Only top reviews are.
		// Nevertheless, mobile page shows all reviews in a popup in the page and they are not being fetched
		// asynchronously. Hence keeping this for now. Make it async and remove this call since it's an
		// unnecessary overhead.
		reviews: PropTypes.object,
		topReviews: PropTypes.object,
		id: PropTypes.string.isRequired,
		lang: PropTypes.string,
		params: PropTypes.object.isRequired,
		user: PropTypes.object,
		similarProductIds: PropTypes.object,
		preMountDispatch: PropTypes.func.isRequired,
		onMountDispatch: PropTypes.func.isRequired,
		onCityMismatch: PropTypes.func.isRequired,
		onUrlChange: PropTypes.func.isRequired,
		onStageChange: PropTypes.func.isRequired,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
		host: PropTypes.string.isRequired,
	};

	static async getInitialProps ({store, query, pathname, isServer, asPath, req}) {
		const {lang} = query;
		const id = '7442';
		console.log("aaaya", id);
		if(id !== '<anonymous>') {
			await store.dispatch(changePage(PAGE_TYPES.PRODUCT));
			await store.dispatch(resetBookingStore({id}));
			await store.dispatch(fetchProduct({id, lang, req}));
			await store.dispatch(
				fetchSimilarProducts({id, lang, req}),
			);
			await store.dispatch(fetchSlots({id, forDays: 10}));
			// TODO: Implement pagination in mobile and get rid of limit.
			// TODO: Implement async fetch of reviews in mobile and get rid of this call itself.
			await store.dispatch(fetchReviewsByTgid({tgId: id, limit: 10}));
			await store.dispatch(
				fetchReviewsByTgid({
					tgId: id,
					filterType: REVIEW_FILTER_TYPE.TOP,
				}),
			);
			await store.dispatch(fetchCities());
		}
		return {
			id,
			lang: lang || 'en'
		}
	}

	componentDidMount() {
		const {
			id,
			lang,
			preMountDispatch,
			product,
			currentCity,
			onMountDispatch,
		} = this.props;
		const { currency, listingPrice } = product || {};
		Analytics.sendVariableToDataLayer({
			name: CUSTOM_DIMENSIONS_KEYS.EXPERIENCE_PRICE,
			value: null,
		});
		if (listingPrice) {
			const { finalPrice } = listingPrice;
			const experiencePrice = Gen.formatPrice(finalPrice, currency);
			Analytics.sendVariableToDataLayer({
				name: CUSTOM_DIMENSIONS_KEYS.EXPERIENCE_PRICE,
				value: experiencePrice,
			});
		}
		preMountDispatch(id, lang);
		this.alignStateToProduct(product, currentCity);
		onMountDispatch(id, lang);
		// this.updateDocumentTitle();
	}

	componentDidUpdate(prevProps) {
		const {
			id,
			lang,
			product,
			currentCity,
			onMountDispatch,
			onUrlChange,
		} = this.props;
		if (id !== prevProps.id) {
			onMountDispatch(id, lang);
			onUrlChange({ id });
		}
		this.alignStateToProduct(product, currentCity);
		// this.updateDocumentTitle();
	}

	shouldDisableTranslate = () => {
		const { language } = this.props.product;
		return language === this.props.lang.toUpperCase();
	};

	updateDocumentTitle = () => {
		const { product } = this.props;
		document.title =
			ProductUtils.getProductPageTitle(product) || document.title;
	};

	alignStateToProduct = (product, city) => {
		const { onCityMismatch, cookies } = this.props;
		if (product) {
			if (city) {
				const productCityCode = ProductUtils.getTourCityCode(product);
				const currentCityCode = city.get('cityCode');
				if (currentCityCode !== productCityCode) {
					onCityMismatch({ cityCode: productCityCode, cookies });
				}
			} else {
				const productCityCode = ProductUtils.getTourCityCode(product);
				onCityMismatch({ cityCode: productCityCode, cookies });
			}
		}
	};
}

const mapStateToProps = (state, ownProps) => {
	const {id, lang} = ownProps;
	const currentCityCode = state.getIn(['city', 'currentCityCode']);
	const similarProductIds =
		state.getIn(['similarProductStore', String(id), 'productIdList']) ||
		new List();
	return {
		currentCity: state.getIn(['city', 'citiesMap', currentCityCode]),
		currentCityCode,
		citiesMap: StateUtils.getCitiesMap(state),
		product: state.getIn(['productStore', 'byId', String(id)]),
		pricing: state.getIn(['pricingStore', 'byProductId', String(id)]),
		reviews: ReviewUtils.getReviewsFromStore(
			state.getIn(['reviewStore']),
			id,
			'',
		),
		topReviews: ReviewUtils.getReviewsFromStore(
			state.getIn(['reviewStore']),
			id,
			REVIEW_FILTER_TYPE.TOP,
		),
		user: StateUtils.getUser(state),
		host: StateUtils.getHost(state),
		similarProductIds,
	};
};

const mapDispatchToProps = (dispatch, ownProps) => ({
	preMountDispatch(id) {
		dispatch(resetBookingStore({ id }));
	},
	onMountDispatch(id, lang) {
		dispatch(changePage(PAGE_TYPES.PRODUCT));
		dispatch(fetchProduct({ id, lang }));
		// TODO: Implement pagination in mobile and get rid of limit.
		// TODO: Implement async fetch of reviews in mobile and get rid of this call itself.
		dispatch(fetchReviewsByTgid({ tgId: id, limit: 1000 }));
		dispatch(
			fetchReviewsByTgid({
				tgId: id,
				filterType: REVIEW_FILTER_TYPE.TOP,
			}),
		);
		dispatch(fetchPricing({ productId: id, lang: ownProps.lang }));
		dispatch(fetchSimilarProducts({ id, lang: ownProps.lang}));
	},
	onStageChange({ id, stage }) {
		dispatch(setBookingStage({ id, stage }));
	},
	onCityMismatch({ cityCode, cookies }) {
		dispatch(changeCity({ cityCode, cookies }));
	},
	// POC HACKS: Lang changed to en
	onUrlChange({ id }) {
		dispatch(resetBookingStore({ id }));
		dispatch(fetchProduct({ id }));
		dispatch(fetchPricing({ productId: id, lang: ownProps.lang }));
		dispatch(fetchSimilarProducts({ id, lang: ownProps.lang }));
	},
});

/**
 *
 * Functions for SEO start
 */

// To be called from client end
// ProductPageElements.getMetaScript = ({ product, lang, slots, isServer }) => {
// 	const schemaMetaData = ProductUtils.getSiteMapMetaData({
// 		product,
// 		lang,
// 		slots,
// 	});
// 	return embedScript({
// 		id: 'productPageSchemaScript',
// 		type: 'application/ld+json',
// 		scriptAsString: JSON.stringify(schemaMetaData),
// 		isServer,
// 	});
// };

// To be called from server end
// const getMetaScript = ({ store, params }) => {
// 	const state = store.getState();
// 	const product = StateUtils.getProduct(state, params.id);
// 	const slots = StateUtils.getSlots(state, params.id);
// 	const currentCityCode = state.getIn(['city', 'currentCityCode']);
// 	const currentCity = state.getIn(['city', 'citiesMap', currentCityCode]);
// 	if (!product || !currentCity) {
// 		return null;
// 	}
// 	return ProductPageElements.getMetaScript({
// 		product,
// 		lang: params.lang,
// 		slots,
// 		isServer: true,
// 	});
// };
//
// // To be called from server end
// const getTitle = ({ store, params }) =>
// 	ProductUtils.getProductPageTitle(
// 		StateUtils.getProduct(store.getState(), params.id),
// 	);
//
// const getAmpUrl = ({ store, params }) =>
// 	ProductUtils.getCanonicalURL({
// 		product: StateUtils.getProduct(store.getState(), params.id),
// 		paramLang: params.lang,
// 		isAmp: true,
// 	});
//
// const getCanonicalUrl = ({ store, params }) =>
// 	ProductUtils.getCanonicalURL({
// 		product: StateUtils.getProduct(store.getState(), params.id),
// 		paramLang: params.lang,
// 	});
//
// const getMetaDescription = ({ store, params }) =>
// 	ProductUtils.getProductMetaDescription(
// 		StateUtils.getProduct(store.getState(), params.id),
// 	);
//
// const isNoIndex = ({ store, params }) =>
// 	ProductUtils.isNoIndex({
// 		product: StateUtils.getProduct(store.getState(), params.id),
// 		paramLang: params.lang,
// 	});
//
// const getMetaTags = ({ store, params }) =>
// 	ProductUtils.getProductMetaTags({
// 		product: StateUtils.getProduct(store.getState(), params.id),
// 		isAmp: false,
// 	});
//
// const checkForRedirect = ({ store, location, params, cookies }) => {
// 	const { id, lang } = params;
// 	const url = `${location.pathname}${location.search}`;
// 	if (!UrlUtils.isNumericProductId(id)) {
// 		return Promise.reject(notFound(`Product-${id} is not valid`));
// 	}
// 	return fetch(
// 		`${UrlUtils.getApiCDNBaseUrl({
// 			state: store.getState(),
// 		})}/api/v2/tour-group/basic-info/get/id/${id}`,
// 	)
// 		.then(response => response.json())
// 		.then(json => {
// 			const { city, allTags, url: sanitizedUrl } = json;
// 			store.dispatch(changeCity({ cityCode: city.code, cookies }));
// 			const isOneTimeEvent = allTags.indexOf(TOUR_TYPE.ONE_TIME) !== -1;
// 			if (isOneTimeEvent) {
// 				const computedUrl = `${UrlUtils.getBookingLandingStageUrl(
// 					sanitizedUrl,
// 				)}${location.search}`;
// 				return Promise.reject(redirect(computedUrl, false));
// 			}
// 			const langParam = lang ? `/${lang.toLowerCase()}` : '';
// 			const computedUrl = `${langParam}${sanitizedUrl}${location.search}`;
// 			if (computedUrl === url) {
// 				return Promise.resolve();
// 			}
// 			return Promise.reject(redirect(computedUrl, true));
// 		})
// 		.catch(err => {
// 			if (err && err.status === 404) {
// 				return Promise.reject(notFound(`Product-${id} is not found`));
// 			}
// 			return Promise.reject(err);
// 		});
// };
//
// // Random Funda: Always be careful of Number id vs string id.
// const fetchData = ({ store, params, req }) =>
// 	Promise.all([
// 		store.dispatch(changePage(PAGE_TYPES.PRODUCT)),
// 		store.dispatch(resetBookingStore({ id: params.id })),
// 		store.dispatch(fetchProduct({ id: params.id, lang: params.lang, req })),
// 		store.dispatch(
// 			fetchSimilarProducts({ id: params.id, lang: params.lang, req }),
// 		),
// 		store.dispatch(fetchSlots({ id: params.id, forDays: 10 })),
// 		// TODO: Implement pagination in mobile and get rid of limit.
// 		// TODO: Implement async fetch of reviews in mobile and get rid of this call itself.
// 		store.dispatch(fetchReviewsByTgid({ tgId: params.id, limit: 10 })),
// 		store.dispatch(
// 			fetchReviewsByTgid({
// 				tgId: params.id,
// 				filterType: REVIEW_FILTER_TYPE.TOP,
// 			}),
// 		),
// 		store.dispatch(fetchCities()),
// 	]);
//
// const preRender = pageInfo => fetchData(pageInfo);

// const serverFunctions = {
// 	getTitle,
// 	getMetaDescription,
// 	getMetaTags,
// 	getMetaScript,
// 	isNoIndex,
// 	getAmpUrl,
// 	getCanonicalUrl,
// 	prePush: checkForRedirect,
// 	preRender,
// };

const connectProductPage = connect(
	mapStateToProps,
	mapDispatchToProps,
);
const serverFunctions = {};
export default ProductPageElements;
export { serverFunctions, connectProductPage };
