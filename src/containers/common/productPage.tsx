import React from 'react';
import { connect } from 'react-redux';

import { sendVariableToDataLayer } from 'Utils/analytics';
import { getCategoriesAndSubCategoriesInfo } from 'Utils/collectionsUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { formatPrice } from 'Utils/gen';
import {
	getPrimaryCategoryId,
	getProductPageTitle,
	getTourCityCode,
} from 'Utils/productUtils';
import { getReviewsFromStore } from 'Utils/reviewUtils';
import {
	getBooking,
	getCalendarInventories,
	getCitiesMap,
	getCollectionCardIdsByCityCode,
	getCurrentPage,
	getHost,
	getNearByCityCodes,
	getSandboxID,
	getSelectedVariantId,
	getTravelerMedia,
	getUser,
} from 'Utils/stateUtils';

import { fetchCalendarInventories } from 'Thunks/calendar';
import { fetchPricingForRange } from 'Thunks/pricing';
import { fetchProduct } from 'Thunks/product';
import { fetchSimilarProducts } from 'Thunks/similarProducts';
import { fetchTravelerMediaByTgid } from 'Thunks/travelerMedia';
import {
	resetBookingStore,
	setBookingStage,
	setBookingVariantId,
} from 'Actions/booking';
import { changeCity } from 'Actions/city';
import { changePage } from 'Actions/page';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	APP_ONLY_DISCOUNTS_DATA,
	HSID_DEFAULT_VALUE,
	PAGE_TYPE,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

type ProductPageElementsProps = {
	citiesMap?: any;
	currentCity?: any;
	currentCityCode?: string;
	product?: any;
	reviews?: any;
	topReviews?: any;
	id?: string;
	lang?: string;
	params?: any;
	location?: any;
	user?: any;
	similarProductIds?: any;
	preMountDispatch: (...args: any[]) => any;
	onMountDispatch: (...args: any[]) => any;
	onCityMismatch: (...args: any[]) => any;
	onStageChange: (...args: any[]) => any;
	host: string;
	selectVariantId: (...args: any[]) => any;
	variantId?: number;
	countryCode?: string;
	inventoryData?: any;
	hsid?: string;
};

