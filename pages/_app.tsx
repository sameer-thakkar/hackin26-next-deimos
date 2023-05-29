import React, { createRef } from 'react';
import { Provider } from 'react-redux';
import App from 'next/app';
import dynamic from 'next/dynamic';
import Head from 'next/head';
import Router from 'next/router';
import withRedux from 'next-redux-wrapper';
import classNames from 'classnames';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'js-c... Remove this comment to see the full error message
import Cookies from 'js-cookie';
import cookie, { setCookie } from 'nookies';
import { StyleSheetManager } from 'styled-components';
import rtlPlugin from 'stylis-plugin-rtl';

import { ErrorCode, renderError } from 'Server/errors';
import { initializeClarity } from 'Server/initializeTrackingScripts';

import CloseByCities from 'Containers/common/closeByIndices';
import CommonHeader from 'Containers/common/commonHeader';
import Footer from 'Containers/common/footer';
import StickyBanner from 'Containers/common/stickyBanners';

import Conditional from 'Components/common/conditional';
import HasOffers from 'Components/common/hasOffers';
import Notifications from 'Components/common/notify';
import PageLoader from 'Components/common/pageLoader';
import ServiceWorker from 'Components/common/serviceWorker';
import WhyHeadoutStrip from 'Components/desktop/whyHeadoutStrip';

import AlgoliaSearchContextProvider, {
	AlgoliaSearchContext,
} from 'Contexts/algoliaSearchContext';
import {
	getLastVisitedCollectionId,
	getLastVisitedCollectionName,
	sendVariableToDataLayer,
	setCustomDimensions,
	trackEvent,
} from 'Utils/analytics';
import {
	hasValidCurrencyCode,
	hasValidLanguageCode,
	isBookingFlowPage,
	isTourGroupOpenDated,
} from 'Utils/bookingFlowUtils';
import { getAnalyticsFlowTypeFromCalendarInv } from 'Utils/calendarUtils';
import { getWhitelistedCategoryUrl } from 'Utils/categoryUtils';
import { initClarityProjectId } from 'Utils/clarityUtils';
import {
	initCriticalPath,
	isCriticalEnabledPath,
	isCriticalPath,
	loadCSSAsynchronously,
} from 'Utils/criticalCssUtils';
import {
	isProductionEnvironment,
	isServer as isServerfromEnvUtils,
} from 'Utils/envUtils';
import { waitForEventWithTimeout } from 'Utils/eventUtils';
import {
	checkTimerBannerStrip,
	getHeightForContainerInPixels,
	getNodeFromClassName,
	isErrorStatusCode,
} from 'Utils/gen';
import { checkIsHomePage } from 'Utils/homePage';
import { isWhitelabel } from 'Utils/hostUtils';
import initCookies from 'Utils/initialiseCookies';
import {
	getFirstValidLocale,
	getLocalizationLabels,
	initGlobalLocale,
} from 'Utils/localizationUtils';
import { read } from 'Utils/localStorageUtils';
import PlatformUtils from 'Utils/platformUtils';
import { isMultiVariantProduct } from 'Utils/productUtils';
import { redirectTo } from 'Utils/redirectUtils';
import {
	getAPIServerError,
	getCalendarInventories,
	getCategoryInfo,
	getCollectionById,
	getCurrentCurrency,
	getCurrentPage,
	getHost,
	getProduct,
	getSubCategoryInfo,
	getUser,
} from 'Utils/stateUtils';
import {
	doesCurrentRouteIncludeString,
	getCurrencyFromUrl,
	getLanguageFromUrl,
	getLocationObjectFromRouter,
	getSourceFromUrl,
	isHomePageUrl,
	removeMultiplePageQueries,
	saveAffiliateParamsToCookies,
} from 'Utils/urlUtils';
import { isSignedIn } from 'Utils/userUtils';

import { configureStore } from 'Store/configureStore';
import { fetchCities } from 'Thunks/city';
import { fetchCurrencies } from 'Thunks/currency';
import { getDomainConfig } from 'Thunks/domain';
import { fetchLanguages } from 'Thunks/language';
import { fetchUserGeoLocation } from 'Thunks/userGeoLocation';
import { changeCity } from 'Actions/city';
import { changeCurrency } from 'Actions/currency';
import { setUserAgent } from 'Actions/device';
import { changeLanguage } from 'Actions/language';
import { changePage } from 'Actions/page';
import { setServerPageStatus } from 'Actions/serverStatus';
import { changeUserProfileType, setSandboxID } from 'Actions/user';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	ACTIVE_LANGUAGE_CODES,
	ALGOLIA_SEARCH_INDEXES,
	ANALYTICS_FLOW_TYPE,
	ANALYTICS_PLATFORM,
	BARCELONA_PASS_URL,
	BOOKING_FLOW_TOP_LEVEL_ROUTES,
	COOKIE,
	CURRENCY_CODES,
	EVENTS,
	LOGIN_EVENT,
	LOGIN_OPTION,
	LTD_COLLECTION_ID,
	PAGE_TYPE,
	QUERY_PARAM,
	RTL_LANGUAGE_CODES,
	SEARCH_LOCATION,
	SEO_INDEXABLE_LANGUAGE_CODES,
	SEO_NON_INDEXABLE_LANGUAGE_CODES,
	TIME,
	UserProfileTypes,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import { ArabicGlobalStyle } from 'Static/globalStyles/arabic';

