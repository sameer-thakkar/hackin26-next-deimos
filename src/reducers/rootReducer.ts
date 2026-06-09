import { HYDRATE } from 'next-redux-wrapper';
import type { AnyAction } from 'redux';
import { combineReducers } from 'redux';

import { airportTransfersBookingDataStore } from 'Reducers/airportTransfersBookingDataStore';
import { app as appStore } from 'Reducers/app';
import { banners } from 'Reducers/banner';
import { biLinkStore } from 'Reducers/biLink';
import { blogPostsStore } from 'Reducers/blogs';
import { bookings, checkoutExtraInformation, seatSVGs } from 'Reducers/booking';
import { breakup as breakupStore } from 'Reducers/breakup';
import { calendarInvsStore } from 'Reducers/calendar';
import { cartReducer } from 'Reducers/cart';
import { categoriesStore } from 'Reducers/categories';
import { checkoutMetadataStore } from 'Reducers/checkoutMetadata';
import { collectionsList } from 'Reducers/collectionList';
import { collectionsStore } from 'Reducers/collections';
import { currencies } from 'Reducers/currency';
import { deviceStore } from 'Reducers/device';
import { domainConfig } from 'Reducers/domainConfig';
import { faqStore } from 'Reducers/faq';
import { fetchingStatus } from 'Reducers/fetch';
import { gtm } from 'Reducers/gtm';
import { itineraryStore } from 'Reducers/itinerary';
import { languageReducer } from 'Reducers/language';
import { orderList } from 'Reducers/order';
import { page } from 'Reducers/page';
import { paxTypesReducer as paxStore } from 'Reducers/paxStore';
import { paymentCard } from 'Reducers/paymentCard';
import { paymentGatewayStore } from 'Reducers/paymentGateway';
import { paymentSessionStore } from 'Reducers/paymentSession';
import { personaStore } from 'Reducers/persona';
import { poiStore } from 'Reducers/poi';
import { pricingStore } from 'Reducers/pricing';
import { productStore, similarProductStore } from 'Reducers/product';
import { productList } from 'Reducers/productList';
import { promoStore } from 'Reducers/promo';
import { reviewStore } from 'Reducers/review';
import { searchResults } from 'Reducers/search';
import { selectedSeatsValidationDetails } from 'Reducers/selectedSeatsValidation';
import { serverStatus } from 'Reducers/serverStatus';
import { slotsStore } from 'Reducers/slots';
import { thunkErrorStore } from 'Reducers/thunkErrors';
import { travelerMediaStore } from 'Reducers/travelerMedia';
import { ugcUploads } from 'Reducers/ugcUploads';
import { userStore } from 'Reducers/user';
import { userGeoLocation } from 'Reducers/userGeoLocation';

import { experimentsReducer } from './experiments';

export const reducers = {
	page,
	currencies,
	domainConfig,
	user: userStore,
	languageStore: languageReducer,
	deviceStore,
	serverStatus,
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
	paymentGatewayStore,
	paymentSessionStore,
	pricingStore,
	personaStore,
	faqStore,
	reviewStore,
	travelerMediaStore,
	slotsStore,
	checkoutExtraInformation,
	thunkErrorStore,
	ugcUploads,
	userGeoLocation,
	gtm,
	selectedSeatsValidationDetails,
	collectionsStore,
	categoriesStore,
	calendarInvsStore,
	blogPostsStore,
	checkoutMetadataStore,
	biLinkStore,
	appStore,
	collectionsList,
	airportTransfersBookingDataStore,
	poiStore,
	itineraryStore,
	promoStore,
	cartStore: cartReducer,
	breakupStore,
	experiments: experimentsReducer,
	paxStore,
};

const combinedReducer = combineReducers(reducers);

export type RootState = ReturnType<typeof combinedReducer>;

// Slices that accumulate meaningful client-side state after mount and must NOT
// be overwritten when a HYDRATE action fires (e.g. during client-side
// navigation to a page with getServerSideProps).
//
// Rules for including a slice here:
//   1. The slice is mutated client-side after the initial server render
//      (user session, geo-location, analytics context, in-flight fetches).
//   2. Re-hydrating from the server payload would visibly reset or corrupt UX
//      (e.g. losing cart state, signed-in user, or mid-flight loading flags).
//
// Slices NOT listed here (e.g. productStore, currencies) follow server-wins
// semantics: each GSSP navigation replaces them with freshly fetched data.
//
// ⚠️  Review this list before migrating any page to getServerSideProps in
// phases 5–6. If a new slice accumulates client state, add it here.
const clientStateKeys = [
	'user', // signed-in session; mutated by login/logout and HSID resolution
	'userGeoLocation', // resolved client-side via IP; server value is stale
	'gtm', // analytics dimensions set after mount; overwriting causes datalayer gaps
	'searchResults', // populated by client-side search interactions
	'fetchingStatus', // tracks in-flight requests; server version is always empty
] as const;

type TCombinedState = ReturnType<typeof combinedReducer>;

const rootReducer = (
	state: TCombinedState | undefined,
	action: AnyAction,
): TCombinedState => {
	if (action.type === HYDRATE) {
		const nextState = {
			...state,
			...action.payload,
		};

		for (const key of clientStateKeys) {
			if (state?.[key] !== undefined) {
				nextState[key] = state[key];
			}
		}

		// Experiments are resolved client-side from `statsig_` cookies after
		// mount, and that resolution runs only once (App stays mounted across
		// client-side navigations). The server can never resolve client cookies,
		// so its payload always carries `isClientSideExperimentResolutionPending:
		// true`. A blanket merge would reset the already-resolved client flag back
		// to "pending" on every GSSP navigation (e.g. a language switch), leaving
		// experiment-gated UI — stuck in a loading state forever. Once the client
		// has resolved experiments, keep its slice. Before resolution (first hydration)
		// the server payload still wins, preserving SSR experiment-gated rendering.
		const clientExperiments = state?.experiments;
		if (
			clientExperiments &&
			!(
				clientExperiments as {
					isClientSideExperimentResolutionPending?: boolean;
				}
			).isClientSideExperimentResolutionPending
		) {
			nextState.experiments = clientExperiments;
		}

		return nextState;
	}

	return combinedReducer(state, action);
};

export default rootReducer;