class ProductPageElements extends React.Component<ProductPageElementsProps> {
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
				name: ANALYTICS_PROPERTIES.EXPERIENCE_PRICE,
				value: experiencePrice,
			});
		}
		preMountDispatch(id, lang);
		this.alignStateToProduct(product, currentCity);
		onMountDispatch(id, lang);
		this.updateDocumentTitle();
	}

	componentDidUpdate(prevProps: ProductPageElementsProps) {
		const { id, lang, product, currentCity, onMountDispatch } = this.props;
		if (id !== prevProps.id) {
			onMountDispatch(id, lang);
		}
		this.alignStateToProduct(product, currentCity);
		this.updateDocumentTitle();
	}

	setReviewSectionPosition = () => {
		const { product, hsid } = this.props;

		if (
			product.topReviews.length > 0 &&
			hsid?.length &&
			hsid !== HSID_DEFAULT_VALUE
		) {
			const showReviewsAfterCancellation =
				getABTestingVariantBySandboxId(
					EXPERIMENT_NAMES.REVIEW_SECTION_LOCATION,
					hsid,
				) === VARIANTS.SHOW_REVIEW_SECTION_AFTER_CANCELLATION_SECTION;
			this.setState(state => {
				return {
					...state,
					showReviewsAfterCancellation,
					isExperimentRecorded: true,
				};
			});
		}
	};

	setPopupExperimentVariant = () => {
		const {
			id,
			hsid,
			product: { listingPrice },
		} = this.props;
		if (
			id &&
			listingPrice &&
			!!APP_ONLY_DISCOUNTS_DATA[id] &&
			hsid?.length &&
			hsid !== HSID_DEFAULT_VALUE
		) {
			const showAppOnlyPopup =
				getABTestingVariantBySandboxId(
					EXPERIMENT_NAMES.APP_ONLY_PRICING,
					hsid,
				) === VARIANTS.SHOW_APP_ONLY_PRICING;

			this.setState(state => {
				return {
					...state,
					showAppOnlyPopup,
					isAppOnlyExperimentRecorded: true,
				};
			});
		}
	};

	shouldDisableTranslate = () => {
		const { language } = this.props.product;
		// @ts-expect-error TS(2532): Object is possibly 'undefined'.
		return language === this.props.lang.toUpperCase();
	};

	updateDocumentTitle = () => {
		const { product } = this.props;
		document.title = getProductPageTitle(product) || document.title;
	};

	alignStateToProduct = (product: any, city: any) => {
		const { onCityMismatch } = this.props;
		if (product) {
			if (city) {
				const productCityCode = getTourCityCode(product);
				const currentCityCode = city?.cityCode;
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

const mapStateToProps = (state: any, ownProps: any) => {
	const { id, lang, query, product } = ownProps;
	const currentCityCode = state?.city?.currentCityCode;
	const similarProductIds =
		state?.similarProductStore?.[String(id)]?.productIdList || [];
	const currentPage = getCurrentPage(state);
	const collectionIds = getCollectionCardIdsByCityCode(
		state,
		currentCityCode,
	);
	const nearByCityCodes = getNearByCityCodes(state);
	const primaryCategory = getPrimaryCategoryId(product);
	const categoriesAndSubCategoriesInfo = getCategoriesAndSubCategoriesInfo(
		state,
		{
			cityCode: currentCityCode,
			isExperiencePage: true,
			lang,
			primaryCategory,
		},
	);

	return {
		id,
		query,
		lang,
		currentCity: state?.city?.citiesMap?.[currentCityCode],
		currentCityCode,
		citiesMap: getCitiesMap(state),
		product: state?.productStore?.byId?.[String(id)],
		inventoryData: getCalendarInventories(state, id),
		reviews: getReviewsFromStore(state?.reviewStore, id),
		user: getUser(state),
		host: getHost(state),
		hsid: getSandboxID(state),
		similarProductIds,
		cookies: ownProps.cookies,
		booking: getBooking(state, String(id)),
		variantId: getSelectedVariantId(state, String(id)),
		currentPage,
		collectionIds,
		nearByCityCodes,
		categoriesAndSubCategoriesInfo,
	};
};

const mapDispatchToProps = (dispatch: any, ownProps: any) => ({
	preMountDispatch(id: any) {
		dispatch(resetBookingStore({ id }));
	},
	onMountDispatch(id: string | number, lang: string) {
		dispatch(changePage(PAGE_TYPE.EXPERIENCE));
		dispatch(fetchProduct({ id, lang }));
		dispatch(fetchTravelerMediaByTgid({ tgId: id }));
		dispatch(fetchCalendarInventories({ id, shouldFetchLivePrice: true }))
			.then(() => {
				dispatch(
					fetchPricingForRange({
						productId: id,
						lang: lang,
						useSeatmapPrices: true,
					}),
				);
			})
			.catch(() => {});
		// @ts-expect-error TS(2345): Argument of type '{ id: any; lang: any; }' is not ... Remove this comment to see the full error message
		dispatch(fetchSimilarProducts({ id, lang: ownProps.lang }));
		dispatch(resetBookingStore({ id }));
	},
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	onStageChange({ id, stage }) {
		dispatch(setBookingStage({ id, stage }));
	},
	// @ts-expect-error TS(7031): Binding element 'cityCode' implicitly has an 'any'... Remove this comment to see the full error message
	onCityMismatch({ cityCode }) {
		dispatch(changeCity({ cityCode }));
	},
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	selectVariantId({ id, variantId }) {
		// @ts-expect-error TS(2345): Argument of type '{ id: any; variantId: any; }' is... Remove this comment to see the full error message
		dispatch(setBookingVariantId({ id, variantId }, false));
	},
});

const connectProductPage = connect(mapStateToProps, mapDispatchToProps);

const serverFunctions = {};

export default ProductPageElements;

export { connectProductPage, serverFunctions };
