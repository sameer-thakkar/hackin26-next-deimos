import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { fromJS, List } from 'immutable';
import { resetBookingStore, setBookingStage } from 'Actions/booking';
import { changeCity } from 'Actions/city';
import { fetchSimilarProducts } from 'Thunks/similarProducts';
import { fetchProduct } from 'Thunks/product';
import { fetchPricing } from 'Thunks/pricing';
import {
	fetchReviewsByTgid,
	FILTER_TYPE as REVIEW_FILTER_TYPE,
} from 'Thunks/review';
import { changePage } from 'Actions/page';
import { CUSTOM_DIMENSIONS_KEYS, PAGE_TYPE } from 'Constants/constants';
import { getProductPageTitle, getTourCityCode } from 'Utils/productUtils';
import { getBooking, getCitiesMap, getHost, getUser } from 'Utils/stateUtils';
import { getReviewsFromStore } from 'Utils/reviewUtils';
import { formatPrice } from 'Utils/gen';
import { openDiscountedFuturesModal } from 'Actions/discountedFutures';
import { getBookingFlowUrl } from 'Utils/bookingFlowUtils';
import { openSafetyDetailsModal } from 'Actions/safetyDetails';
import { sendVariableToDataLayer } from 'Utils/analytics';
import { banners } from 'Reducers/banner';
import { productList } from 'Reducers/productList';
import { productStore, similarProductStore } from 'Reducers/product';
import { categoryStore, subCategories } from 'Reducers/category';
import { wishlistStore } from 'Reducers/wishlist';
import { safetyDetails } from 'Reducers/safetyDetails';
import { bookings } from 'Reducers/booking';
import { pricingStore } from 'Reducers/pricing';
import { discountedFutures } from 'Reducers/discountedFutures';

class ProductPageElements extends React.Component {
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
		location: PropTypes.object.isRequired,
		user: PropTypes.object,
		similarProductIds: PropTypes.object,
		preMountDispatch: PropTypes.func.isRequired,
		onMountDispatch: PropTypes.func.isRequired,
		onCityMismatch: PropTypes.func.isRequired,
		onUrlChange: PropTypes.func.isRequired,
		onStageChange: PropTypes.func.isRequired,
		host: PropTypes.string.isRequired,
		onOpenSafetyDetailsModal: PropTypes.func,
	};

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
		if (listingPrice) {
			const { finalPrice } = listingPrice;
			const experiencePrice = formatPrice(finalPrice, currency);
			sendVariableToDataLayer({
				name: CUSTOM_DIMENSIONS_KEYS.EXPERIENCE_PRICE,
				value: experiencePrice,
			});
		}
		preMountDispatch(id, lang);
		this.alignStateToProduct(product, currentCity);
		onMountDispatch(id, lang);
		this.updateDocumentTitle();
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
		this.updateDocumentTitle();
	}

	shouldDisableTranslate = () => {
		const { language } = this.props.product;
		return language === this.props.lang.toUpperCase();
	};

	updateDocumentTitle = () => {
		const { product } = this.props;
		document.title = getProductPageTitle(product) || document.title;
	};

	alignStateToProduct = (product, city) => {
		const { onCityMismatch } = this.props;
		if (product) {
			if (city) {
				const productCityCode = getTourCityCode(product);
				const currentCityCode = city.get('cityCode');
				if (currentCityCode !== productCityCode) {
					onCityMismatch({ cityCode: productCityCode });
				}
			} else {
				const productCityCode = getTourCityCode(product);
				onCityMismatch({ cityCode: productCityCode });
			}
		}
	};
}

const mapStateToProps = (state, ownProps) => {
	const { id, lang, query } = ownProps;
	const currentCityCode = state.getIn(['city', 'currentCityCode']);
	const similarProductIds =
		state.getIn(['similarProductStore', String(id), 'productIdList']) ||
		new List();
	return {
		id,
		query,
		lang,
		currentCity: state.getIn(['city', 'citiesMap', currentCityCode]),
		currentCityCode,
		citiesMap: getCitiesMap(state),
		product: state.getIn(['productStore', 'byId', String(id)]),
		pricing: state.getIn(['pricingStore', 'byProductId', String(id)]),
		reviews: getReviewsFromStore(state.getIn(['reviewStore']), id, ''),
		topReviews: getReviewsFromStore(
			state.getIn(['reviewStore']),
			id,
			REVIEW_FILTER_TYPE.TOP,
		),
		user: getUser(state),
		host: getHost(state),
		similarProductIds,
		cookies: fromJS(ownProps.cookies),
		booking: getBooking(state, String(id)),
	};
};

const mapDispatchToProps = (dispatch, ownProps) => ({
	preMountDispatch(id) {
		dispatch(resetBookingStore({ id }));
	},
	onMountDispatch(id, lang) {
		dispatch(changePage(PAGE_TYPE.EXPERIENCE));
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
		dispatch(fetchSimilarProducts({ id, lang: ownProps.lang }));
	},
	onStageChange({ id, stage }) {
		dispatch(setBookingStage({ id, stage }));
	},
	onCityMismatch({ cityCode }) {
		dispatch(changeCity({ cityCode }));
	},
	onUrlChange({ id }) {
		dispatch(resetBookingStore({ id }));
		dispatch(fetchProduct({ id }));
		dispatch(fetchPricing({ productId: id, lang: ownProps.lang }));
		dispatch(fetchSimilarProducts({ id, lang: ownProps.lang }));
	},
	onOpenDiscountedFuturesModal({ showCTA }) {
		dispatch(openDiscountedFuturesModal({ showCTA }));
	},
	onOpenSafetyDetailsModal() {
		dispatch(openSafetyDetailsModal());
	},
});

const handleDiscountedFuturesCTA = ({ product, lang }) => {
	const { id } = product;
	let filteredLang = lang;
	if (lang === 'en') {
		filteredLang = '';
	}
	if (typeof window !== 'undefined') {
		const { protocol, hostname } = window.location;
		window.location = `${protocol}//${hostname}${getBookingFlowUrl({
			id,
			lang: filteredLang,
		})}?isDiscountedFutures=1`;
	}
};

const connectProductPage = connect(mapStateToProps, mapDispatchToProps);

const serverFunctions = {};

export default ProductPageElements;

export { serverFunctions, connectProductPage, handleDiscountedFuturesCTA };