const LoginModal = dynamic(() => import('Containers/common/loginModal'), {
	ssr: false,
});
const BiLinkBanner = dynamic(() => import('Containers/common/biLinkBanner'), {
	ssr: false,
});
const BiLinkPopup = dynamic(() => import('Containers/common/biLinkPopup'), {
	ssr: false,
});
// const FacebookSDK = dynamic(() => import('Components/common/facebookSDK'));
const GoogleOneTapSignin = dynamic(
	() => import('Containers/common/googleOneTapSignin'),
	{ ssr: false },
);
const SiftAnalytics = dynamic(() => import('Components/common/siftAnalytics'));
const Analytics = dynamic(() => import('Components/common/analytics'));
const LiveChat = dynamic(() => import('Components/common/liveChat'), {
	ssr: false,
});
const Error = dynamic(() => import('pages/_error'));
const NotificationToast = dynamic(
	() => import('Components/common/headoutToast'),
);

const Clarity = () => {
	React.useEffect(() => {
		let clarityProjectId = Cookies.get(COOKIE.CLARITY_PROJECT_ID);
		if (!clarityProjectId?.length) {
			// @ts-expect-error TS(2554): Expected 1 arguments, but got 0.
			clarityProjectId = initClarityProjectId();
		}

		if (isProductionEnvironment()) {
			initializeClarity(clarityProjectId);
		}
	}, []);

	return null;
};

const HSID_VAR = 'h-sid';
const HeadoutSessionIdSetterComponent = () => {
	const validHsidFromCookie = Cookies.get(HSID_VAR);
	if (validHsidFromCookie) {
		return null;
	}

	return (
		<iframe
			width='0'
			height='0'
			tabIndex={-1}
			title='empty'
			className='hidden'
			src={`${process.env.NEXT_PUBLIC_BASE_URL}/hsid-provider.html`}
		/>
	);
};

class AppElements extends App {
	static getInitialProps: any;

	constructor(props: any) {
		super(props);
		if (!isServerfromEnvUtils()) {
			const { host, location } = props;
			const { asPath } = location;
			window.addEventListener('error', err => {
				// @ts-expect-error TS(2345): Argument of type '{ event: string; Domain: any; Pa... Remove this comment to see the full error message
				trackEvent({
					event: 'Javascript Error',
					Domain: host,
					Path: asPath,
					'Error Message': err.message,
					'File Name': err.filename,
					'Error Stack': err.error?.stack + '',
				});
				return false;
			});
		}
		strings.setContent({
			default: props.localizedStrings,
		});
		const { cookies, isBot, store } = props;
		const state = store.getState();
		this.setCustomDimension(state);
		const hsidReady = !!cookies[COOKIE.SANDBOX_ID] || isBot;
		this.state = {
			...this.state,
			hsidReady,
		};
		this.appMountTime = new Date().getTime();
	}

	appMountTime = 0;

	state = {
		showTimerPopUp: false,
		pageLoaded: true,
		fetchNearbyCities: false,
		hsidReady: false,
		searchBarDropdownStatus: SEARCH_LOCATION.NONE,
	};

	// @ts-expect-error TS(7031): Binding element 'hsid' implicitly has an 'any' typ... Remove this comment to see the full error message
	onHSIDReady({ hsid }) {
		// @ts-expect-error TS(2339): Property 'store' does not exist on type 'Readonly<... Remove this comment to see the full error message
		const { store } = this.props;
		const hsidResolutionTime = new Date().getTime() - this.appMountTime;
		sendVariableToDataLayer({
			name: ANALYTICS_PROPERTIES.HSID_LOAD_TIME,
			value: hsidResolutionTime,
		});

		if (hsid) {
			const state = store.getState();
			this.setCustomDimension(state);
		}
		store.dispatch(setSandboxID({ hsid }));
		this.setState({ hsidReady: true });
	}

	componentMountedRouteStartHandler = () => {
		window.scrollTo({
			top: 0,
			left: 0,
			behavior: 'smooth',
		});
		this.setState({ pageLoaded: false });
	};

	componentMountedRouteStopHandler = () => {
		this.setState({ pageLoaded: true });
	};

