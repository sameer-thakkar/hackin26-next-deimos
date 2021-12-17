/* Node Dependencies */
import { combineReducers } from 'redux';

/* Redux Store/Thunks */
import { applePayStore } from 'Reducers/applePay';
import { banners } from 'Reducers/banner';
import { bookings, checkoutExtraInformation, seatSVGs } from 'Reducers/booking';
import { city, cityReducer } from 'Reducers/city';
import { currencies } from 'Reducers/currency';
import { faqStore } from 'Reducers/faq';
import { fetchingStatus, fetchStore } from 'Reducers/fetch';
import {
	orderDetails,
	orderList,
	orderStatusConfirmation,
} from 'Reducers/order';
import { page } from 'Reducers/page';
import { paymentCard } from 'Reducers/paymentCard';
import { pricingStore } from 'Reducers/pricing';
import { productStore, similarProductStore } from 'Reducers/product';
import { productList } from 'Reducers/productList';
import { referralStore } from 'Reducers/referral';
import { reviewStore } from 'Reducers/review';
import { searchResults } from 'Reducers/search';
import { serverStatus } from 'Reducers/serverStatus';
import { slotsStore } from 'Reducers/slots';
import { thunkErrorStore } from 'Reducers/thunkErrors';
import { ugcUploads } from 'Reducers/ugcUploads';
import { userStore } from 'Reducers/user';
import { deviceStore } from 'Reducers/device';
import { languageReducer } from 'Reducers/language';
import { wishlistStore } from 'Reducers/wishlist';
import { ticketStore } from 'Reducers/ticket';
import { userGeoLocation } from 'Reducers/userGeoLocation';
import { paymentGatewayStore } from 'Reducers/paymentGateway';
import { gtm } from 'Reducers/gtm';
import { domainConfig } from 'Reducers/domainConfig';
import { selectedSeatsValidationDetails } from 'Reducers/selectedSeatsValidation';
import { discountedFutures } from 'Reducers/discountedFutures';
import { creditsDiscountedSlabs } from 'Reducers/creditsDiscountedSlabs';
import { safetyDetails } from 'Reducers/safetyDetails';
import { collectionsStore } from 'Reducers/collections';
import { categoriesStore } from 'Reducers/categories';
import { prismicStore } from 'Reducers/prismic';
import { growthExperimentsStore } from 'Reducers/growthExperiments';

const rootReducer = combineReducers({
	city,
	page,
	currencies,
	domainConfig,
	user: userStore,
	cityStore: cityReducer,
	languageStore: languageReducer,
	deviceStore,
	serverStatus,
	fetchStore,
	productStore,
	productList,
	banners,
	bookings,
	paymentCard,
	seatSVGs,
	fetchingStatus,
	searchResults,
	similarProductStore,
	orderList,
	orderDetails,
	orderStatusConfirmation,
	paymentGatewayDetails: paymentGatewayStore,
	ticketStore,
	wishlistStore,
	pricingStore,
	referralStore,
	faqStore,
	reviewStore,
	slotsStore,
	applePayStore,
	checkoutExtraInformation,
	thunkErrorStore,
	ugcUploads,
	userGeoLocation,
	gtm,
	selectedSeatsValidationDetails,
	discountedFutures,
	creditsDiscountedSlabs,
	safetyDetails,
	collectionsStore,
	categoriesStore,
	prismicStore,
	growthExperimentsStore,
});

export default rootReducer;
