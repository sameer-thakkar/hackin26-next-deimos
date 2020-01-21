import { connect } from 'react-redux';
import { List } from 'immutable';
import { notFound, redirect } from 'Server/errors';
import { resetBookingStore, setBookingStage } from 'Actions/booking';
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
import { PAGE_TYPES } from 'Constants/constants';
import ProductUtils from 'Utils/productUtils';
import UrlUtils from 'Utils/urlUtils';
import StateUtils from 'Utils/stateUtils';
import fetch from 'Utils/fetchWrapper';
import { getStyling } from '../../style/js/mobile/product-page';
import { fetchCurrencies } from 'Thunks/currency';
import ReviewUtils from 'Utils/reviewUtils';

const mapStateToProps = (state, ownProps) => {
	const id = ownProps.params.id;
	const location = ownProps.location;
	const currentCityCode = state.get('city').get('currentCityCode');
	const similarProductIds =
		state.getIn(['similarProductStore', String(id), 'productIdList']) ||
		new List();
	return {
		id,
		location,
		currentCity: state.getIn(['city', 'citiesMap', currentCityCode]),
		currentCityCode,
		citiesMap: StateUtils.getCitiesMap(state),
		product: state.getIn(['productStore', 'byId', String(id)]),
		pricing: state.getIn(['pricingStore', 'byProductId', String(id)]),
		topReviews: ReviewUtils.getReviewsFromStore(
			state.getIn(['reviewStore']),
			id,
			REVIEW_FILTER_TYPE.TOP,
		),
		user: StateUtils.getUser(state),
		similarProductIds,
	};
};

const mapDispatchToProps = (dispatch, ownProps) => ({
	onMountDispatch(id) {
		dispatch(changePage(PAGE_TYPES.PRODUCT));
		dispatch(fetchProduct({ id }));
		dispatch(
			fetchReviewsByTgid({
				tgId: id,
				filterType: REVIEW_FILTER_TYPE.TOP,
			}),
		);
		dispatch(fetchPricing({ productId: id, lang: ownProps.params.lang }));
		dispatch(fetchSimilarProducts({ id, lang: ownProps.params.lang }));
	},
	onStageChange({ id, stage }) {
		dispatch(setBookingStage({ id, stage }));
	},
	onUrlChange({ id }) {
		dispatch(resetBookingStore({ id }));
		dispatch(fetchProduct({ id }));
		dispatch(fetchPricing({ productId: id, lang: ownProps.params.lang }));
		dispatch(fetchSimilarProducts({ id, lang: ownProps.params.lang }));
	},
});

// To be called from server end
const getMetaScript = ({ store, params }) => {
	const state = store.getState();
	const product = StateUtils.getProduct(state, params.id);
	const slots = StateUtils.getSlots(state, params.id);
	const currentCityCode = state.getIn(['city', 'currentCityCode']);
	const currentCity = state.getIn(['city', 'citiesMap', currentCityCode]);
	if (!product || !currentCity) {
		return null;
	}
	const schemaMetaData = ProductUtils.getSiteMapMetaData({
		product,
		lang: params.lang,
		slots,
	});
	return embedScript({
		id: 'productPageSchemaScript',
		type: 'application/ld+json',
		scriptAsString: JSON.stringify(schemaMetaData),
		isServer: true,
	});
};

// To be called from server end
const getTitle = ({ store, params }) =>
	ProductUtils.getProductPageTitle(
		StateUtils.getProduct(store.getState(), params.id),
	);

const getCanonicalUrl = ({ store, params }) =>
	ProductUtils.getCanonicalURL({
		product: StateUtils.getProduct(store.getState(), params.id),
		paramLang: params.lang,
		isAmp: false,
	}); // eslint-disable-line max-len

const getMetaDescription = ({ store, params }) =>
	ProductUtils.getProductMetaDescription(
		StateUtils.getProduct(store.getState(), params.id),
	);

const isNoIndex = ({ store, params }) =>
	ProductUtils.isNoIndex({
		product: StateUtils.getProduct(store.getState(), params.id),
		paramLang: params.lang,
	});

const getMetaTags = ({ store, params }) =>
	ProductUtils.getProductMetaTags({
		product: StateUtils.getProduct(store.getState(), params.id),
		isAmp: true,
	});

const checkForRedirect = ({ store, location, params }) => {
	const { id, lang } = params;
	const url = `${location.pathname}${location.search}`;
	return fetch(
		`${UrlUtils.getApiCDNBaseUrl({
			state: store.getState(),
		})}/api/v2/tour-group/basic-info/get/id/${id}`,
	)
		.then(response => response.json())
		.then(json => {
			const { url: sanitizedUrl } = json;
			const langParam = lang ? `/${lang.toLowerCase()}` : '';
			const computedUrl = `${langParam}${sanitizedUrl}${location.search}`;
			if (computedUrl === url) {
				return Promise.resolve();
			}
			return Promise.reject(redirect(`/amp${computedUrl}`, true));
		})
		.catch(err => {
			if (err && err.status === 404) {
				return Promise.reject(notFound(`Product-${id} is not found`));
			}
			return Promise.reject(err);
		});
};

// Random Funda: Always be careful of Number id vs string id.
const fetchData = ({ store, params }) =>
	Promise.all([
		store.dispatch(changePage(PAGE_TYPES.PRODUCT)),
		store.dispatch(resetBookingStore({ id: params.id })),
		store.dispatch(fetchProduct({ id: params.id, lang: params.lang })),
		store.dispatch(
			fetchSimilarProducts({ id: params.id, lang: params.lang }),
		),
		store.dispatch(fetchSlots({ id: params.id, forDays: 10 })),
		store.dispatch(
			fetchReviewsByTgid({
				tgId: params.id,
				filterType: REVIEW_FILTER_TYPE.TOP,
			}),
		),
		store.dispatch(fetchCities()),
		store.dispatch(fetchCurrencies()),
	]);

const serverFunctions = {
	getTitle,
	getStyling,
	getMetaDescription,
	getMetaTags,
	getMetaScript,
	isNoIndex,
	getCanonicalUrl,
	prePush: checkForRedirect,
	preRender: fetchData,
}; // eslint-disable-line max-len
const connectProductPage = connect(
	mapStateToProps,
	mapDispatchToProps,
);

export { serverFunctions, connectProductPage };