	onWindowLoadCallback = () => {
		loadCSSAsynchronously(
			PlatformUtils.isDesktop()
				? '/static/css/desktopStyles.css'
				: '/static/css/mobileStyles.css',
			document.getElementById('critical-style'),
		);
		initCriticalPath(this.props, true);
	};

	loadCriticalCSS() {
		// @ts-expect-error TS(2339): Property 'isCriticalEnabled' does not exist on typ... Remove this comment to see the full error message
		const { isCriticalEnabled, isCritical } = this.props;

		if (!isCritical || !isCriticalEnabled) {
			return;
		}

		if (document.readyState === 'complete') {
			this.onWindowLoadCallback();

			return;
		}

		window.addEventListener('load', this.onWindowLoadCallback);
	}

	componentDidMount() {
		// @ts-expect-error TS(2554): Expected 0 arguments, but got 1.
		this.loadCriticalCSS(this.props);
		// @ts-expect-error TS(2339): Property 'store' does not exist on type 'Readonly<... Remove this comment to see the full error message
		const { store, lang } = this.props;
		store.dispatch(fetchUserGeoLocation());
		const cookies = Cookies.get();
		const cookieHSID = cookies[COOKIE.SANDBOX_ID];
		if (cookieHSID) {
			store.dispatch(setSandboxID({ hsid: cookieHSID }));
			this.onHSIDReady({ hsid: cookieHSID });
		}

		// Track Success Login for Magic Link.
		if (cookies[COOKIE.LOGIN_SUCCESS_TRACKER]?.length) {
			trackEvent({
				eventName: LOGIN_EVENT.SUCCESSFUL,
				source: LOGIN_OPTION.EMAIL,
			});
			// destroy cookie once tracked.
			Cookies.remove(COOKIE.LOGIN_SUCCESS_TRACKER);
		}

		this.setState({ pageLoaded: true });
		Router.events.on(
			'routeChangeStart',
			this.componentMountedRouteStartHandler,
		);
		Router.events.on(
			'routeChangeComplete',
			this.componentMountedRouteStopHandler,
		);
		saveAffiliateParamsToCookies();
		removeMultiplePageQueries([
			// @ts-expect-error TS(2322): Type 'string' is not assignable to type 'never'.
			QUERY_PARAM.CURRENCY_CODE,
			// @ts-expect-error TS(2322): Type 'string' is not assignable to type 'never'.
			QUERY_PARAM.LANGUAGE_CODE,
		]);
		initGlobalLocale({
			lang,
			cookies,
		});
		const onMessageReceived = (e: any) => {
			const { origin, data } = e;
			if (origin !== process.env.NEXT_PUBLIC_BASE_URL) {
				return;
			}

			try {
				const { hsid } =
					typeof data === 'object' ? data : JSON.parse(data);
				const { hostname } = location;
				if (hsid) {
					const domainParts = hostname.split('.');
					const nakedDomain =
						domainParts.length === 2
							? hostname
							: hostname.split('.').slice(1).join('.');

					setCookie(null, COOKIE.SANDBOX_ID, hsid, {
						domain: nakedDomain,
						path: '/',
						httpOnly: false,
						maxAge: TIME.SECONDS_IN_YEARS,
					});
				}

				this.onHSIDReady({ hsid: hsid || null });
			} catch (e) {
				this.onHSIDReady({ hsid: null });
			}
		};
		const onMessageTimeout = () => {
			this.onHSIDReady({ hsid: null });
		};
		// the correct hsid-provider data will be a stringified JSON and will have hsid
		// all other message events will be invalidated by this Fn.
		// @ts-expect-error TS(7031): Binding element 'origin' implicitly has an 'any' t... Remove this comment to see the full error message
		const validateMessage = ({ origin, data = {} }) =>
			origin === process.env.NEXT_PUBLIC_BASE_URL &&
			typeof data !== 'object' &&
			// @ts-expect-error TS(2345): Argument of type '{}' is not assignable to paramet... Remove this comment to see the full error message
			JSON.parse(data)?.hsid;

		if (!cookieHSID)
			waitForEventWithTimeout({
				emitter: window,
				eventName: EVENTS.WINDOW.MESSAGE,
				timeout: 5000,
				// @ts-expect-error TS(2322): Type '({ origin, data }: { origin: any; data?: {} ... Remove this comment to see the full error message
				validatorFn: validateMessage,
			}).then(onMessageReceived, onMessageTimeout);
	}

	componentDidUpdate() {
		// @ts-expect-error TS(2339): Property 'lang' does not exist on type 'Readonly<A... Remove this comment to see the full error message
		const { lang } = this.props;
		const cookies = Cookies.get();
		initGlobalLocale({
			lang,
			cookies,
		});
		this.setCustomDimension();
	}

