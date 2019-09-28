import thunkMiddleware from 'redux-thunk';
import { applyMiddleware, compose, createStore } from 'redux';
import {Map} from 'immutable';
import rootReducer from '../reducers/reducers';

const configureStore = (initialState = new Map) => {
    /*
     Instead of window.devToolsExtension (which was planned to be deprecated in
     favour of window.__REDUX_DEVTOOLS_EXTENSION__),
     now we’ll be using window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__
     */
    /* eslint-disable no-underscore-dangle */
    const composeEnhancers =
        process.env.NODE_ENV !== 'production' &&
        typeof window === 'object' &&
        window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__
            ? window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__
            : compose;
    return createStore(
        rootReducer,
        initialState,
        composeEnhancers(applyMiddleware(thunkMiddleware)),
    );
};

export default configureStore;
