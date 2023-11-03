import React from 'react';
import { connect } from 'react-redux';

import { sendVariableToDataLayer } from 'Utils/analytics';
import { getCategoriesAndSubCategoriesInfo } from 'Utils/collectionsUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { formatPrice } from 'Utils/gen';
import { getPrimaryCategoryId, getProductPageTitle } from 'Utils/productUtils';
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
	getUser,
} from 'Utils/stateUtils';

import { fetchCalendarInventories } from 'Thunks/calendar';
import { fetchProduct } from 'Thunks/product';
import { fetchSimilarProducts } from 'Thunks/similarProducts';
import { fetchTravelerMediaByTgid } from 'Thunks/travelerMedia';
import {
	resetBookingStore,
	setBookingStage,
	setBookingVariantId,
} from 'Actions/booking';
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
	query?: any;
	similarProductIds?: any;
	resetBookingStore: (...args: any[]) => any;
	changePage: (...args: any[]) => any;
	fetchProduct: (...args: any[]) => any;
	fetchTravelerMediaByTgid: (...args: any[]) => any;
	fetchCalendarInventories: (...args: any[]) => any;
	fetchSimilarProducts: (...args: any[]) => any;
	setBookingStage: (...args: any[]) => any;
	changeCity: (...args: any[]) => any;
	setBookingVariantId: (...args: any[]) => any;
	host: string;
	variantId?: number;
	countryCode?: string;
	inventoryData?: any;
	hsid?: string;
	isSeatmap?: boolean;
};

class ProductPageElements extends React.Component<ProductPageElementsProps> {
	onComponentMount = (secondaryCity?: string) => {
		const {
			id,
			lang,
			changePage,
			fetchProduct,
			fetchTravelerMediaByTgid,
			fetchCalendarInventories,
			fetchSimilarProducts,
			resetBookingStore,
		} = this.props;
		changePage(PAGE_TYPE.EXPERIENCE);
		fetchProduct({ id, lang, secondaryCity });
		fetchTravelerMediaByTgid({ tgId: id ?? '' });
		fetchCalendarInventories({ id, shouldFetchLivePrice: true });
		fetchSimilarProducts({ id, lang });
		resetBookingStore({ id });
	};

	componentDidMount() {
		const { id, lang, product, currentCityCode, resetBookingStore } =
			this.props;
		const { currency, listingPrice } = product || {};

		if (listingPrice) {
			const { finalPrice } = listingPrice;
			const experiencePrice = formatPrice(finalPrice, currency);
			sendVariableToDataLayer({
				name: ANALYTICS_PROPERTIES.EXPERIENCE_PRICE,
				value: experiencePrice,
			});
		}

		const productPrimaryCityCode = product.city.code;
		const secondaryCity =
			currentCityCode !== productPrimaryCityCode ? currentCityCode : '';

		resetBookingStore({ id, lang });
		this.onComponentMount(secondaryCity);
		this.updateDocumentTitle();
	}

	componentDidUpdate(prevProps: ProductPageElementsProps) {
		const { id, product, currentCityCode } = this.props;
		if (id !== prevProps.id) {
			const productPrimaryCityCode = product.city.code;
			const secondaryCity =
				currentCityCode !== productPrimaryCityCode
					? currentCityCode
					: '';

			this.onComponentMount(secondaryCity);
		}
		this.updateDocumentTitle();
	}

	setExperienceRedesignVariant = () => {
		const { hsid } = this.props;

		if (hsid?.length && hsid !== HSID_DEFAULT_VALUE) {
			const isRedesignedExperiment =
				getABTestingVariantBySandboxId(
					EXPERIMENT_NAMES.EXPERIENCE_PAGE_REDESIGN,
					hsid,
					true,
				) === VARIANTS.SHOW_NEW_EXPERIENCE_PAGE_DESIGN;

			this.setState(state => ({
				...state,
				isRedesignedExperiment,
			}));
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

const mapDispatchToProps = {
	resetBookingStore,
	changePage: changePage,
	fetchProduct: fetchProduct,
	fetchTravelerMediaByTgid: fetchTravelerMediaByTgid,
	fetchSimilarProducts: fetchSimilarProducts,
	fetchCalendarInventories: fetchCalendarInventories,
	setBookingStage: setBookingStage,
	setBookingVariantId: setBookingVariantId,
};

const connectProductPage = connect(mapStateToProps, mapDispatchToProps);

const serverFunctions = {};

export default ProductPageElements;

export { connectProductPage, serverFunctions };