	componentWillUnmount() {
		Router.events.off(
			'routeChangeStart',
			this.componentMountedRouteStartHandler,
		);
		Router.events.off(
			'routeChangeComplete',
			this.componentMountedRouteStopHandler,
		);
	}

	getPageSpecificProperties = (state: any) => {
		const { page } = state;
		// @ts-expect-error TS(2339): Property 'location' does not exist on type 'Readon... Remove this comment to see the full error message
		const { location } = this.props;
		const { query } = location;
		const { currentPage } = page ?? {};
		const { id } = query ?? {};
		switch (currentPage) {
			case PAGE_TYPE.EXPERIENCE:
			case PAGE_TYPE.CHECKOUT:
			case PAGE_TYPE.SELECT:
			case PAGE_TYPE.BOOKING:
				const product = getProduct(state, id);
				const isOpenDated = isTourGroupOpenDated(product);
				const isMultiVariant = isMultiVariantProduct(product);
				const minInventory = getCalendarInventories(state, id);
				let flowType;
				if (isOpenDated) {
					flowType = isMultiVariant
						? ANALYTICS_FLOW_TYPE.OPEN_DATED_MULTI_VARIANT
						: ANALYTICS_FLOW_TYPE.OPEN_DATED_NO_VARIANT;
				} else {
					flowType = minInventory
						? getAnalyticsFlowTypeFromCalendarInv(minInventory)
						: null;
				}
				const {
					name,
					primaryCollection,
					primaryCategory,
					primarySubCategory,
					averageRating,
					reviewCount,
				} = product ?? {};

				return {
					tgid: id,
					experienceName: name,
					collectionId: primaryCollection?.id,
					collectionName: primaryCollection?.name,
					categoryId: primaryCategory?.id,
					categoryName: primaryCategory?.name,
					subCategoryId: primarySubCategory?.id,
					subCategoryName: primarySubCategory?.name,
					flowType,
					averageRating,
					reviewCount,
				};
			case PAGE_TYPE.COLLECTION:
				return {
					collectionId: id,
					collectionName: getCollectionById(state, id)?.name,
				};
			case PAGE_TYPE.CATEGORY:
				return {
					categoryId: id,
					categoryName: getCategoryInfo(state, id)?.name,
				};
			case PAGE_TYPE.SUB_CATEGORY:
				return {
					subCategoryId: id,
					subCategoryName: getSubCategoryInfo(state, id)?.name,
				};
			default:
				return null;
		}
	};

	getCustomProperties = (preLoadedState: any) => {
		if (preLoadedState) {
			return {
				city: preLoadedState?.city,
				backendExperimentMap: preLoadedState?.experimentVariantMap,
				currentPage: preLoadedState?.page?.currentPage,
				currencyCode: getCurrentCurrency(preLoadedState),
				user: getUser(preLoadedState),
			};
		}
		// @ts-expect-error TS(2339): Property 'store' does not exist on type 'Readonly<... Remove this comment to see the full error message
		const { store } = this.props;
		const state = store.getState();
		return {
			city: state?.city,
			backendExperimentMap: state?.experimentVariantMap,
			currentPage: state?.page?.currentPage,
			currencyCode: getCurrentCurrency(state),
			user: getUser(state),
		};
	};

	setCustomDimension = (state = null) => {
		const {
			user,
			city: { currentCityCode, citiesMap },
			currentPage,
			currencyCode,
		} = this.getCustomProperties(state);
		// @ts-expect-error TS(2339): Property 'store' does not exist on type 'Readonly<... Remove this comment to see the full error message
		const { store } = this.props;
		const pageSpecificProperties = this.getPageSpecificProperties(
			state ?? store.getState(),
		);
		const country = citiesMap[currentCityCode]?.country;
		const { displayName: countryDisplayName, currency } = country ?? {};
		const {
			// @ts-expect-error TS(2339): Property 'location' does not exist on type 'Readon... Remove this comment to see the full error message
			location: { query, asPath },
			// @ts-expect-error TS(2339): Property 'host' does not exist on type 'Readonly<A... Remove this comment to see the full error message
			host,
			// @ts-expect-error TS(2339): Property 'cookies' does not exist on type 'Readonl... Remove this comment to see the full error message
			cookies: serverCookies,
		} = this.props;
		const { lang, id } = query;
		const { code: defaultCityCurrencyCode } = currency ?? {};
		const cookies = isServerfromEnvUtils() ? serverCookies : Cookies.get();
		setCustomDimensions({
			platform: PlatformUtils.isDesktop()
				? ANALYTICS_PLATFORM.DESKTOP
				: ANALYTICS_PLATFORM.MOBILE,
			isSignedIn: !!user,
			hsId: cookies[COOKIE.SANDBOX_ID],
			host,
			path: asPath,
			currentCity: currentCityCode,
			currentPageType: currentPage,
			currentLanguage: lang ? lang.toUpperCase() : 'EN',
			pageId: (query && id) || null,
			lastVisitedCollectionId: getLastVisitedCollectionId(),
			lastVisitedCollectionName: getLastVisitedCollectionName(),
			currencyCode: currencyCode ?? defaultCityCurrencyCode,
			countryDisplayName,
			...pageSpecificProperties,
		});
	};

