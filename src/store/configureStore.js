/* Node Dependencies */
import { applyMiddleware, compose, createStore } from 'redux';
import thunkMiddleware from 'redux-thunk';

/* Utilities */
import { isServer } from 'Utils/envUtils';

/* Redux Store/Thunks */
import rootReducer from 'Reducers/rootReducer';

export const configureStore = preloadedState => {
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
		window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__
			? window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__
			: compose;

	return createStore(
		rootReducer,
		preloadedState,
		composeEnhancers(applyMiddleware(thunkMiddleware)),
	);
};
