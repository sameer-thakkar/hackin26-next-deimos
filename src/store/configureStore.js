import thunkMiddleware from 'redux-thunk';
import { combineReducers } from 'redux-immutable';
import { applyMiddleware, compose, createStore } from 'redux';
import { isServer } from 'Utils/envUtils';
import { deviceStore } from 'Reducers/device';
import { city, cityReducer } from 'Reducers/city';
import { page } from 'Reducers/page';
import { currencies } from 'Reducers/currency';
import { domainConfig } from 'Reducers/domainConfig';
import { userStore } from 'Reducers/user';
import { languageReducer } from 'Reducers/language';
import { serverStatus } from 'Reducers/serverStatus';
import { fetchStore } from 'Reducers/fetch';
import { gtm } from 'Reducers/gtm';
import { userGeoLocation } from 'Reducers/userGeoLocation';
import { wishlistStore } from 'Reducers/wishlist';
import { collectionsStore } from 'Reducers/collections';
import { categoriesStore } from 'Reducers/categories';
import { slotsStore } from 'Reducers/slots';

export const createRootReducer = injectedReducers =>
	combineReducers({ ...injectedReducers });

export const configureStore = preloadedState => {
	const reducers = {
		deviceStore,
		city,
		page,
		currencies,
		domainConfig,
		user: userStore,
		cityStore: cityReducer,
		languageStore: languageReducer,
		serverStatus,
		fetchStore,
		gtm,
		userGeoLocation,
		wishlistStore,
		collectionsStore,
		categoriesStore,
		slotsStore,
	}; // Initial Reducers
	if (isServer()) {
		const store = createStore(
			createRootReducer(reducers),
			preloadedState,
			applyMiddleware(thunkMiddleware),
		);
		store.injectedReducers = { ...reducers }; // Reducer Registry
		return store;
	}
	/*
	 Instead of window.devToolsExtension (which was planned to be deprecated in
	 favour of window.__REDUX_DEVTOOLS_EXTENSION__),
	 now we’ll be using window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__
	 */
	/* eslint-disable no-underscore-dangle */
	// process.env.NODE_ENV !== 'production'
	const composeEnhancers =
		typeof window === 'object' &&
		window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__
			? window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__
			: compose;

	const store = createStore(
		createRootReducer(reducers),
		preloadedState,
		composeEnhancers(applyMiddleware(thunkMiddleware)),
	);
	store.injectedReducers = { ...reducers }; // Reducer registry
	return store;
};