	selfRef = React.createRef();

	setShowTimerPopUp = (value: any) => {
		this.setState({
			showTimerPopUp: value,
		});
	};

	setFetchNearbyCities = () => {
		this.setState({
			fetchNearbyCities: true,
		});
	};

	handleSearchBarDropdown = ({
		searchLocation,
		initialState,
		placement,
	}: any) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.SEARCH.STARTED,
			[ANALYTICS_PROPERTIES.INITIAL_STATE]: initialState,
			[ANALYTICS_PROPERTIES.PLACEMENT]: placement,
		});
		this.setState({
			searchBarDropdownStatus: searchLocation,
		});
	};

	setPaddingForMainContainer = () => {
		if (isServerfromEnvUtils()) {
			return;
		}
		const elem = this.selfRef.current;
		const mobileHeaderHeight = getHeightForContainerInPixels(
			getNodeFromClassName('mobile-header') ||
				getNodeFromClassName('booking-flow-header'),
		);
		if (elem) {
			(elem as any).style.paddingTop = `${
				mobileHeaderHeight +
				(checkTimerBannerStrip()
					? getHeightForContainerInPixels(
							getNodeFromClassName('timer-banner'),
					  )
					: 0)
			}px`;
		}
	};

	shouldShowStickyHeaderFooter = (location: any) =>
		getSourceFromUrl(location) !== 'ios_app' &&
		getSourceFromUrl(location) !== 'android_app';

	getLanguageBasedGlobalStyling = (lang: any) => {
		switch (lang) {
			case 'ar':
				return <ArabicGlobalStyle />;
			default:
				return null;
		}
	};

	render() {
		const {
			// @ts-expect-error TS(2339): Property 'currentPage' does not exist on type 'Rea... Remove this comment to see the full error message
			currentPage,
			Component,
			pageProps,
			// @ts-expect-error TS(2339): Property 'store' does not exist on type 'Readonly<... Remove this comment to see the full error message
			store,
			// @ts-expect-error TS(2339): Property 'deviceType' does not exist on type 'Read... Remove this comment to see the full error message
			deviceType,
			// @ts-expect-error TS(2339): Property 'location' does not exist on type 'Readon... Remove this comment to see the full error message
			location,
			// @ts-expect-error TS(2339): Property 'cookies' does not exist on type 'Readonl... Remove this comment to see the full error message
			cookies,
			// @ts-expect-error TS(2339): Property 'host' does not exist on type 'Readonly<A... Remove this comment to see the full error message
			host,
			// @ts-expect-error TS(2339): Property 'serverStatusCode' does not exist on type... Remove this comment to see the full error message
			serverStatusCode,
			// @ts-expect-error TS(2339): Property 'isBot' does not exist on type 'Readonly<... Remove this comment to see the full error message
			isBot,
			// @ts-expect-error TS(2339): Property 'err' does not exist on type 'Readonly<Ap... Remove this comment to see the full error message
			err,
		} = this.props;
		const showComponent = !serverStatusCode;
		const {
			showTimerPopUp,
			pageLoaded,
			fetchNearbyCities,
			hsidReady,
			searchBarDropdownStatus,
		} = this.state;
		const { query } = location;
		const { lang = 'en' } = query;
		const isHomePage = checkIsHomePage(currentPage);
		const isHelpPage = doesCurrentRouteIncludeString('/help', location);
		const isBookingPage = doesCurrentRouteIncludeString('/book/', location);
		const isConfirmationPage = doesCurrentRouteIncludeString(
			'/confirmation',
			location,
		);
		const isChooseAlternativePage = doesCurrentRouteIncludeString(
			'/choose-alternative',
			location,
		);
		const isPostCovid19Page =
			doesCurrentRouteIncludeString('post-covid', location) ||
			doesCurrentRouteIncludeString(
				'global-travel-reopening-tracker',
				location,
			);
		const isCreditsPage = doesCurrentRouteIncludeString(
			'buy-gift-credits',
			location,
		);

		const isManageBookingPage = doesCurrentRouteIncludeString(
			'/manage-booking',
			location,
		);

		const isAudioGuidePage = doesCurrentRouteIncludeString(
			'/audio-guide',
			location,
		);

		const showStickyHeaderFooter =
			this.shouldShowStickyHeaderFooter(location);

		const isPaymentProofPage = doesCurrentRouteIncludeString(
			'/payment/payment-proof',
			location,
		);
		const isVoucherPage = doesCurrentRouteIncludeString(
			'/voucher',
			location,
		);

		const isSupplyPartnerPage = doesCurrentRouteIncludeString(
			'supply-partner',
			location,
		);

		const isBiLinkGeneratorPage = doesCurrentRouteIncludeString(
			'bilink-generator',
			location,
		);
		// to hide footer
		const hideCommonFooter = isPaymentProofPage || isVoucherPage;

		// to hide Header
		const hideCommonHeader = isVoucherPage;

		const hideDesktopFooter = isAudioGuidePage || isPaymentProofPage;

		const isLiveChatEnabled =
			!isBookingFlowPage({ currentPage, location }) &&
			!isPostCovid19Page &&
			!isSupplyPartnerPage &&
			!isHelpPage &&
			!isManageBookingPage &&
			!isConfirmationPage;

		const headerClassDesktop = classNames({
			'content-main': !isPaymentProofPage,
		});
		const headerClassMobile = classNames({
			'content-main': !isHomePageUrl(location.pathname),
			'no-padding': true,
			'bg-white': isHelpPage,
		});

		return (
			<StyleSheetManager
				// @ts-expect-error TS(2769): No overload matches this call.
				stylisPlugins={
					RTL_LANGUAGE_CODES.includes(lang) ? [rtlPlugin] : []
				}
			>
				<Provider store={store}>
					{this.getLanguageBasedGlobalStyling(lang)}
					<Head>
						{PlatformUtils.isDesktop() ? null : (
							<meta
								name='viewport'
								content='initial-scale=1.0,minimum-scale=1.0,maximum-scale=1.0,width=device-width,user-scalable=no'
							/>
						)}
						<Analytics host={host} />
					</Head>
					<AlgoliaSearchContextProvider
						isBookingPage={isBookingPage}
						searchIndexes={ALGOLIA_SEARCH_INDEXES}
						lang={lang}
					>
						<Conditional if={hsidReady}>
							<SiftAnalytics cookies={cookies} />
						</Conditional>

						<Conditional if={!isSignedIn(cookies)}>
							<GoogleOneTapSignin />
						</Conditional>

						<Conditional if={!pageLoaded}>
							<PageLoader />
						</Conditional>
						<Notifications key='notifications' />
						<NotificationToast />
						<Conditional if={!isBiLinkGeneratorPage && pageLoaded}>
							<BiLinkBanner
								// @ts-expect-error
								setShowTimerPopUp={this.setShowTimerPopUp}
								location={location}
								isDesktop={PlatformUtils.isDesktop()}
							/>
						</Conditional>

						<Conditional if={pageLoaded && !hideCommonHeader}>
							<CommonHeader
								currentPage={currentPage}
								setFetchNearbyCities={() =>
									this.setFetchNearbyCities()
								}
								searchBarDropdownStatus={
									searchBarDropdownStatus
								}
								handleSearchBarDropdown={
									this.handleSearchBarDropdown
								}
							/>
						</Conditional>

						<Conditional if={isLiveChatEnabled}>
							<LiveChat isBot={isBot} location={location} />
						</Conditional>
						{/* @ts-expect-error TS(2786): 'StickyBanner' cannot be used as a JSX component. */}
						<StickyBanner location={location} />

						<Conditional if={showComponent && pageLoaded}>
							<div
								key='content-main'
								className={
									PlatformUtils.isDesktop()
										? headerClassDesktop
										: headerClassMobile
								}
								// @ts-expect-error TS(2322): Type 'RefObject<unknown>' is not assignable to typ... Remove this comment to see the full error message
								ref={this.selfRef}
							>
								<Component
									{...pageProps}
									deviceType={deviceType}
									setFetchNearbyCities={() =>
										this.setFetchNearbyCities()
									}
									searchBarDropdownStatus={
										searchBarDropdownStatus
									}
									handleSearchBarDropdown={
										this.handleSearchBarDropdown
									}
								/>
							</div>
						</Conditional>

						<Conditional if={!showComponent && serverStatusCode}>
							<Error
								statusCode={serverStatusCode}
								location={location}
								query={location.query}
								err={err}
							/>
						</Conditional>

						<Conditional if={!isBiLinkGeneratorPage}>
							<BiLinkPopup
								showTimerPopUp={showTimerPopUp}
								setShowTimerPopUp={this.setShowTimerPopUp}
								location={location}
							/>
						</Conditional>
						{/* <FacebookSDK key='fb-sdk' /> */}

						<HasOffers key='has-offers' />

						<Conditional if={pageLoaded && !hideCommonFooter}>
							<WhyHeadoutStrip key='whyHeadoutStrip' />
							<Footer />
						</Conditional>
						<ServiceWorker key='service-worker' />

						<LoginModal location={location} />
						<AlgoliaSearchContext.Consumer>
							{algoliaSearchIndexes => (
								<CloseByCities
									// @ts-expect-error TS(2698): Spread types may only be created from object types... Remove this comment to see the full error message
									{...algoliaSearchIndexes}
									fetchNearbyCities={
										fetchNearbyCities ||
										currentPage === PAGE_TYPE.CITIES ||
										currentPage === PAGE_TYPE.HOME
									}
								/>
							)}
						</AlgoliaSearchContext.Consumer>
					</AlgoliaSearchContextProvider>

					<Conditional if={typeof window !== 'undefined'}>
						<HeadoutSessionIdSetterComponent />
					</Conditional>
					<div id='modal-root' />
					<Clarity />
				</Provider>
			</StyleSheetManager>
		);
	}
}

