import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { resetBookingStore } from 'Actions/booking';
import { changeCity } from 'Actions/city';
import { fetchPricing } from 'Thunks/pricing';
import { notFound, redirect } from 'Server/errors';
import { fetchCities } from 'Thunks/city';
import { fetchProduct } from 'Thunks/product';
import { fetchReviewsByTgid } from 'Thunks/review';
import { changePage } from 'Actions/page';
import embedScript from 'Components/common/embedScript';
import { PAGE_TYPE, PRODUCT_BOOKING_STAGE } from 'Constants/constants';
import { getApiCDNBaseUrl, getLocationObjectFromRouter } from 'Utils/urlUtils';
import StateUtils from 'Utils/stateUtils';
import fetch from 'Utils/fetchWrapper';
import LogUtils from 'Utils/logUtils';
import ReviewUtils from 'Utils/reviewUtils';
import { openDiscountedFuturesModal } from 'Actions/discountedFutures';

class ReviewsPageElements extends React.Component {
	static propTypes = {
		citiesMap: PropTypes.object.isRequired,
		currentCity: PropTypes.object,
		currentCityCode: PropTypes.string,
		product: PropTypes.object,
		reviews: PropTypes.object,
		id: PropTypes.string.isRequired,
		location: PropTypes.object.isRequired,
		params: PropTypes.object.isRequired,
		user: PropTypes.object,
		preMountDispatch: PropTypes.func.isRequired,
		onMountDispatch: PropTypes.func.isRequired,
		onUrlChange: PropTypes.func.isRequired,
		host: PropTypes.string.isRequired,
	};

	componentDidMount() {
		const { id, preMountDispatch, onMountDispatch } = this.props;
		preMountDispatch(id);
		onMountDispatch(id);
		this.updateDocumentTitle();
	}

	componentDidUpdate(prevProps) {
		const {
			id,
			onMountDispatch,
			onUrlChange,
			currentCityCode,
		} = this.props;
		if (id !== prevProps.id) {
			onMountDispatch(id, PRODUCT_BOOKING_STAGE.CONTENT, currentCityCode);
			onUrlChange({ id });
		}
		this.updateDocumentTitle();
	}

	updateDocumentTitle = () => {
		const { product } = this.props;
		document.title =
			ReviewUtils.getReviewsPageTitle(product) || document.title;
	};
}

const mapStateToProps = (state, ownProps) => {
	const id = ownProps.params.id;
	const currentCityCode = state.get('city').get('currentCityCode');
	return {
		id,
		params: ownProps.params,
		location: ownProps.location,
		currentCity: state.getIn(['city', 'citiesMap', currentCityCode]),
		currentCityCode,
		citiesMap: StateUtils.getCitiesMap(state),
		product: state.getIn(['productStore', 'byId', String(id)]),
		reviews: ReviewUtils.getReviewsFromStore(
			state.getIn(['reviewStore']),
			id,
			'',
		),
		user: StateUtils.getUser(state),
		host: StateUtils.getHost(state),
		booking: StateUtils.getBooking(state, id),
	};
};

const mapDispatchToProps = (dispatch, ownProps) => ({
	preMountDispatch(id) {
		dispatch(resetBookingStore({ id }));
	},
	onMountDispatch(id) {
		dispatch(changePage(PAGE_TYPE.REVIEW));
		dispatch(fetchProduct({ id }));
		dispatch(
			fetchPricing({ productId: id, lang: ownProps.params.lang }),
		);
		dispatch(fetchReviewsByTgid({ tgId: id, limit: 1000 })); // TODO: Implement pagination in mobile and get rid of limit.
	},
	onUrlChange({ id }) {
		dispatch(fetchProduct({ id }));
		dispatch(
			fetchPricing({ productId: id, lang: ownProps.params.lang  }),
		);
	},
	onOpenDiscountedFuturesModal() {
		dispatch(openDiscountedFuturesModal());
	},
});

/**
 *
 * Functions for SEO start
 */

// To be called from client end
ReviewsPageElements.getMetaScript = ({ product, reviews, isServer }) => {
	const schemaMetaData = ReviewUtils.getSiteMapMetaData(product, reviews);
	return embedScript({
		id: 'reviewsPageSchemaScript',
		type: 'application/ld+json',
		scriptAsString: JSON.stringify(schemaMetaData),
		isServer,
	});
};

// To be called from server end
const getMetaScript = ({ store, params }) => {
	const state = store.getState();
	const product = StateUtils.getProduct(state, params.id);
	const reviews = ReviewUtils.getReviewsFromStore(
		state.getIn(['reviewStore']),
		params.id,
		'',
	);
	const currentCityCode = state.getIn(['city', 'currentCityCode']);
	const currentCity = state.getIn(['city', 'citiesMap', currentCityCode]);
	if (!product || !currentCity || !reviews) {
		return null;
	}
	return ReviewsPageElements.getMetaScript({
		product,
		reviews,
		isServer: true,
	});
};

// To be called from server end
const getTitle = ({ store, params }) =>
	ReviewUtils.getReviewsPageTitle(
		StateUtils.getProduct(store.getState(), params.id),
	);

const getCanonicalUrl = ({ store, params }) =>
	ReviewUtils.getCanonicalURL({
		product: StateUtils.getProduct(store.getState(), params.id),
		paramLang: params.lang,
	});

const getMetaDescription = ({ store, params }) =>
	ReviewUtils.getReviewsMetaDescription(
		StateUtils.getProduct(store.getState(), params.id),
	);

const isNoIndex = ({ store, params }) =>
	ReviewUtils.isNoIndex({
		product: StateUtils.getProduct(store.getState(), params.id),
		reviews: ReviewUtils.getReviewsFromStore(
			store.getState().get('reviewStore'),
			params.id,
			'',
		),
		paramLang: params.lang,
	});

const checkForRedirect = ({ store, location, params, cookies }) => {
	const { id, lang } = params;
	const url = `${location.pathname}${location.search}`;
	return fetch(
		`${getApiCDNBaseUrl({
			state: store.getState(),
		})}/api/v2/tour-group/basic-info/get/id/${id}`,
	)
		.then(response => response.json())
		.then(json => {
			const { city, url: sanitizedUrl } = json;
			store.dispatch(changeCity({ cityCode: city.code, cookies }));
			const langPrefix = lang ? `/${lang.toLowerCase()}` : '';
			const computedUrl = `${langPrefix}${sanitizedUrl}${location.search}`.replace(
				'/tour/',
				'/reviews/',
			);
			if (computedUrl === url) {
				return Promise.resolve();
			}
			LogUtils.log(computedUrl, url);
			return Promise.reject(redirect(computedUrl, true));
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
		store.dispatch(changePage(PAGE_TYPE.REVIEW)),
		store.dispatch(fetchProduct({ id: params.id, lang: params.lang })),
		store.dispatch(fetchReviewsByTgid({ tgId: params.id, limit: 1000 })), // TODO: Implement pagination in mobile and get rid of limit.
		store.dispatch(fetchCities()),
	]);

const preRender = pageInfo => fetchData(pageInfo);

const serverFunctions = {
	getTitle,
	getMetaDescription,
	getMetaScript,
	isNoIndex,
	getCanonicalUrl,
	prePush: checkForRedirect,
	preRender,
};
const connectReviewsPage = connect(mapStateToProps, mapDispatchToProps);

export default ReviewsPageElements;
export { serverFunctions, connectReviewsPage };
