/* Node Dependencies */
import React from 'react';
import App from 'next/app';
import Router from 'next/router';
import cookie from 'nookies';
import classNames from 'classnames';
import withRedux from 'next-redux-wrapper';
import { Provider } from 'react-redux';
import { fromJS } from 'immutable';
/* Redux Store/Thunks */
import { setServerPageStatus } from 'Actions/serverStatus';
import { changeLanguage } from 'Actions/language';
import { fetchCities } from 'Thunks/city';
import { fetchCurrencies } from 'Thunks/currency';
import { fetchLanguages } from 'Thunks/language';
import { fetchCategoriesByCityCodeWithDepth } from 'Thunks/category';
import { setUserAgent } from 'Actions/device';
import { changeCity } from 'Actions/city';
import { changeCurrency } from 'Actions/currency';
import { changeUserProfileType } from 'Actions/user';
import { getDomainConfig } from 'Thunks/domain';
import configureStore from '../src/store/configureStore';
/* Utilities */
import StateUtils from 'Utils/stateUtils';
import initCookies from 'Utils/initialiseCookies';
import {
	hasValidCurrencyCode,
	hasValidLanguageCode,
	isBookingFlowPage,
} from 'Utils/bookingFlowUtils';
import PlatformUtils from 'Utils/platformUtils';
import Gen from 'Utils/gen';
import AnalyticsUtils from 'Utils/analyticsUtils';
import EnvUtils from 'Utils/envUtils';
import 'Utils/nodeFillers';
import {
	doesCurrentRouteIncludeString,
	doesURIIncludeString,
	getCurrencyFromUrl,
	getLanguageFromUrl,
	getLocationObjectFromRouter,
	getSourceFromUrl,
	removePageQuery,
	getApiString,
} from 'Utils/urlUtils';
import { redirectTo } from 'Utils/redirectUtils';
/* Server Functions */
import { ErrorCode } from 'Server/errors';
/* Components/Containers */
import { GoogleTranslate } from 'Components/common/googleTranslate';
import Footer from 'Containers/common/footer';
import LoginModal from 'Containers/common/loginModal';
import CommonHeader from 'Containers/common/commonHeader';
import Notifications from 'Components/core/common/notify';
import LiveChat from 'Containers/common/liveChat';
import StickyBanner from 'Containers/common/stickyBanners';
import TimeUrgencyBanner from 'Containers/common/timeUrgencyBanner';
import TimeUrgencyPopup from 'Containers/common/timeUrgencyPopup';
import Vero from 'Components/common/vero';
import HasOffers from 'Components/common/hasOffers';
import ServiceWorker from 'Components/common/serviceWorker';
import WhyHeadoutStrip from 'Components/desktop/whyHeadoutStrip';
import FacebookSDK from 'Components/common/facebookSDK';
import Conditional from 'Components/core/common/conditional';
import PageLoader from 'Components/core/common/pageLoader';
import BreadCrumbs from 'Containers/mobile/breadCrumbs';
import BuyHeadoutCreditsPopup from 'Containers/common/buyHeadoutCreditsPopup';
import Error from './_error';
/* Constants */
import {
	ACTIVE_LANGUAGE_CODES,
	COOKIE,
	CUSTOM_DIMENSIONS_KEYS,
} from 'Constants/constants';
import { ProfileType } from 'Models/user';

/* Styles */
// import DesktopStyles from 'Static/less/desktop/desktopStyles.less';
// import MobileStyles from 'Static/less/mobile/mobileStyles.less';
/*Context*/

/**
 * Promise based resolver for get initialProps.
 * To reduce TTFB - Time to first byte
 * The promises are initiated by getInitialProps and awaited all at once.
 */

const fetchCategoriesByCurrentCity = async (query, store) => {
	const cityCode =
		getApiString(query.city || '') ||
		StateUtils.getCurrentCityCode(store.getState()) ||
		'';
	if (cityCode) {
		await store.dispatch(
			fetchCategoriesByCityCodeWithDepth({
				cityCode,
				depth: 3,
				lang: query.lang,
			}),
		);
	}
};

const fetchConfigForDomain = async (host, store) => {
	const domainConfig = getDomainConfig(`https://${host}`);
	await store.dispatch(domainConfig);
};

const updateUserAgent = async (store, userAgent, host) => {
	await store.dispatch(
		setUserAgent({
			userAgent,
			host,
		}),
	);
};

const updateUserProfile = async (store, cookies) => {
	await store.dispatch(
		changeUserProfileType({
			userProfileType:
				cookies[COOKIE.USER_PROFILE_TYPE] || ProfileType.ANONYMOUS,
		}),
	);
};

const updateCurrentCity = async (cookies, store, ctx) => {
	if (cookies[COOKIE.CURRENT_CITY_CODE]) {
		await store.dispatch(
			changeCity({
				cityCode: cookies[COOKIE.CURRENT_CITY_CODE] || 'ROME',
				context: ctx,
			}),
		);
	}
};

