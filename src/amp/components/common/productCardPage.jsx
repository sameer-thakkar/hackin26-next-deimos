import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { List } from 'immutable';
import { notFound, redirect } from 'Server/errors';
import { resetBookingStore } from 'Actions/booking';
import { changeCity } from 'Actions/city';
import { fetchCities } from 'Thunks/city';
import { fetchProduct, fetchProductCards } from 'Thunks/product';
import { changePage } from 'Actions/page';
import { PAGE_TYPES } from 'Constants/constants';
import ProductUtils from 'Utils/productUtils';
import UrlUtils from 'Utils/urlUtils';
import StateUtils from 'Utils/stateUtils';
import fetch from 'Utils/fetchWrapper';
import { getStyling } from '../../style/js/mobile/product-card-page';
import { fetchCurrencies } from 'Thunks/currency';

class ProductCardPageElements extends React.PureComponent {
	static propTypes = {
		citiesMap: PropTypes.object.isRequired,
		currentCity: PropTypes.object,
		currentCityCode: PropTypes.string,
		product: PropTypes.object,
		id: PropTypes.string.isRequired,
		location: PropTypes.object,
		fetchUserDetails: PropTypes.func.isRequired,
		preMountDispatch: PropTypes.func.isRequired,
		onCityMismatch: PropTypes.func.isRequired,
		onStageChange: PropTypes.func.isRequired,
	};

	componentDidMount() {
		const { preMountDispatch, id } = this.props;
		preMountDispatch(id);
	}

	updateDocumentTitle = () => {
		const { product } = this.props;
		document.title =
			ProductUtils.getProductPageTitle(product) || document.title;
	};
}

const mapStateToProps = (state, ownProps) => {
	const id = ownProps.params.id;
	const location = ownProps.location;
	const currentCityCode = state.get('city').get('currentCityCode');
	return {
		id,
		location,
		currentCity: state.getIn(['city', 'citiesMap', currentCityCode]),
		currentCityCode,
		citiesMap: StateUtils.getCitiesMap(state),
		product: state.getIn(['productStore', 'byId', String(id)]),
	};
};

const mapDispatchToProps = dispatch => ({
	preMountDispatch(id) {
		dispatch(resetBookingStore({ id }));
	},
});

// To be called from server end
const getTitle = ({ store, params }) =>
	ProductUtils.getProductPageTitle(
		StateUtils.getProduct(store.getState(), params.id),
	);

const getCanonicalUrl = ({ store, params }) =>
	ProductUtils.getCanonicalURL({
		product: StateUtils.getProduct(store.getState(), params.id),
		paramLang: params.lang,
	});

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

const checkForRedirect = ({ store, location, params, cookies }) => {
	const { id, lang } = params;
	const url = `${location.pathname}${location.search}`;
	return fetch(
		`${UrlUtils.getApiCDNBaseUrl({
			state: store.getState(),
		})}/api/v2/tour-group/basic-info/get/id/${id}`,
	)
		.then(response => response.json())
		.then(json => {
			const { city, url: sanitizedUrl } = json;
			store.dispatch(changeCity({ cityCode: city.code, cookies }));
			const sanitizedProductCardPageUrl = sanitizedUrl.replace(
				'/tour/',
				'/product/card/',
			);
			const langParam = lang ? `/${lang.toLowerCase()}` : '';
			const computedUrl = `${langParam}${sanitizedProductCardPageUrl}${location.search}`;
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

const fetchData = ({ store, params, req }) =>
	Promise.all([
		store.dispatch(changePage(PAGE_TYPES.PRODUCT_CARD)),
		store.dispatch(fetchProduct({ id: params.id, req })),
		store.dispatch(
			fetchProductCards({ productIds: List.of(params.id), req }),
		),
		store.dispatch(fetchCities()),
		store.dispatch(fetchCurrencies()),
	]);

const preRender = pageInfo => fetchData(pageInfo);

const serverFunctions = {
	getTitle,
	getStyling,
	getMetaDescription,
	getMetaTags,
	isNoIndex,
	getCanonicalUrl,
	prePush: checkForRedirect,
	preRender,
};
const connectProductCardPage = connect(
	mapStateToProps,
	mapDispatchToProps,
);

export default ProductCardPageElements;
export { serverFunctions, connectProductCardPage };
