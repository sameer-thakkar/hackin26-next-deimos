/* Node Dependencies */
import React from 'react';
import App from 'next/app';
import Head from 'next/head';
import cookie from 'nookies';
import withRedux from 'next-redux-wrapper';
import {withRouter} from 'next/router';
import { Provider } from 'react-redux';
import { fromJS } from 'immutable'

/* Redux Store */
import { fetchCities }  from 'Thunks/city';
import { fetchCurrencies } from 'Thunks/currency';
import {setUserAgent} from 'Actions/device';
import { fetchLanguages } from 'Thunks/language';
import { fetchCategoriesByCityCodeWithDepth } from 'Thunks/category';
import configureStore from '../src/store/configureStore';

/* Utilities */
import UrlUtils from 'Utils/urlUtils';
import StateUtils from 'Utils/stateUtils';
import initCookies from 'Utils/initialiseCookies';
import { isBookingFlowPage } from 'Utils/bookingFlowUtils';
import PlatformUtils from 'Utils/platformUtils';
import Notifications from 'Utils/notify';
import Gen from 'Utils/gen'
import EnvUtils from 'Utils/envUtils';

/* Components/Containers */
import { GoogleTranslate } from 'Components/common/googleTranslate';
import CommonFooter from 'Containers/common/commonFooter';
import CommonHeader from 'Containers/common/commonHeader';
import LiveChat from 'Containers/common/liveChat';
import StickyBanner from 'Containers/common/StickyBanners';
import TimeUrgencyBanner from 'containers/common/timeUrgencyBanner'
import WebEngage from 'Components/common/webEngage';
import FullStory from 'Components/common/fullstory';
import Vero from 'Components/common/vero';
import HasOffers from 'Components/common/hasOffers';
import ServiceWorker from 'Components/common/serviceWorker';
import WhyHeadoutStrip from 'Components/desktop/whyHeadoutStrip';
import FacebookSDK from 'Components/common/facebookSDK';
import SiftAnalytics from 'Components/common/sift';
import GoogleAuth from 'Components/common/googleAuth';

/* Styles */
import '../static//css/mobileStyles.css';
// import '../static/css/desktopStyles.css';

class AppElements extends App {

    state = {
        showTimerPopUp: false,
    };

    selfRef = React.createRef();

    setShowTimerPopUp = value => {
        this.setState({
            showTimerPopUp: value,
        });
    };

    setPaddingForMainContainer = () => {
        if (EnvUtils.isServer()) {
            return;
        }
        const elem = this.selfRef.current;
        const mobileHeaderHeight = Gen.getHeightForContainerInPixels(
            Gen.getNodeFromClassName('mobile-header'),
        );
        elem.style.paddingTop = `${mobileHeaderHeight +
        (Gen.checkTimerBannerStrip()
            ? Gen.getHeightForContainerInPixels(
                Gen.getNodeFromClassName('timer-banner'),
            )
            : 0)}px`;
    };

    render () {
        const {
            host,
            currentPage,
            city,
            Component,
            pageProps,
            store,
            deviceType,
            router: location
        } = this.props;
        const {pathname, lang, query} = location;
        const paramLang = lang || 'en';
        const headerClass =
            PlatformUtils.isDesktop()  &&
            isBookingFlowPage({ currentPage, location }) ||
            UrlUtils.doesLocationIncludeString('help', location)
                ? ''
                : 'header-spacing';
        return (
            <Provider store={store}>
                <GoogleTranslate
                    location={location}
                    paramLang={paramLang}
                    key='google-translate'
                >
                    <Head>
                        <script src='https://apis.google.com/js/platform.js'></script>
                    </Head>
                    <Notifications key='notifications' />
                    <CommonHeader />
                    <LiveChat />
                    <StickyBanner />
                    <div
                        key='content-main'
                        className={`content-main ${headerClass}`}
                        ref={this.selfRef}
                    >
                        <Component {...pageProps} deviceType={deviceType} />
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
                    <FullStory key='fullstory' />
                    <Vero key='vero' />
                    <WebEngage key='webengage' />
                    <HasOffers key='has-offers' />
                    <WhyHeadoutStrip key='whyHeadoutStrip' host={host}/>
                    <CommonFooter />
                    <ServiceWorker key='service-worker' />
                    <TimeUrgencyBanner callback={() => this.setPaddingForMainContainer()} setShowTimerPopUp={this.setShowTimerPopUp} />
                </GoogleTranslate>
            </Provider>

        )
    }
}

AppElements. getInitialProps  = async ({ Component, ctx }) => {
    const {query, store, req, res} = ctx;
    const userAgent = req ? req.headers['user-agent'] : navigator.userAgent;
    const deviceType = PlatformUtils.deviceType(userAgent);
    const cookies = cookie.get(ctx);
    if(req){
        initCookies(req, res, ctx);
    }
    const cityCode =
        UrlUtils.getApiString(query.city || '') ||
        StateUtils.getCurrentCityCode(store.getState()) ||
        '';
    await store.dispatch(
        setUserAgent({
            userAgent
            // host: req ?  req.headers['host'] : 'www.localhost.com', //Later Setup
        }),
    );
    await cityCode
        ? store.dispatch(
        fetchCategoriesByCityCodeWithDepth({
            cityCode,
            depth: 3,
            lang: query.lang,
        }),
        )
        : null;
    await store.dispatch(fetchCities());
    await store.dispatch(fetchCurrencies());
    await store.dispatch(fetchLanguages());
    const pageProps = Component.getInitialProps
        ? await Component.getInitialProps(ctx)
        : {};

    return {
        pageProps,
        host: 'www.localhost.com',
        cookies,
        deviceType
    }
};

const AppWithRedux = withRedux(configureStore, {
    serializeState: state => state.toJS(),
    deserializeState: state => fromJS(state)
})(AppElements);

export default withRouter(AppWithRedux)
