import BaseApp from 'next/app'
import React from 'react'
import withReduxStore from '../src/hoc/withReduxStore'
import { Provider } from 'react-redux'

class App extends BaseApp {
    render () {
        const { Component, pageProps, store } = this.props;
        return (
            <Provider store={store}>
                <Component {...pageProps} />
            </Provider>
        )
    }
}

export default withReduxStore(App)