const updateCurrency = async (store, cookies, ctx) => {
	await store.dispatch(
		changeCurrency({
			currencyCode: cookies[COOKIE.CURRENT_CURRENCY] || 'USD',
			context: ctx,
		}),
	);
};

const fetchCitiesForStore = async store => {
	await store.dispatch(fetchCities());
};

const fetchCurrenciesForStore = async store => {
	await store.dispatch(fetchCurrencies());
};

const fetchLanguagesForStore = async store => {
	await store.dispatch(fetchLanguages());
};

const updateAndHandleLanguage = async (
	paramLang,
	store,
	ctx,
	cookieLang,
	queryLang,
	res,
	location,
) => {
	if (paramLang) {
		await store.dispatch(
			changeLanguage({
				code: paramLang,
				context: ctx,
			}),
		);
	}
	if (paramLang !== cookieLang) {
		if (paramLang && !queryLang) {
			await store.dispatch(
				changeLanguage({
					code: paramLang,
					context: ctx,
				}),
			);
		}
		if (cookieLang !== 'en' && !paramLang) {
			await store.dispatch(
				changeLanguage({
					code: cookieLang,
					context: ctx,
				}),
			);

			redirectTo(res, `/${cookieLang}${location.asPath}`);
		}
	}
};

class AppElements extends App {
	state = {
		showTimerPopUp: false,
		pageLoaded: true,
	};

	componentDidMount() {
		this.setState({ pageLoaded: true });
		this.setCustomDimension();
		this.handleUrlParameters();
		Router.events.on('routeChangeStart', () =>
			this.setState({ pageLoaded: false }),
		);
		Router.events.on('routeChangeComplete', () =>
			this.setState({ pageLoaded: true }),
		);
	}

	componentDidUpdate() {
		Router.events.on('routeChangeStart', () =>
			this.setState({ pageLoaded: false }),
		);
		Router.events.on('routeChangeComplete', () =>
			this.setState({ pageLoaded: true }),
		);
		this.setCustomDimension();
	}

	getCustomProperties = () => {
		const { store } = this.props;
		const state = store.getState();
		return {
			city: state.get('city'),
			backendExperimentMap: state.get('experimentVariantMap'),
			currentPage: state.get('page').get('currentPage'),
			currencyCode: StateUtils.getCurrentCurrency(state),
			user: StateUtils.getUser(state),
		};
	};

