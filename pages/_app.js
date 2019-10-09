import React from 'react'
import App from 'next/app'
import Head from 'next/head'
import { Provider } from 'react-redux'
import withRedux from 'next-redux-wrapper'
import nextCookie from 'next-cookies'
import cookie from 'js-cookie'
import configureStore from '../src/store/configureStore'
import { GoogleTranslate } from 'Components/common/googleTranslate';
import PromotionalPopup from 'Components/desktop/promotionalPopup'
import { fromJS } from 'immutable'
import { fetchCities }  from 'Thunks/city';
import { fetchCurrencies } from 'Thunks/currency';
import { fetchLanguages } from 'Thunks/language';
import { fetchCategoriesByCityCodeWithDepth } from 'Thunks/category';
import Notifications from 'Utils/notify';
import TimerPopup from 'Components/desktop/timerPopup';
import TimerBanner from 'Components/desktop/timerBanner';
import UrlUtils from 'Utils/urlUtils';
import StateUtils from 'Utils/stateUtils';
import Footer from 'Containers/common/footer';
import Header from 'Containers/common/header';
import WebEngage from 'Components/common/webEngage';
import LiveChat from 'Components/desktop/liveChat';
import FullStory from 'Components/common/fullstory';
import Vero from 'Components/common/vero';
import HasOffers from 'Components/common/hasOffers';
import ServiceWorker from 'Components/common/serviceWorker';
import WhyHeadoutStrip from 'Components/desktop/whyHeadoutStrip';
import FacebookSDK from 'Components/common/facebookSDK';
import SiftAnalytics from 'Components/common/sift';
import GoogleAuth from 'Components/common/googleAuth';
import initCookies from 'Utils/initialiseCookies';
import EnvUtils from 'Utils/envUtils';
import { isBookingFlowPage } from 'Utils/bookingFlowUtils';
import "../static/css/desktopStyles.css";

class AppElements extends App {
    static async getInitialProps ({ Component, ctx }) {
        const {query, store, pathname, res, req} = ctx;
        const paramLang = query.lang || 'en';
        const allCookies = nextCookie(ctx);
        // if(req){
        //     initCookies(req, res, allCookies, ctx);
        // }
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
        return {
            pageProps,
            pathname,
            query,
            paramLang,
            host: 'www.localhost.com',
            allCookies
        }
    }

    componentDidMount() {
        cookie.set('is-logged-in', false);
    }

    /* Hacky solution to not show footer in variant and seatmap page */
    shouldShowFooter = () => {
        const { pathname } = this.props;
        const location  = {
            pathname
        };
        return (
            !UrlUtils.doesLocationIncludeString('svg-variant', location) &&
            !UrlUtils.doesLocationIncludeString('seatmap-variant', location)
        );
    };

    /* Hacky solution to not show header in help page */
    shouldShowHeader = () => {
        const { pathname } = this.props;
        const location  = {
            pathname
        };
        return !UrlUtils.doesLocationIncludeString('help', this.props.location);
    };

    /* Add the chinese font, if it is not present in the users system - zh: chinese simplified */

    render () {
        const {
            host,
            pathname,
            paramLang,
            currentPage,
            children,
            city,
            Component,
            pageProps,
            store,
            query,
            allCookies
        } = this.props;
        const location = {
            pathname
        };
        const headerClass =
            isBookingFlowPage({ currentPage, location }) ||
            UrlUtils.doesLocationIncludeString('help', location)
                ? ''
                : 'header-spacing';
        return (
            <Provider store={store}>
                <Head>
                    <script src='https://apis.google.com/js/platform.js'></script>
                </Head>
                <Notifications key='notifications' />
                {this.shouldShowHeader() ? <Header key='header'  lang={paramLang} pathname={pathname} query={query} cookies={allCookies}/> : null}
                {!UrlUtils.doesLocationIncludeString('help', location) ? (
                    <LiveChat key='live-chat' />
                ) : null}
                {/*<PromotionalPopup key='promotional-popup' location={location} />*/}
                <div
                    key='content-main'
                    className={`content-main ${headerClass}`}
                >
                    <Component {...pageProps} />
                </div>
                {/*<TimerPopup*/}
                {/*    key='timer-popup'*/}
                {/*    location={location}*/}
                {/*    city={city}*/}
                {/*    params={params}*/}
                {/*/>*/}
                <GoogleAuth key='google-auth' host={host} />
                <FacebookSDK key='fb-sdk' />
                <SiftAnalytics key='sift-sdk' />
                {/*<FullStory key='fullstory' />*/}
                {/*<Vero key='vero' />*/}
                {/*<WebEngage key='webengage' />*/}
                {/*<HasOffers key='has-offers' />*/}
                {this.shouldShowFooter() &&
                !UrlUtils.doesLocationIncludeString('help', location) ? (
                    <WhyHeadoutStrip key='whyHeadoutStrip' host={host} />
                ) : null}
                {this.shouldShowFooter() ? <Footer key='footer' lang={paramLang} pathname={pathname} query={query} /> : null}
                {/*<ServiceWorker key='service-worker' />*/}
                {/*{this.shouldShowFooter() ? (*/}
                {/*    <TimerBanner*/}
                {/*        key='timer-banner'*/}
                {/*        location={location}*/}
                {/*        city={city}*/}
                {/*        params={params}*/}
                {/*    />*/}
                {/*) : null}*/}
            </Provider>

        )
    }
}

export default withRedux(configureStore, {
    serializeState: state => state.toJS(),
    deserializeState: state => fromJS(state)
})(AppElements)

// export default withReduxStore(AppElements)
