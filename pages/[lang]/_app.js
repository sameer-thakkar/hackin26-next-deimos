/* Node Dependencies */
import React from 'react';
import Head from 'next/head';
import App from 'next/app';
import cookie from 'nookies';
import withRedux from 'next-redux-wrapper';
import {withRouter} from 'next/router';
import {Provider} from 'react-redux';
import {fromJS} from 'immutable';

/* Redux Store/Thunks */
import {fetchCities} from 'Thunks/city';
import {fetchCurrencies} from 'Thunks/currency';
import {pingSession} from 'Thunks/session';
import {fetchLanguages} from 'Thunks/language';
import {fetchCategoriesByCityCodeWithDepth} from 'Thunks/category';
import {setUserAgent} from 'Actions/device';
import configureStore from '../deimos/src/store/configureStore';

/* Utilities */
import UrlUtils from 'Utils/urlUtils';
import StateUtils from 'Utils/stateUtils';
import initCookies from 'Utils/initialiseCookies';
import {isBookingFlowPage} from 'Utils/bookingFlowUtils';
import PlatformUtils from 'Utils/platformUtils';
import Notifications from 'Utils/notify';
import Gen from 'Utils/gen';
import AnalyticsUtils from 'Utils/analyticsUtils';
import EnvUtils from 'Utils/envUtils';
import 'Utils/nodeFillers';

/* Components/Containers */
import {GoogleTranslate} from 'Components/common/googleTranslate'
import CommonFooter from 'Containers/common/commonFooter';
import CommonHeader from 'Containers/common/commonHeader';
import LiveChat from 'Containers/common/liveChat';
import StickyBanner from 'Containers/common/StickyBanners';
import TimeUrgencyBanner from 'Containers/common/timeUrgencyBanner';
import TimeUrgencyPopup from 'Containers/common/timeUrgencyPopup';
import FullStory from 'Components/common/fullstory';
import Vero from 'Components/common/vero';
import HasOffers from 'Components/common/hasOffers';
import ServiceWorker from 'Components/common/serviceWorker';
import WhyHeadoutStrip from 'Components/desktop/whyHeadoutStrip';
import FacebookSDK from 'Components/common/facebookSDK';
import SiftAnalytics from 'Components/common/sift';
import Conditional from 'Components/core/common/conditional';
import embedScript from 'Components/common/embedScript';

/* Constants */
import schemaMetaData from 'Constants/schema';
import {
    ACTIVE_LANGUAGE_CODES,
    CUSTOM_DIMENSIONS_KEYS,
} from 'Constants/constants';

/* Styles */
// import 'Static/css/mobileStyles.css';
import 'Static/css/desktopStyles.css';

/*Context*/


class AppElements extends App {

    state = {
        showTimerPopUp: false,
    };

    componentDidMount() {
        const {store} = this.props;
        store.dispatch(pingSession());
        this.setCustomDimension();
    }

    componentDidUpdate() {
        this.setCustomDimension();
    }

    getCustomProperties = () => {
        const {store} = this.props;
        const state = store.getState();
        return {
            city: state.get('city'),
            backendExperimentMap: state.get('experimentVariantMap'),
            currentPage: state.get('page').get('currentPage'),
            currencyCode: StateUtils.getCurrentCurrency(state),
            user: StateUtils.getUser(state),
        }
    };

