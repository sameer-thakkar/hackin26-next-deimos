import { createWrapper } from 'next-redux-wrapper';
import { applyMiddleware, compose, createStore } from 'redux';
import thunkMiddleware from 'redux-thunk';

import { isServer } from 'Utils/envUtils';
import { traceSync } from 'Utils/serverTrace';

import rootReducer from 'Reducers/rootReducer';

import {
	deserializeReduxState,
	serializeReduxState,
	setDefaultReduxStateForHydration,
} from './hydrationState';

export let store: any = {};

let hasInitializedHydrationDefaults = false;

const initializeHydrationDefaults = () => {
	if (hasInitializedHydrationDefaults) return;

	setDefaultReduxStateForHydration(
		rootReducer(undefined, { type: '@@next-deimos/INIT_DEFAULT_STATE' }),
	);
	hasInitializedHydrationDefaults = true;
};

const createConfiguredStore = (preloadedState?: any) => {
	if (isServer()) {
		return createStore(
			rootReducer,
			preloadedState,
			applyMiddleware(thunkMiddleware),
		);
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
		(window as any).__REDUX_DEVTOOLS_EXTENSION_COMPOSE__
			? (window as any).__REDUX_DEVTOOLS_EXTENSION_COMPOSE__
			: compose;

	return createStore(
		rootReducer,
		preloadedState,
		composeEnhancers(applyMiddleware(thunkMiddleware)),
	);
};

export const setStoreReference = (nextStore: any) => {
	store = nextStore;
	return store;
};

export const configureStore = (preloadedState: any) => {
	return setStoreReference(createConfiguredStore(preloadedState));
};

export const makeStore = () => {
	return setStoreReference(createConfiguredStore());
};

export const wrapper = createWrapper(makeStore, {
	debug: false,
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	serializeState: (state: any) =>
		traceSync('next_redux_wrapper.serialize_state', () => {
			initializeHydrationDefaults();
			return serializeReduxState(state);
		}) as any,
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	deserializeState: (state: any) =>
		traceSync('next_redux_wrapper.deserialize_state', () => {
			initializeHydrationDefaults();
			return deserializeReduxState(state);
		}) as any,
});
