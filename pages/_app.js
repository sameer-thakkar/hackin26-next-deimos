import React from 'react'
import App from 'next/app'
import { Provider } from 'react-redux'
import withRedux from 'next-redux-wrapper'
import configureStore from '../src/store/configureStore'
import { fromJS } from 'immutable'
import withReduxStore from '../src/hoc/withReduxStore'

class AppElements extends App {
    static async getInitialProps ({ Component, ctx }) {
        const pageProps = Component.getInitialProps
            ? await Component.getInitialProps(ctx)
            : {};

        return { pageProps }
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
