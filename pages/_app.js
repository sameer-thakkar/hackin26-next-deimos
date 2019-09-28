import React from 'react'
import App from 'next/app'
import { Provider } from 'react-redux'
import withReduxStore from '../src/hoc/withReduxStore'

class AppElements extends App {
    render () {
        const { Component, pageProps, store } = this.props;
        return (
            <Provider store={store}>
                <Component {...pageProps} />
            </Provider>

        )
    }
}

export default withReduxStore(AppElements)