AppElements.getInitialProps = async ({ Component, ctx }: any) => {
	const { query, store, req, res, pathname, asPath } = ctx;
	const isServer = !!req;
	const userAgent = req ? req.headers['user-agent'] : navigator.userAgent;
	const isUABot = req
		? req.headers['x-bot'] === 'true'
		: PlatformUtils.isBot(userAgent);
	const cookies = req ? cookie.get(ctx) : cookie.get();
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const cookieLang = cookies[COOKIE.CONTENT_LANG];
	const paramLang = query.lang;
	const isRewriteFallbackLang = query.isRWFallbackLang;
	const languageFromUrl = getLanguageFromUrl(location);
	const isCritical = isCriticalPath(ctx);
	const isCriticalEnabled = isCriticalEnabledPath(pathname);
	const cookieHSID = cookies[COOKIE.SANDBOX_ID];
	const { host } = req ? req.headers : window.location;

	if (cookieHSID) {
		store.dispatch(setSandboxID({ hsid: cookieHSID }));
	}

	if (query?.amp) {
		return redirectTo(res, location.asPath.replace('?amp=1', ''), 301);
	}

	if (location.asPath.includes(`/audio-guide/deeplink`)) {
		return redirectTo(res, `/audio-guide`, 301);
	}

	if (hasValidLanguageCode(languageFromUrl, paramLang)) {
		let [asPath, queryParam] = location.asPath?.split('?') ?? [];
		if (queryParam) {
			let queryParamObj = new URLSearchParams(queryParam);
			queryParamObj.delete(QUERY_PARAM.LANGUAGE_CODE);
			queryParam = queryParamObj.toString()
				? `?${queryParamObj.toString()}`
				: '';
		}

		store.dispatch(
			changeLanguage({
				code: languageFromUrl,
				context: ctx,
			}),
		);
		const updatedPath = `/${languageFromUrl}/${asPath.replace(
			`/${paramLang}/`,
			'',
		)}${queryParam}`;

		return redirectTo(res, updatedPath);
	} else if (paramLang) {
		if (
			!isRewriteFallbackLang &&
			ACTIVE_LANGUAGE_CODES.includes(paramLang)
		) {
			store.dispatch(
				changeLanguage({
					code: paramLang,
					context: ctx,
				}),
			);
			// causing problems in dummy voucher so added a exception below
			if (paramLang === 'en' && !location.pathname.includes('/voucher')) {
				return redirectTo(
					res,
					`${location.asPath.replace(`/${paramLang}/`, '/')}`,
				);
			}
			// todo - revert once voucher BE starts supporting ar, pl, ko, id langs
			if (
				location.pathname.includes('/voucher') &&
				!SEO_INDEXABLE_LANGUAGE_CODES.includes(paramLang)
			) {
				return redirectTo(
					res,
					`${location.asPath.replace(`/${paramLang}/`, '/en/')}`,
				);
			}
		} else if (
			cookieLang &&
			ACTIVE_LANGUAGE_CODES.includes(cookieLang) &&
			cookieLang !== 'en'
		) {
			store.dispatch(
				changeLanguage({
					code: cookieLang,
					context: ctx,
				}),
			);
			return redirectTo(
				res,
				`/${cookieLang}${location.asPath.replace(`/${paramLang}`, '')}`,
			);
		} else {
			// show 404 if paramLang is invalid.
			if (!ACTIVE_LANGUAGE_CODES.includes(paramLang))
				renderError(res, 404);
		}
	} else if (
		cookieLang &&
		ACTIVE_LANGUAGE_CODES.includes(cookieLang) &&
		cookieLang !== 'en' &&
		!location?.asPath?.includes?.(`/${cookieLang}/`) // avoid infinite locale redirects on 404 (query is empty in such cases)
	) {
		store.dispatch(
			changeLanguage({
				code: cookieLang,
				context: ctx,
			}),
		);
		return redirectTo(res, `/${cookieLang}${location.asPath}`);
	}

	if (isWhitelabel({ host })) {
		const path = req ? req.path : window.location.pathname;
		if (
			!BOOKING_FLOW_TOP_LEVEL_ROUTES.some(route =>
				path?.includes(`/${route}/`),
			)
		) {
			if (host.startsWith('book.')) {
				return redirectTo(
					res,
					`https://${host.replace('book.', 'www.')}`,
				);
			}
			if (host.startsWith('barcelonapass.')) {
				return redirectTo(res, BARCELONA_PASS_URL);
			}
		}
	}

	if (isServer) {
		try {
			await initCookies(req, res, ctx);
		} catch (e) {
			//
		}

		const cookieCurrency = cookies[COOKIE.CURRENT_CURRENCY];
		let currencyCode =
			cookieCurrency || getCurrentCurrency(store.getState());
		const currencyFromUrl = getCurrencyFromUrl(location);
		if (hasValidCurrencyCode(currencyFromUrl, currencyCode)) {
			currencyCode = currencyFromUrl;
		}
		if (CURRENCY_CODES.includes(currencyCode)) {
			store.dispatch(
				changeCurrency({
					currencyCode,
					context: ctx,
				}),
			);
		}
		const cookieCityCode = cookies?.[COOKIE.CURRENT_CITY_CODE];
		if (
			cookieCityCode &&
			cookieCityCode !== 'undefined' &&
			cookieCityCode !== 'null'
		) {
			store.dispatch(
				changeCity({
					cityCode: cookieCityCode,
					context: ctx,
				}),
			);
		}

		store.dispatch(
			changeUserProfileType({
				userProfileType:
					cookies[COOKIE.USER_PROFILE_TYPE] ||
					UserProfileTypes.ANONYMOUS,
			}),
		);
		store.dispatch(
			setUserAgent({
				userAgent,
				host,
			}),
		);

		const domainConfig = getDomainConfig(`https://${host}`);
		await Promise.all([
			store.dispatch(domainConfig),
			store.dispatch(fetchCities()),
			store.dispatch(fetchCurrencies()),
			store.dispatch(fetchLanguages()),
		]);
	}
	// lang set in url slug takes precedence over cookie value
	// as cookie gets set *after* the user has manually changed language
	// which happens via url slug
	const lang = getFirstValidLocale([paramLang, cookieLang, 'en']);

	const localizedStrings = await getLocalizationLabels({ lang });
	const pageProps = Component.getInitialProps
		? await Component.getInitialProps({
				...ctx,
				localizedStrings,
		  })
		: {} || {};
	const pageStatusCode = res ? res.statusCode : null;

	const url = req ? req.url : window?.location.href;
	await store.dispatch(setServerPageStatus(url, pageStatusCode));
	if (isErrorStatusCode(pageStatusCode)) {
		store.dispatch(changePage(PAGE_TYPE.ERROR));
	}

	const APIServerStatus = getAPIServerError(store.getState());
	const APIServerStatusCode = APIServerStatus.statusCode;
	const serverStatusCode = ErrorCode(pageStatusCode, APIServerStatusCode);
	const isNoIndexPage =
		pageProps?.helmetFunctions?.isNoIndex ||
		SEO_NON_INDEXABLE_LANGUAGE_CODES.includes(lang);
	const transformedPageProps = Object.assign(
		{},
		{
			...pageProps,
			helmetFunctions: {
				...pageProps?.helmetFunctions,
				isNoIndex: isNoIndexPage,
			},
		},
	);

	initGlobalLocale({ lang, cookies });

	//Redirects for evanevans.headout.com and other affiliate specific sub-domains
	const state = store.getState();
	const currentPage = getCurrentPage(state);
	const whitelistedCategoryUrl = getWhitelistedCategoryUrl({ host });
	if (whitelistedCategoryUrl) {
		switch (currentPage) {
			case PAGE_TYPE.EXPERIENCE:
				const { primaryCollection } =
					getProduct(state, query?.id) ?? {};
				if (primaryCollection?.id !== LTD_COLLECTION_ID) {
					return redirectTo(res, whitelistedCategoryUrl, 301);
				}
				break;
			case PAGE_TYPE.COLLECTION:
				if (Number(query?.id) !== LTD_COLLECTION_ID) {
					return redirectTo(res, whitelistedCategoryUrl, 301);
				}
				break;
			case PAGE_TYPE.CITY:
			case PAGE_TYPE.HOME:
			case PAGE_TYPE.CATEGORY:
			case PAGE_TYPE.SUB_CATEGORY:
				return redirectTo(res, whitelistedCategoryUrl, 301);
		}
	}

	return {
		lang,
		pageProps: transformedPageProps,
		cookies,
		currentPage,
		isServer,
		location,
		serverStatusCode,
		host,
		localizedStrings,
		isBot: isUABot,
		isCritical: isCritical,
		isCriticalEnabled: isCriticalEnabled,
		err: ctx.err,
	};
};

export default withRedux(configureStore)(AppElements);
