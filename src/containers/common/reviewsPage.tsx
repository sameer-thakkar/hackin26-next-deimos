import React from 'react';
import { connect } from 'react-redux';

import { notFound, redirect } from 'Server/errors';

import embedStructuredData from 'Components/common/embedStructuredData';

import fetch from 'Utils/fetchWrapper';
import { log } from 'Utils/logUtils';
import {
	getCanonicalURL,
	getReviewsFromStore,
	getReviewsMetaDescription,
	getReviewsPageTitle,
	getSiteMapMetaData,
} from 'Utils/reviewUtils';
import {
	getBooking,
	getCitiesMap,
	getHost,
	getProduct,
	getUser,
} from 'Utils/stateUtils';
import { getApiCDNBaseUrlV2 } from 'Utils/urlUtils';

import {
	fetchCalendarInventories,
	fetchLinkedCalendarInventories,
} from 'Thunks/calendar';
import { fetchCities } from 'Thunks/city';
import { fetchProduct } from 'Thunks/product';
import { fetchTravelerMediaByTgid } from 'Thunks/travelerMedia';
import { resetBookingStore } from 'Actions/booking';
import { changeCity } from 'Actions/city';
import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';
import { getLinkedTgidConfig } from 'Constants/linkedTgids';

type ReviewsPageElementsProps = {
	citiesMap?: any;
	currentCity?: any;
	currentCityCode?: string;
	product?: any;
	reviews?: any;
	id?: string;
	location?: any;
	params?: any;
	user?: any;
	preMountDispatch?: (...args: any[]) => any;
	onMountDispatch?: (...args: any[]) => any;
	onUrlChange?: (...args: any[]) => any;
	host?: string;
};

class ReviewsPageElements extends React.Component<ReviewsPageElementsProps> {
	static getMetaScript: any;

	componentDidMount() {
		const { id, preMountDispatch, onMountDispatch, params } = this.props;
		const { lang } = params;
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		preMountDispatch(id);
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onMountDispatch(id, lang);
		this.updateDocumentTitle();
	}

	componentDidUpdate(prevProps: ReviewsPageElementsProps) {
		const { id, onMountDispatch, onUrlChange, currentCityCode, params } =
			this.props;
		const { lang } = params;
		if (id !== prevProps.id) {
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			onMountDispatch(id, lang);
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			onUrlChange({ id });
		}
		this.updateDocumentTitle();
	}

	updateDocumentTitle = () => {
		const { product } = this.props;
		document.title = getReviewsPageTitle(product) || document.title;
	};
}

const mapStateToProps = (state: any, ownProps: any) => {
	const id = ownProps.params.id;
	const currentCityCode = state?.city?.currentCityCode;

	return {
		id,
		params: ownProps.params,
		location: ownProps.location,
		currentCity: state?.city?.citiesMap?.[currentCityCode],
		currentCityCode,
		citiesMap: getCitiesMap(state),
		product: state?.productStore?.byId?.[String(id)],
		reviews: getReviewsFromStore(state?.reviewStore, id),
		user: getUser(state),
		host: getHost(state),
		booking: getBooking(state, id),
	};
};

const mapDispatchToProps = (dispatch: any) => ({
	preMountDispatch(id: any) {
		dispatch(resetBookingStore({ id }));
	},
	onMountDispatch(id: string | number, lang: string) {
		dispatch(changePage(PAGE_TYPE.REVIEW));
		dispatch(
			fetchProduct({
				id,
				lang,
				message: `reviews page - client - ${window?.location?.href}`,
			}),
		);
		// Use linked calendar fetch for linked TGIDs
		const linkedConfig = id ? getLinkedTgidConfig(id) : null;
		if (linkedConfig) {
			dispatch(fetchLinkedCalendarInventories({ id }));
		} else {
			dispatch(fetchCalendarInventories({ id }));
		}
		dispatch(fetchTravelerMediaByTgid({ tgId: id }));
	},
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	onUrlChange({ id }) {
		dispatch(fetchProduct({ id }));
		// Use linked calendar fetch for linked TGIDs
		const linkedConfig = id ? getLinkedTgidConfig(id) : null;
		if (linkedConfig) {
			dispatch(fetchLinkedCalendarInventories({ id }));
		} else {
			dispatch(fetchCalendarInventories({ id }));
		}
	},
});

/**
 *
 * Functions for SEO start
 */

// To be called from client end
ReviewsPageElements.getMetaScript = ({ product, reviews }: any) => {
	const schemaMetaData = getSiteMapMetaData(product, reviews);
	return embedStructuredData({
		id: 'reviewsPageSchemaScript',
		type: 'application/ld+json',
		scriptAsString: JSON.stringify(schemaMetaData),
	});
};

// To be called from server end
const getMetaScript = ({ store, params }: any) => {
	const state = store.getState();
	const product = getProduct(state, params.id);
	const reviews = getReviewsFromStore(state?.reviewStore, params.id);
	const currentCityCode = state?.city?.currentCityCode;
	const currentCity = state?.city?.citiesMap?.[currentCityCode];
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
const getTitle = ({ store, params }: any) =>
	getReviewsPageTitle(getProduct(store.getState(), params.id));

const getCanonicalUrl = ({ store, params }: any) =>
	getCanonicalURL({
		product: getProduct(store.getState(), params.id),
		paramLang: params.lang,
	});

const getMetaDescription = ({ store, params }: any) =>
	getReviewsMetaDescription(getProduct(store.getState(), params.id));

// @ts-expect-error TS(7031): Binding element 'store' implicitly has an 'any' ty... Remove this comment to see the full error message
const checkForRedirect = ({ store, location, params, cookies }) => {
	const { id, lang } = params;
	const url = `${location.pathname}${location.search}`;
	return fetch(
		`${getApiCDNBaseUrlV2({
			state: store.getState(),
		})}/api/v2/tour-group/basic-info/get/id/${id}`,
	)
		.then(response => response.json())
		.then(json => {
			const { city, url: sanitizedUrl } = json;
			// @ts-expect-error TS(2345): Argument of type '{ cityCode: any; cookies: any; }... Remove this comment to see the full error message
			store.dispatch(changeCity({ cityCode: city.code, cookies }));
			const langPrefix = lang ? `/${lang.toLowerCase()}` : '';
			const computedUrl =
				`${langPrefix}${sanitizedUrl}${location.search}`.replace(
					'/tour/',
					'/reviews/',
				);
			if (computedUrl === url) {
				return Promise.resolve();
			}
			log(computedUrl, url);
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
const fetchData = ({ store, params }: any) =>
	Promise.all([
		store.dispatch(changePage(PAGE_TYPE.REVIEW)),
		store.dispatch(
			fetchProduct({
				id: params.id,
				lang: params.lang,
				message: `reviews page - server`,
			}),
		),
		store.dispatch(fetchCities()),
	]);

const preRender = (pageInfo: any) => fetchData(pageInfo);

const serverFunctions = {
	getTitle,
	getMetaDescription,
	getMetaScript,
	getCanonicalUrl,
	prePush: checkForRedirect,
	preRender,
};
const connectReviewsPage = connect(mapStateToProps, mapDispatchToProps);

export default ReviewsPageElements;
export { connectReviewsPage, serverFunctions };
