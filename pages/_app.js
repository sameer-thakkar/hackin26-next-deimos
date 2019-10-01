import React from 'react'
import App from 'next/app'
import { Provider } from 'react-redux'
import withRedux from 'next-redux-wrapper'
import configureStore from '../src/store/configureStore'
import { fromJS } from 'immutable'
import { fetchCities }  from 'Thunks/city';
import { fetchCurrencies } from 'Thunks/currency';
import { fetchLanguages } from 'Thunks/language';
import { fetchCategoriesByCityCodeWithDepth } from 'Thunks/category'
import UrlUtils from 'Utils/urlUtils';
import StateUtils from 'Utils/stateUtils';
import "../static/css/desktopStyles.css";


class AppElements extends App {
    static async getInitialProps ({ Component, ctx }) {
        const {query, store} = ctx;
        const pageProps = Component.getInitialProps
            ? await Component.getInitialProps(ctx)
            : {};
        const cityCode =
            UrlUtils.getApiString(query.city || '') ||
            StateUtils.getCurrentCityCode(store.getState()) ||
            '';
        await cityCode
            ? store.dispatch(
                fetchCategoriesByCityCodeWithDepth({
                    cityCode,
                    depth: 3,
                    lang: query.lang,
                }),
            )
            : null;

        await  store.dispatch(fetchCities());
        await  store.dispatch(fetchCurrencies());
        await  store.dispatch(fetchLanguages());
        return {pageProps}
    }

    render () {
        const { Component, pageProps, store } = this.props;
        return (
            <Provider store={store}>
                <Component {...pageProps} />
            </Provider>

        )
    }
}

export default withRedux(configureStore, {
    serializeState: state => state.toJS(),
    deserializeState: state => fromJS(state)
})(AppElements)

// export default withReduxStore(AppElements)
