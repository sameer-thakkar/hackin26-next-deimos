import React from 'react';
import hoistNonReactStatics from 'hoist-non-react-statics';
import { ReactReduxContext } from 'react-redux';
import { createRootReducer } from 'Store/configureStore';

export const injectReducers = (store, reducers) => {
	store.injectedReducers = {
		...reducers,
		...store?.injectedReducers,
	};
	store.replaceReducer(createRootReducer(store.injectedReducers));
};

// HOC: Dynamically injects a reducer
export const withReducers = (WrappedComponent, reducers = {}) => {
	class ReducerInjector extends React.Component {
		static contextType = ReactReduxContext;

		constructor(props, context) {
			super(props, context);
			injectReducers(context.store, reducers);
		}

		render() {
			return <WrappedComponent {...this.props} />;
		}
	}

	return hoistNonReactStatics(ReducerInjector, WrappedComponent);
};

export const useReducers = (WrappedComponent, reducers = {}) => {
	const context = React.useContext(ReactReduxContext);
	React.useEffect(() => injectReducers(context.store, reducers), []);
	return <WrappedComponent {...this.props} />;
};