	setCustomDimension = () => {
		const {
			user,
			city: { currentCityCode },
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

	switchLanguage = () => {
		const {
			location,
			paramLang,
			changeLanguage: onLanguageChange,
			store,
		} = this.props;
		const languageFromUrl = getLanguageFromUrl(location);
		if (languageFromUrl) {
			const { asPath, query, pathname } = location;
			if (hasValidLanguageCode(languageFromUrl, paramLang)) {
				store.dispatch(onLanguageChange({ code: languageFromUrl }));
			}
			removePageQuery(pathname, asPath, query, 'languageCode');
		}
	};

	switchCurrency = () => {
		const {
			location,
			currencyCode: currentCurrencyCode,
			changeCurrency: onCurrencyChange,
			store,
		} = this.props;
		const currencyFromUrl = getCurrencyFromUrl(location);
		if (currencyFromUrl) {
			const { asPath, query, pathname } = location;
			if (hasValidCurrencyCode(currencyFromUrl, currentCurrencyCode)) {
				store.dispatch(
					onCurrencyChange({ currencyCode: currencyFromUrl }),
				);
			}
			removePageQuery(pathname, asPath, query, 'currencyCode');
		}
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

	handleUrlParameters = () => {
		this.switchLanguage();
		this.switchCurrency();
	};

	shouldShowBreadcrumbs = () =>
		!PlatformUtils.isDesktop() &&
		doesCurrentRouteIncludeString('tour', this.props.location);

	shouldShowStickyHeaderFooter = location =>
		getSourceFromUrl(location) !== 'ios_app' &&
		getSourceFromUrl(location) !== 'android_app';

	render() {
		const {
			currentPage,
			Component,
			pageProps,
			store,
			deviceType,
			location,
			cookies,
			serverStatusCode,
		} = this.props;
		const showComponent = !serverStatusCode;
		const { showTimerPopUp, pageLoaded } = this.state;
		const { query } = location;
		const { lang } = query;
		const paramLang = lang;
		const isHelpPage = doesCurrentRouteIncludeString('help', location);
		const isCreditsPage = doesCurrentRouteIncludeString(
			'/buy-gift-credits',
			location,
		);
		const showStickyHeaderFooter = this.shouldShowStickyHeaderFooter(
			location,
		);
		const headerClassDesktop = classNames({
			'header-spacing': !(
				isBookingFlowPage({ currentPage, location }) ||
				doesCurrentRouteIncludeString('help', location) ||
				doesCurrentRouteIncludeString('buy-gift-credits', location)
			),
		});
		const headerClassMobile = classNames({
			'no-padding':
				!showStickyHeaderFooter || isHelpPage || isCreditsPage,
		});

		const londonDriveinCategoryPage = doesURIIncludeString(
			'category/2453',
			location,
		);
		const disableHeadoutsCreditsPopup = londonDriveinCategoryPage;

		return (
			<Provider store={store}>
				{/* Important note :- If language is english, don't load it*/}
				<GoogleTranslate
					location={location}
					paramLang={paramLang}
					key='google-translate'
					cookies={cookies}
				>
					<Conditional if={!pageLoaded}>
						<PageLoader />
					</Conditional>
					<Notifications key='notifications' />
					<CommonHeader />
					<Conditional if={!isHelpPage}>
						<LiveChat />
					</Conditional>
					<StickyBanner location={location} />
					<Conditional if={showComponent && pageLoaded}>
						<div
							key='content-main'
							className={`content-main 
                                ${
									PlatformUtils.isDesktop()
										? headerClassDesktop
										: headerClassMobile
								} 
                                ${
									!PlatformUtils.isDesktop() && isHelpPage
										? 'bg-white'
										: ''
								}`}
							ref={this.selfRef}
						>
							<Component {...pageProps} deviceType={deviceType} />
						</div>
					</Conditional>
					<Conditional if={!showComponent && serverStatusCode}>
						<Error
							statusCode={serverStatusCode}
							location={location}
							query={location.query}
						/>
					</Conditional>
					<TimeUrgencyPopup
						showTimerPopUp={showTimerPopUp}
						setShowTimerPopUp={this.setShowTimerPopUp}
						location={location}
					/>
					<FacebookSDK key='fb-sdk' />
					<Vero key='vero' />
					<HasOffers key='has-offers' />
					<WhyHeadoutStrip key='whyHeadoutStrip' />
					<Conditional if={this.shouldShowBreadcrumbs()}>
						<BreadCrumbs params={query} currentPage={currentPage} />
					</Conditional>
					<Footer location={location} />
					<ServiceWorker key='service-worker' />
					<TimeUrgencyBanner
						callback={() => this.setPaddingForMainContainer()}
						setShowTimerPopUp={this.setShowTimerPopUp}
						location={location}
						currentPage={currentPage}
					/>
					<LoginModal location={location} />
					<Conditional if={!disableHeadoutsCreditsPopup}>
						<BuyHeadoutCreditsPopup />
					</Conditional>
				</GoogleTranslate>
			</Provider>
		);
	}
}

AppElements.getInitialProps = async ({ Component, ctx }) => {
	const { query, store, req, res, pathname, asPath } = ctx;
	const userAgent = req ? req.headers['user-agent'] : navigator.userAgent;
	const deviceType = PlatformUtils.deviceType(userAgent);
	const cookies = req ? cookie.get(ctx) : cookie.get();
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const cookieLang = cookies[COOKIE.CONTENT_LANG];
	const paramLang = query.lang;
	const queryLang = getLanguageFromUrl(location);

	// List of promises which needs to be resolved before being served
	const storeDispatchers = [];

	if (paramLang && !ACTIVE_LANGUAGE_CODES.includes(paramLang)) {
		redirectTo(res, `/en${location.asPath}`);
	}

	storeDispatchers.push(
		updateAndHandleLanguage(
			paramLang,
			store,
			ctx,
			cookieLang,
			queryLang,
			res,
			location,
		),
	);

	// Identified with request coming to client doesn't contain node http request.
	const isServer = !!req;

	if (isServer) {
		const host = req.headers.host;
		initCookies(req, res, ctx);

		storeDispatchers.push(
			updateCurrency(store, cookies, ctx),
			updateCurrentCity(cookies, store, ctx),
			updateUserProfile(store, cookies),
			updateUserAgent(store, userAgent, host),
			fetchConfigForDomain(host, store),
		);
	}

	storeDispatchers.push(
		fetchCategoriesByCurrentCity(query, store),
		fetchCitiesForStore(store),
		fetchCurrenciesForStore(store),
		fetchLanguagesForStore(store),
	);

	// Wait for all the store dispatchers to resolve.
	const getInitialPropsResolver = Component.getInitialProps
		? Component.getInitialProps(ctx)
		: {};

	const resolvedPromiseData = await Promise.all([
		getInitialPropsResolver,
		...storeDispatchers,
	]);

	const pageProps = resolvedPromiseData[0];
	const pageStatusCode = res ? res.statusCode : null;
	const url = req ? req.url : window.location.href;
	store.dispatch(setServerPageStatus(url, pageStatusCode));

	const APIServerStatus = StateUtils.getAPIServerError(store.getState());
	const APIServerStatusCode = APIServerStatus.statusCode;
	const serverStatusCode = ErrorCode(pageStatusCode, APIServerStatusCode);

	return {
		pageProps,
		cookies,
		currentPage: StateUtils.getCurrentPage(store.getState()),
		deviceType,
		isServer,
		location,
		serverStatusCode,
	};
};

const AppWithRedux = withRedux(configureStore, {
	serializeState: state => state.toJS(),
	deserializeState: state => fromJS(state),
})(AppElements);

export default AppWithRedux;