    setCustomDimension = () => {
        const {
            user,
            city: {currentCityCode},
            currentPage,
            paramLang,
            params,
        } = this.getCustomProperties();
        AnalyticsUtils.setCustomDimensions({
            isSignedIn: !!user,
            hsId: cookie.get(CUSTOM_DIMENSIONS_KEYS.HSID),
            currentCity: currentCityCode,
            currentPageType: currentPage,
            currentLanguage: paramLang ? paramLang.toUpperCase() : 'EN',
            pageId: (params && params.id) || null,
            lastVisitedCategoryId: AnalyticsUtils.getLastVisitedCategoryId(),
            lastVisitedCategoryName: AnalyticsUtils.getLastVisitedCategoryName(),
        });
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

    render() {
        const {
            host,
            currentPage,
            Component,
            pageProps,
            store,
            deviceType,
            router: location,
            cookies,
            isServer
        } = this.props;
        const {showTimerPopUp} = this.state;
        const {lang} = location;
        const paramLang = lang || 'en';
        const isHelpPage = UrlUtils.doesLocationIncludeString('help', location);
        const headerClass =
            PlatformUtils.isDesktop() &&
            isBookingFlowPage({currentPage, location}) ||
            UrlUtils.doesLocationIncludeString('help', location)
                ? ''
                : 'header-spacing';
        return (
            <Provider store={store}>
                <Head>
                    {
                        embedScript({
                            id: 'appSchemaMetaData',
                            type: 'application/ld+json',
                            scriptAsString: JSON.stringify(schemaMetaData),
                            isServer,
                        })
                    }
                </Head>
                <GoogleTranslate
                    location={location}
                    paramLang={paramLang}
                    key='google-translate'
                    cookies={cookies}
                >
                    <Notifications key='notifications'/>
                    <CommonHeader/>
                    <Conditional if={!isHelpPage}>
                        <LiveChat/>
                    </Conditional>
                    <StickyBanner/>
                    <div
                        key='content-main'
                        className={`content-main ${headerClass}`}
                        ref={this.selfRef}
                    >
                        <Component {...pageProps} deviceType={deviceType}/>
                    </div>
                    <TimeUrgencyPopup showTimerPopUp={showTimerPopUp} setShowTimerPopUp={this.setShowTimerPopUp}/>
                    <FacebookSDK key='fb-sdk'/>
                    <SiftAnalytics key='sift-sdk'/>
                    <FullStory key='fullstory' cookies={fromJS(cookies)}/>
                    <Vero key='vero'/>
                    <HasOffers key='has-offers'/>
                    <WhyHeadoutStrip key='whyHeadoutStrip' host={host}/>
                    <CommonFooter/>
                    <ServiceWorker key='service-worker'/>
                    <TimeUrgencyBanner callback={() => this.setPaddingForMainContainer()}
                                       setShowTimerPopUp={this.setShowTimerPopUp}/>
                </GoogleTranslate>
            </Provider>
        )
    }1
}

AppElements.getInitialProps = async ({Component, ctx}) => {
    const {query, store, req, res} = ctx;
    const userAgent = req ? req.headers['user-agent'] : navigator.userAgent;
    const deviceType = PlatformUtils.deviceType(userAgent);
    const cookies = req ? cookie.get(ctx) : cookie.get();
    const isServer = !!req;
    if (req) {
        initCookies(req, res, ctx);
    }
    const cityCode =
        UrlUtils.getApiString(query.city || '') ||
        StateUtils.getCurrentCityCode(store.getState()) ||
        '';
    await store.dispatch(
        setUserAgent({
            userAgent
            // host: req ?  req.headers['host'] : 'www.localhost.com', //Fix me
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
        host: 'www.localhost.com', // Fix Me
        cookies,
        deviceType,
        isServer
    }
};

// const mapDispatchToProps = dispatch => ({
//     onMountDispatch: () => {
//         // NOTE: Right now this is the single point of update for cookies
//         dispatch(pingSession());
//     },
// });

AppElements.getMetaScript = ({isServer}) =>
    embedScript({
        id: 'appSchemaMetaData',
        type: 'application/ld+json',
        scriptAsString: JSON.stringify(schemaMetaData),
        isServer,
    });

const getMetaScript = () => AppElements.getMetaScript({isServer: true});

const AppWithRedux = withRedux(configureStore, {
    serializeState: state => state.toJS(),
    deserializeState: state => fromJS(state)
})(AppElements);


export default withRouter(AppWithRedux);
