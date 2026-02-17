import { createRef, useEffect } from 'react';
import { Provider } from 'react-redux';
import App from 'next/app';
import dynamic from 'next/dynamic';
import Router, { useRouter } from 'next/router';
import withRedux from 'next-redux-wrapper';
import { QueryClientProvider } from '@tanstack/react-query';
import classNames from 'classnames';
import dayjs from 'dayjs';
import Cookies from 'js-cookie';
import cookie, { setCookie } from 'nookies';
/* eslint-disable-next-line no-restricted-imports */
import { StyleSheetManager } from 'styled-components';
import { createZStore } from 'Zustand/createStore';
import { ZustandProvider } from 'Zustand/ZustandProvider';

import { ToastProvider } from '@headout/eevee';
import { cx } from '@headout/pixie/css';

import { getEffectiveStatusCode, renderError } from 'Server/errors';
import { initializeClarity } from 'Server/initializeTrackingScripts';

import ExperimentProvider from 'HOC/experimentProvider';

import CommonHeader from 'Containers/common/commonHeader';
import Footer from 'Containers/common/footer';

import Analytics from 'Components/common/analytics';
import Conditional from 'Components/common/conditional';
import { HIDE_COOKIE_BANNER_KEY } from 'Components/common/cookieBanner';
import HasOffers from 'Components/common/hasOffers';
import {
	BrandLoaderOverlay,
	VerificationLoaderOverlay,
} from 'Components/common/loaderOverlay';
import { mainContentStyles } from 'Components/common/loaderOverlay/styles';
import ServiceWorker from 'Components/common/serviceWorker';

import {
	EXPERIMENT_GROUP_COOKIE_KEY_PREFIX,
	getAndSetExperimentsFromHeaders,
} from 'Hooks/useGetSetExperiment';
import { ProductCardProvider } from 'Contexts/productCardContext';
import {
	getLastVisitedCollectionId,
	getLastVisitedCollectionName,
	sendVariableToDataLayer,
	setCustomDimensions,
	trackEvent,
} from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	isTourGroupOpenDated,
} from 'Utils/bookingFlowUtils';
import { getWhitelistedCategoryUrl } from 'Utils/categoryUtils';
import { getCountryName } from 'Utils/cityUtils';
import { initClarityProjectId } from 'Utils/clarityUtils';
import { setCurrencyCookie } from 'Utils/cookieUtils';
import {
	initializeCoralogixRum,
	initializeDatadogRum,
	sendCoralogixLog,
	sendException,
	setCoralogixClientContext,
} from 'Utils/coralogix/log';
import {
	isDevelopmentEnvironment,
	isProductionEnvironment,
	isServer as isServerfromEnvUtils,
} from 'Utils/envUtils';
import { waitForEventWithTimeout } from 'Utils/eventUtils';
import {
	checkTimerBannerStrip,
	getHeightForContainerInPixels,
	getNodeFromClassName,
} from 'Utils/gen';
import { isWhitelabel } from 'Utils/hostUtils';
import initCookies from 'Utils/initialiseCookies';
import { getSupportedLangFromAcceptLanguageHeader } from 'Utils/languageDetectionUtils';
import {
	getFirstValidLocale,
	getLocalizationLabels,
	hasValidLanguageCode,
	initGlobalLocale,
} from 'Utils/localizationUtils';
import { read, write } from 'Utils/localStorageUtils';
import PlatformUtils from 'Utils/platformUtils';
import { initializeDynamicViewPorts } from 'Utils/polyfills/dynamicViewPort';
import { hasMultipleAvailableVariants } from 'Utils/productUtils';
import { queryClient } from 'Utils/queryClient';
import { redirectTo } from 'Utils/redirectUtils';
import {
	getAPIServerError,
	getCategoriesInfoById,
	getCollectionById,
	getCurrencyCodesList,
	getCurrentCurrency,
	getCurrentPage,
	getLanguages,
	getProduct,
	getSubCategoriesInfoById,
	getUser,
} from 'Utils/stateUtils';
import {
	doesCurrentRouteIncludeString,
	getCurrencyFromUrl,
	getLanguageFromUrl,
	getLocationObjectFromRouter,
	getNakedDomain,
	getQueryObject,
	isHomePageUrl,
	removeMultiplePageQueries,
	saveAffiliateParamsToCookies,
	shouldShowVerificationLoader,
} from 'Utils/urlUtils';
import { isSignedIn } from 'Utils/userUtils';

import { configureStore } from 'Store/configureStore';
import { fetchCities } from 'Thunks/city';
import { fetchCurrencies } from 'Thunks/currency';
import { fetchGuestCount, getDomainConfig } from 'Thunks/domain';
import { fetchLanguages } from 'Thunks/language';
import { fetchUserDetails } from 'Thunks/user';
import { fetchUserGeoLocation } from 'Thunks/userGeoLocation';
import { changeCity, trimCities } from 'Actions/city';
import { changeCurrency } from 'Actions/currency';
import { setCloudFrontCountry, setUserAgent } from 'Actions/device';
import { changeLanguage } from 'Actions/language';
import { changePage } from 'Actions/page';
import { setPromoDetails } from 'Actions/promo';
import { setServerPageStatus } from 'Actions/serverStatus';
import { changeUserProfileType, setSandboxID } from 'Actions/user';
import type { EXPERIMENT_VARIANTS } from 'Reducers/experiments';
import { getExperiments } from 'Reducers/experiments';
import { ECollectionType } from 'ReduxTypes/collection';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	ACTIVE_LANGUAGE_CODES,
	ANALYTICS_FLOW_TYPE,
	ANALYTICS_PLATFORM,
	BARCELONA_PASS_URL,
	BOOKING_FLOW_TOP_LEVEL_ROUTES,
	BROWSER_LANG_DETECTION_EXCLUDED_LANGUAGES_DWEB,
	BROWSER_LANG_DETECTION_EXCLUDED_LANGUAGES_MWEB,
	COLLECTION_TYPE,
	COOKIE,
	CUSTOM_HEADER,
	DEFAULT_LANG,
	DEVICE_TYPE,
	EVENTS,
	GLOBAL_CITY_CODE,
	HEADER,
	LOG_CATEGORIES,
	LOG_LEVELS,
	LOGIN_EVENT,
	LOGIN_OPTION,
	LTD_COLLECTION_ID,
	PAGE_TYPE,
	QUERY_PARAM,
	RTL_LANGUAGE_CODES,
	SEO_INDEXABLE_LANGUAGE_CODES,
	SEO_NON_INDEXABLE_LANGUAGE_CODES,
	TGID_INDEPENDENT_BOOKING_FLOW_STAGES,
	TIME,
	UserProfileTypes,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import { AccessibilityGlobalStyle } from 'Static/globalStyles/accessibility';
import { AquaGlobalStyleObject } from 'Static/globalStyles/aqua';
import { GlobalFocusStyle } from 'Static/globalStyles/focus';

import '../styles/globals.css';

const ArabicGlobalStyle = dynamic(() =>
	import(
		/* webpackChunkName: 'ArabicGlobalStyle' */ 'Static/globalStyles/arabic'
	).then(module => module.ArabicGlobalStyle),
);

const ConsentBanner = dynamic(
	() =>
		import(
			/* webpackChunkName: 'ConsentBanner' */ 'Components/common/consent'
		),
	{ ssr: false },
);
const LoginModal = dynamic(
	() =>
		import(
			/* webpackChunkName: 'LoginModal' */ 'Containers/common/loginModal'
		),
	{
		ssr: false,
	},
);
const ConditionalBiLinkBanner = dynamic(
	() =>
		import(
			/* webpackChunkName: 'ConditionalBiLinkBanner' */ 'Containers/common/biLinkBanner/conditionalBiLinkBanner'
		),
	{
		ssr: false,
	},
);
const BiLinkPopup = dynamic(
	() =>
		import(
			/* webpackChunkName: 'BiLinkPopup' */ 'Containers/common/biLinkPopup'
		),
	{
		ssr: false,
	},
);
const GoogleOneTapSignin = dynamic(
	() =>
		import(
			/* webpackChunkName: 'GoogleOneTapSignin' */ 'Containers/common/googleOneTapSignin'
		),
	{ ssr: false },
);

const SiftAnalytics = dynamic(
	() =>
		import(
			/* webpackChunkName: 'SiftAnalytics' */ 'Components/common/siftAnalytics'
		),
	{
		ssr: false,
	},
);
const ZendeskChat = dynamic(
	() =>
		import(
			/* webpackChunkName: 'ZendeskChat' */ 'Components/common/zendeskChat'
		),
	{
		ssr: false,
	},
);
const Error = dynamic(
	() => import(/* webpackChunkName: 'Error' */ 'pages/_error'),
);
const NotificationToast = dynamic(
	() =>
		import(
			/* webpackChunkName: 'NotificationToast' */ 'Components/common/headoutToast'
		),
	{ ssr: false },
);
const WhyHeadoutStrip = dynamic(
	() =>
		import(
			/* webpackChunkName: 'WhyHeadoutStrip' */ 'Components/desktop/whyHeadoutStrip'
		),
);

const PerformanceMonitor = dynamic(
	() =>
		import(
			/* webpackChunkName: 'PerformanceMonitor' */ 'Components/common/performanceMonitor'
		).then(m => m.PerformanceMonitor),
	{ ssr: false },
);

const Clarity = () => {
	useEffect(() => {
		let clarityProjectId = Cookies.get(COOKIE.CLARITY_PROJECT_ID);
		if (!clarityProjectId?.length) {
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

	const hsidProviderSrc = `${process.env.NEXT_PUBLIC_BASE_URL}/hsid-provider.html`;

	return (
		<iframe
			width='0'
			height='0'
			tabIndex={-1}
			title='HSID provider'
			className='hidden'
			src={hsidProviderSrc}
		/>
	);
};

type Props = {
	store: any;
	cookies: any;
};

class AppElementsClass extends App<Props> {
	static getInitialProps: any;

	constructor(props: any) {
		super(props);

		const { lang, host, asPath } = props;

		if (!isServerfromEnvUtils()) {
			window.addEventListener('error', err => {
				const isGTMScriptError =
					err?.message?.includes('googletagmanager') ||
					err?.error?.stack?.includes('googletagmanager');

				const isExternalScriptError =
					err?.filename &&
					err?.filename !== '' &&
					!err?.filename?.includes(host);

				if (isGTMScriptError || isExternalScriptError) {
					sendCoralogixLog({
						title: 'External Script Error',
						severity: LOG_LEVELS.VERBOSE as any,
						metaData: err,
						category: LOG_CATEGORIES.CLIENT_EXCEPTION,
					});
					return;
				}

				trackEvent({
					event: 'Javascript Error',
					Domain: host,
					Path: asPath,
					'Error Message': err.message,
					'File Name': err.filename,
					'Error Stack': err.error?.stack + '',
				});

				sendException({
					exception: 'JavaScript Error',
					severity: LOG_LEVELS.ERROR as any,
					methodName: 'App_constructor',
					metaData: err,
					category: LOG_CATEGORIES.CLIENT_EXCEPTION,
				});

				return false;
			});
		}

		strings?.setContent({
			default: props?.localizedStrings || {},
		});

		if (RTL_LANGUAGE_CODES.includes(lang)) {
			this.rtlPlugin = require('stylis-plugin-rtl').default;
		}

		const { cookies, isBot, store } = props;
		const state = store.getState();
		this.setCustomDimension(state);
		const hsidReady = !!cookies?.[COOKIE.SANDBOX_ID] || isBot;
		this.state = {
			...this.state,
			hsidReady,
		};
		this.appMountTime = new Date().getTime();
	}

	appMountTime = 0;
	rtlPlugin = null;

	state = {
		showTimerPopUp: false,
		pageLoaded: true,
		hsidReady: false,
		showCookieBanner: false,
		showVerificationLoader: false,
	};

	changeCookieBannerState = (state = false) => {
		this.setState({ ...this.state, showCookieBanner: state });
	};

	// @ts-expect-error TS(7031): Binding element 'hsid' implicitly has an 'any' typ... Remove this comment to see the full error message
	onHSIDReady({ hsid }) {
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

	componentMountedRouteStartHandler = (
		_url: string,
		{
			shallow,
		}: {
			shallow: boolean;
		},
	) => {
		if (!shallow) {
			const previousRoute = window.location.pathname;
			const showVerificationLoader =
				shouldShowVerificationLoader(previousRoute);

			window.scrollTo({
				top: 0,
				left: 0,
				behavior: 'smooth',
			});
			this.setState({
				showVerificationLoader,
				pageLoaded: false,
			});
		}
	};

	componentMountedRouteStopHandler = () => {
		this.setState({
			showVerificationLoader: false,
			pageLoaded: true,
		});
	};

	routeChangeErrorHandler = (error: Error & { cancelled?: boolean }) => {
		if (error.cancelled) {
			this.setState({
				showVerificationLoader: false,
				pageLoaded: true,
			});
			return;
		}
	};

	componentDidMount() {
		// @ts-expect-error TS(2339): Property 'store' does not exist on type 'Readonly<... Remove this comment to see the full error message
		const { store, lang, isCookieBannerShown } = this.props;

		const { hostname } = location;
		initializeDynamicViewPorts({ isMobile: !PlatformUtils.isDesktop() });
		initializeCoralogixRum();
		initializeDatadogRum();
		store.dispatch(fetchUserGeoLocation());

		const cookies = Cookies.get();
		const state = store.getState();
		const userAlreadyInStore = state?.user?.user?.customerId;
		if (!userAlreadyInStore && cookies[COOKIE.IS_SIGNED_IN]?.length) {
			// only fetch if user is not in store
			store.dispatch(fetchUserDetails({ cookies }));
		}
		if (cookies?.currentCurrency)
			setCurrencyCookie(cookies.currentCurrency);

		const refererCollectionId = Router?.query?.refererCollectionId;

		if (refererCollectionId && Router?.query?.id) {
			sendVariableToDataLayer({
				name: ANALYTICS_PROPERTIES.REFERRER_COLLECTION_ID,
				value: Number(refererCollectionId),
			});
		}

		const cookieHSID = cookies[COOKIE.SANDBOX_ID];
		const experimentOverride =
			getQueryObject(location)?.[COOKIE.EXPERIMENT_OVERRIDE];
		const nakedDomain = getNakedDomain(hostname);
		if (cookieHSID) {
			store.dispatch(setSandboxID({ hsid: cookieHSID }));
			setCoralogixClientContext({
				hsid: cookieHSID,
				experiments: getExperiments(state),
			});
			this.onHSIDReady({ hsid: cookieHSID });
		}

		if (experimentOverride && typeof experimentOverride === 'string') {
			setCookie(null, COOKIE.EXPERIMENT_OVERRIDE, experimentOverride, {
				domain: nakedDomain,
				path: '/',
				httpOnly: false,
				expires: dayjs().add(60, 'minutes').toDate(),
			});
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

		this.setState({ showVerificationLoader: false, pageLoaded: true });

		Router.events.on(
			'routeChangeStart',
			this.componentMountedRouteStartHandler,
		);

		Router.events.on(
			'routeChangeComplete',
			this.componentMountedRouteStopHandler,
		);
		Router.events.on('routeChangeError', this.routeChangeErrorHandler);
		saveAffiliateParamsToCookies();
		removeMultiplePageQueries([
			QUERY_PARAM.CURRENCY_CODE,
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
					const nakedDomain = getNakedDomain(hostname);

					setCookie(null, COOKIE.SANDBOX_ID, hsid, {
						domain: nakedDomain,
						path: '/',
						httpOnly: false,
						maxAge: TIME.SECONDS_IN_YEARS,
					});
				}
				this.onHSIDReady({
					hsid: hsid || null,
				});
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

		if (isCookieBannerShown) {
			this.changeCookieBannerState(!read(HIDE_COOKIE_BANNER_KEY, false));
			write(HIDE_COOKIE_BANNER_KEY, true);
		}

		// Add pageshow event handler for bfcache
		window.addEventListener('pageshow', event => {
			if (event.persisted) {
				this.setState({
					showVerificationLoader: false,
					pageLoaded: true,
				});
			}
		});

		window.addEventListener('beforeunload', () => {
			this.componentMountedRouteStartHandler('', { shallow: false });
		});

		const browserLangDetectionExpVariant =
			cookies[
				`${EXPERIMENT_GROUP_COOKIE_KEY_PREFIX}${EXPERIMENT_NAMES.BROWSER_LANG_DETECTION_EXPERIMENT}`
			];
		const hasBrowserLangDetectionExpTracked =
			cookies[COOKIE.BROWSER_LANG_DETECTION_EXP_TRACKED];

		const excludedLanguagesForTracking = PlatformUtils.isDesktop()
			? BROWSER_LANG_DETECTION_EXCLUDED_LANGUAGES_DWEB
			: BROWSER_LANG_DETECTION_EXCLUDED_LANGUAGES_MWEB;

		const shouldTrackBrowserLangDetectionExp =
			browserLangDetectionExpVariant &&
			!hasBrowserLangDetectionExpTracked &&
			!excludedLanguagesForTracking.includes(lang);

		if (shouldTrackBrowserLangDetectionExp) {
			const browserLanguages = navigator?.languages?.map(lang =>
				lang.toUpperCase(),
			);
			trackEvent({
				eventName: ANALYTICS_EVENTS.EXPERIMENT_VIEWED,
				[ANALYTICS_PROPERTIES.EXPERIMENT_NAME]:
					EXPERIMENT_NAMES.BROWSER_LANG_DETECTION_EXPERIMENT,
				[ANALYTICS_PROPERTIES.EXPERIMENT_VARIANT]:
					browserLangDetectionExpVariant,
				[ANALYTICS_PROPERTIES.BROWSER_PREFERENCE_LANGUAGE_PRIMARY]:
					browserLanguages?.[0],
				[ANALYTICS_PROPERTIES.BROWSER_PREFERENCE_LANGUAGE_SECONDARY]:
					browserLanguages?.[1],
				[ANALYTICS_PROPERTIES.BROWSER_PREFERENCE_LANGUAGES]:
					browserLanguages?.join(','),
			});
			Cookies.set(COOKIE.BROWSER_LANG_DETECTION_EXP_TRACKED, 'true');
		}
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
		Router.events.off('routeChangeError', this.routeChangeErrorHandler);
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
				const product = getProduct(state, id);
				const isOpenDated = isTourGroupOpenDated(product);
				const isMultiVariant = hasMultipleAvailableVariants(product);
				let flowType;
				if (isOpenDated) {
					flowType = isMultiVariant
						? ANALYTICS_FLOW_TYPE.OPEN_DATED_MULTI_VARIANT
						: ANALYTICS_FLOW_TYPE.OPEN_DATED_NO_VARIANT;
				} else {
					flowType = product ? getAnalyticsFlowType(product) : null;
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
					collectionName: primaryCollection?.displayName,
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
					collectionName: getCollectionById(state, id)?.displayName,
					layoutType:
						getCollectionById(state, id)?.type ===
						ECollectionType.DAY_TRIP
							? COLLECTION_TYPE.DAY_TRIPS
							: COLLECTION_TYPE.POI,
				};
			case PAGE_TYPE.CATEGORY: {
				const cityCode =
					state?.city?.currentCityCode || GLOBAL_CITY_CODE;
				return {
					categoryId: id,
					categoryName: getCategoriesInfoById(state, id, cityCode)
						?.name,
				};
			}
			case PAGE_TYPE.SUB_CATEGORY: {
				const cityCode =
					state?.city?.currentCityCode || GLOBAL_CITY_CODE;
				return {
					subCategoryId: id,
					subCategoryName: getSubCategoriesInfoById(
						state,
						id,
						cityCode,
					)?.name,
				};
			}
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
		const { store } = this.props;
		const pageSpecificProperties = this.getPageSpecificProperties(
			state ?? store.getState(),
		);
		const { country, displayName: cityDisplayName } =
			citiesMap[currentCityCode] ?? {};
		const { currency, code: countryCode, displayName } = country ?? {};

		const countryName = getCountryName(countryCode);

		const {
			// @ts-expect-error TS(2339): Property 'location' does not exist on type 'Readon... Remove this comment to see the full error message
			location: { query, asPath },
			// @ts-expect-error TS(2339): Property 'host' does not exist on type 'Readonly<A... Remove this comment to see the full error message
			host,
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
			hsId: cookies?.[COOKIE.SANDBOX_ID],
			host,
			path: asPath,
			currentCity: currentCityCode,
			cityDisplayName,
			currentPageType: currentPage,
			currentLanguage: lang ? lang.toUpperCase() : 'EN',
			pageId: (query && id) || null,
			lastVisitedCollectionId: getLastVisitedCollectionId(),
			lastVisitedCollectionName: getLastVisitedCollectionName(),
			currencyCode: currencyCode ?? defaultCityCurrencyCode,
			countryName,
			countryDisplayName: displayName,
			experimentId: cookies?.[COOKIE.EXPERIMENT_ID],
			...pageSpecificProperties,
		});
	};

	selfRef = createRef();

	setShowTimerPopUp = (value: any) => {
		this.setState({
			showTimerPopUp: value,
		});
	};

	setPaddingForMainContainer = () => {
		if (isServerfromEnvUtils()) {
			return;
		}
		const elem = this.selfRef.current;
		const mobileHeaderHeight = getHeightForContainerInPixels(
			getNodeFromClassName('mobile-header'),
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
			currentPage,
			Component,
			pageProps,
			store,
			deviceType,
			location,
			cookies,
			host,
			statusCode,
			isBot,
			err,
			zStore,
		} = this.props as Record<string, any>;
		const hasError = statusCode !== undefined && statusCode >= 400;
		const {
			showTimerPopUp,
			pageLoaded,
			hsidReady,
			showCookieBanner,
			showVerificationLoader,
		} = this.state;

		const { query } = location;
		const { lang = 'en' } = query;
		const isHelpPage = doesCurrentRouteIncludeString('/help', location);
		const isConfirmationPage = doesCurrentRouteIncludeString(
			'/confirmation',
			location,
		);
		const isManageBookingPage = doesCurrentRouteIncludeString(
			'/manage-booking',
			location,
		);
		const isAppTicketsPage = doesCurrentRouteIncludeString(
			'/apps',
			location,
		);
		const isVoucherPage = doesCurrentRouteIncludeString(
			'/voucher',
			location,
		);
		const isPrivacyPolicyPage = doesCurrentRouteIncludeString(
			'/privacy-policy',
			location,
		);
		const isRescheduleFlow = doesCurrentRouteIncludeString(
			'/choose-alternative/',
			location,
		);

		const isHomePage = isHomePageUrl(location.pathname);

		const isSupplyPartnerPage = doesCurrentRouteIncludeString(
			'supply-partner',
			location,
		);
		const isBiLinkGeneratorPage = doesCurrentRouteIncludeString(
			'bilink-generator',
			location,
		);
		const isFeedbackPage = doesCurrentRouteIncludeString(
			'/feedback',
			location,
		);
		const isGuaranteePage = doesCurrentRouteIncludeString(
			'/guarantee',
			location,
		);
		const isPaymentProofPage = doesCurrentRouteIncludeString(
			'/payment/payment-proof',
			location,
		);

		// Prevent server-side rendering of confirmation page
		const isConfirmationPageOnServer =
			isConfirmationPage && typeof window === 'undefined';

		// Hide header/footer/main during animation on client-side
		// Animation is running when _pv_state !== '1' (or not present)
		const isConfirmationPageDuringAnimation =
			isConfirmationPage &&
			typeof window !== 'undefined' &&
			query?._pv_state !== '1';

		const shouldHideConfirmationPageContent =
			isConfirmationPageOnServer || isConfirmationPageDuringAnimation;

		// to hide footer
		const hideCommonFooter =
			isVoucherPage ||
			isPaymentProofPage ||
			shouldHideConfirmationPageContent;

		const hideWhyHeadoutStrip = isAppTicketsPage || isGuaranteePage;

		// to hide Header
		const hideCommonHeader =
			isVoucherPage ||
			isFeedbackPage ||
			shouldHideConfirmationPageContent;

		const isDev = isDevelopmentEnvironment();

		const shouldShowCookieBanner =
			showCookieBanner && !isPrivacyPolicyPage && !isBiLinkGeneratorPage;

		const isZendeskChatEnabled =
			!isSupplyPartnerPage &&
			!isHelpPage &&
			!isManageBookingPage &&
			!isConfirmationPage &&
			!isAppTicketsPage &&
			!shouldShowCookieBanner;

		const headerClassDesktop = classNames({
			'content-main': !isRescheduleFlow && !isPaymentProofPage,
		});
		const headerClassMobile = classNames({
			'content-main': !isHomePage && !isRescheduleFlow,
			'no-padding': true,
			'bg-white': isHelpPage,
		});

		const mainContentClass = cx(
			PlatformUtils.isDesktop() ? headerClassDesktop : headerClassMobile,
			mainContentStyles({
				isVisible: Boolean(
					!hasError && pageLoaded && !showVerificationLoader,
				),
				hasError: hasError,
			}),
		);

		return (
			<StyleSheetManager
				stylisPlugins={this.rtlPlugin ? [this.rtlPlugin] : []}
			>
				<QueryClientProvider client={queryClient}>
					<Provider store={store}>
						<ZustandProvider initState={zStore}>
							<ToastProvider>
								<ExperimentProvider>
									{this.getLanguageBasedGlobalStyling(lang)}
									<AccessibilityGlobalStyle />
									<GlobalFocusStyle />
									<AquaGlobalStyleObject />
									<Analytics host={host} />
									<ProductCardProvider>
										<Conditional if={hsidReady}>
											<SiftAnalytics cookies={cookies} />
										</Conditional>
										<Conditional if={!isSignedIn(cookies)}>
											<GoogleOneTapSignin />
										</Conditional>
										{/*
											Loader Overlays - Always rendered but visibility controlled via CSS.
											This prevents flicker by avoiding mount/unmount delays during route changes.
											Both loaders stay in the DOM and only their visibility changes.
										*/}
										<VerificationLoaderOverlay
											isVisible={
												showVerificationLoader &&
												!pageLoaded
											}
										/>
										<BrandLoaderOverlay
											isVisible={
												!showVerificationLoader &&
												!pageLoaded
											}
										/>
										<NotificationToast />
										<ConditionalBiLinkBanner
											showBiLinkBanner={
												!isBiLinkGeneratorPage &&
												pageLoaded &&
												!shouldHideConfirmationPageContent
											}
											location={location}
											setShowTimerPopUp={
												this.setShowTimerPopUp
											}
										/>
										<Conditional
											if={pageLoaded && !hideCommonHeader}
										>
											<CommonHeader
												currentPage={currentPage}
											/>
										</Conditional>

										<ZendeskChat
											isBot={isBot}
											location={location}
											isZendeskChatEnabled={
												isZendeskChatEnabled
											}
										/>

										<main
											key='content-main'
											className={mainContentClass}
											// @ts-expect-error TS(2322): Type 'RefObject<unknown>' is not assignable to typ... Remove this comment to see the full error message
											ref={this.selfRef}
										>
											{!isConfirmationPageOnServer &&
												!hasError && (
													<Component
														{...pageProps}
														deviceType={deviceType}
													/>
												)}
										</main>
										<Conditional if={hasError}>
											<Error
												statusCode={statusCode}
												location={location}
												query={location?.query}
												err={err}
											/>
										</Conditional>

										<Conditional
											if={!isBiLinkGeneratorPage}
										>
											<BiLinkPopup
												showTimerPopUp={showTimerPopUp}
												setShowTimerPopUp={
													this.setShowTimerPopUp
												}
											/>
										</Conditional>

										<HasOffers key='has-offers' />

										<Conditional
											if={
												pageLoaded &&
												!hideCommonFooter &&
												!hasError
											}
										>
											<Conditional
												if={!hideWhyHeadoutStrip}
											>
												<WhyHeadoutStrip key='whyHeadoutStrip' />
											</Conditional>
											<Footer />
										</Conditional>
										<ServiceWorker key='service-worker' />
										<LoginModal location={location} />
									</ProductCardProvider>
									<Conditional
										if={typeof window !== 'undefined'}
									>
										<HeadoutSessionIdSetterComponent />
									</Conditional>
									<div id='modal-root' />
									<Clarity />
									<Conditional if={!isDev}>
										<ConsentBanner
											isPageLoaded={pageLoaded}
										/>
									</Conditional>
									<PerformanceMonitor />
								</ExperimentProvider>
							</ToastProvider>
						</ZustandProvider>
					</Provider>
				</QueryClientProvider>
			</StyleSheetManager>
		);
	}
}

const AppElements = (props: any) => {
	const { query, pathname, asPath } = useRouter();
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	return <AppElementsClass {...props} location={location} />;
};
AppElements.getInitialProps = async ({ Component, ctx }: any) => {
	const { query, store, req, res, pathname, asPath } = ctx;
	const isServer = !!req;
	const tracer = isServer ? require('dd-trace') : null;
	const activeSpan = tracer?.scope()?.active();
	const parentSpan = tracer
		? tracer.startSpan(
				'_app_getInitialProps',
				activeSpan ? { childOf: activeSpan } : {},
		  )
		: null;

	try {
		const userAgent = req ? req.headers['user-agent'] : navigator.userAgent;
		const isUABot = req
			? req.headers['x-bot'] === 'true'
			: PlatformUtils.isBot(userAgent);
		const cookies = req ? cookie.get(ctx) : cookie.get();
		const { cookieBanner } = query;
		const location = getLocationObjectFromRouter(query, pathname, asPath);
		const cookieLang = cookies?.[COOKIE.CONTENT_LANG];
		const paramLang = query.lang;
		const isRewriteFallbackLang = query.isRWFallbackLang;
		const languageFromUrl = getLanguageFromUrl(location);
		const cookieHSID = cookies?.[COOKIE.SANDBOX_ID];
		const { host } = req ? req.headers : window.location;
		const zStore = createZStore();

		if (cookieHSID) {
			store.dispatch(setSandboxID({ hsid: cookieHSID }));
		}

		if (query?.amp) {
			return redirectTo(res, location.asPath.replace('?amp=1', ''), 301);
		}

		// TTD Promo Handler
		const ttdProductId = query?.product_id;
		if (ttdProductId) {
			const activeTTDTgid =
				pathname.includes('/tour') || pathname.includes('/collection')
					? ttdProductId || query?.id
					: null;
			const ttdTgidCookie = cookies[COOKIE.TTD_TGIDS];
			const currentTgids = ttdTgidCookie ? ttdTgidCookie.split(',') : [];
			let updatedTgids = [...currentTgids];

			if (activeTTDTgid) {
				const isTgidAlreadyPresent =
					currentTgids.includes(activeTTDTgid);
				// If tgid is already present, move it to the end of the array to maintain the order
				updatedTgids = isTgidAlreadyPresent
					? [
							...currentTgids.filter(
								tgid => tgid !== activeTTDTgid,
							),
							activeTTDTgid,
					  ]
					: [...currentTgids, activeTTDTgid];
				setCookie(ctx, COOKIE.TTD_TGIDS, updatedTgids.join(','), {
					expires: new Date(Date.now() + TIME.IN_DAYS * 30),
					path: '/',
				});
			}
			cookies[COOKIE.TTD_TGIDS] = updatedTgids.join(',');
		}
		if (cookies[COOKIE.TTD_TGIDS]) {
			const ttdTgidCookie = cookies[COOKIE.TTD_TGIDS];
			const tgids = ttdTgidCookie ? ttdTgidCookie.split(',') : [];
			store.dispatch(setPromoDetails({ ttd: { tourGroupIds: tgids } }));
		}

		if (location.asPath.includes(`/audio-guide/deeplink`)) {
			return redirectTo(res, `/audio-guide`, 301);
		}
		let localizedStrings = null;
		// lang set in url slug takes precedence over cookie value
		// as cookie gets set *after* the user has manually changed language
		// which happens via url slug
		const lang = getFirstValidLocale([paramLang, cookieLang, 'en']);

		const assignLocalizationLabels = async (spanParent?: any) => {
			const localizationSpan =
				spanParent || parentSpan
					? tracer.startSpan('fetch_localization_labels', {
							childOf: spanParent || parentSpan,
					  })
					: null;
			localizedStrings = await getLocalizationLabels({
				lang: ACTIVE_LANGUAGE_CODES.includes(lang) ? lang : 'en',
			});
			localizationSpan?.finish();
		};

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
				// causing problems in dummy voucher so added an exception below
				if (
					paramLang === 'en' &&
					!location.pathname.includes('/voucher')
				) {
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
					`/${cookieLang}${location.asPath.replace(
						`/${paramLang}`,
						'',
					)}`,
				);
			} else {
				// show 404 if paramLang is invalid.
				if (!ACTIVE_LANGUAGE_CODES.includes(paramLang)) {
					await Promise.all([
						store.dispatch(getDomainConfig(`https://${host}`)),
						assignLocalizationLabels(),
					]);

					return {
						...renderError(res, 404, 'Invalid language code'),
						localizedStrings,
					};
				}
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
			if (
				!BOOKING_FLOW_TOP_LEVEL_ROUTES.some(route =>
					pathname?.includes(`/${route}/`),
				) &&
				!TGID_INDEPENDENT_BOOKING_FLOW_STAGES.some(route =>
					pathname?.includes(`/${route}`),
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
			const cookieInitSpan = parentSpan
				? tracer.startSpan('init_cookies', { childOf: parentSpan })
				: null;
			try {
				await initCookies(req, res, ctx);
			} catch (e) {
				//
			}
			cookieInitSpan?.finish();

			const currencyFromUrl = getCurrencyFromUrl(location);
			const cookieCurrency = cookies[COOKIE.CURRENT_CURRENCY];
			const countryCode =
				req.headers[HEADER.CLOUDFRONT_COUNTRY_CODE] ||
				query.countryCode;

			const headerChannel =
				req.headers[CUSTOM_HEADER.CHANNEL] || query['channel'];
			let cookieChannel = cookies[COOKIE.CURRENT_CHANNEL];

			if (headerChannel && cookieChannel !== headerChannel) {
				setCookie(ctx, COOKIE.CURRENT_CHANNEL, headerChannel, {
					expires: new Date(Date.now() + TIME.IN_DAYS * 30),
					path: '/',
					domain: getNakedDomain(host),
				});
				cookieChannel = headerChannel;
			}

			if (countryCode) {
				const cookieCountry = cookies[COOKIE.COUNTRY_CODE];
				if (cookieCountry !== countryCode) {
					setCookie(ctx, COOKIE.COUNTRY_CODE, countryCode);
				}
				// Store CloudFront country code in Redux
				store.dispatch(setCloudFrontCountry(countryCode));
			}

			// Set the correct user-agent/platform on the server. For PlatformUtils.isDesktop() to work correctly
			const deviceType = PlatformUtils.cdnDetectDevice(req);

			const parallelFetchesSpan = parentSpan
				? tracer.startSpan(
						'parallel_api_fetches_and_localization_label_init',
						{ childOf: parentSpan },
				  )
				: null;
			await Promise.all([
				store.dispatch(getDomainConfig(`https://${host}`)),
				store.dispatch(fetchGuestCount()),
				store.dispatch(fetchCities(parallelFetchesSpan?.context())),
				store.dispatch(
					fetchCurrencies({
						cookieCurrency,
						countryCode,
						currencyFromUrl,
						skipLocationBased: isUABot,
						spanContext: parallelFetchesSpan?.context(),
					}),
				),
				store.dispatch(fetchLanguages()),
				assignLocalizationLabels(parallelFetchesSpan),
			]);
			parallelFetchesSpan?.finish();

			const languages = getLanguages(store.getState());
			const experiments: Record<string, EXPERIMENT_VARIANTS> =
				getAndSetExperimentsFromHeaders({
					headers: req.headers,
					dispatch: store.dispatch,
				});
			const browserLangDetectionExperimentVariant =
				experiments[EXPERIMENT_NAMES.BROWSER_LANG_DETECTION_EXPERIMENT];
			const affiliateCode = query[QUERY_PARAM.AFFILIATE_CODE];
			const eligibleForBrowserLangDetection =
				browserLangDetectionExperimentVariant === VARIANTS.TREATMENT &&
				!isUABot &&
				!(paramLang && !isRewriteFallbackLang) &&
				!cookieLang &&
				!affiliateCode;
			const acceptLanguageHeader = req.headers[HEADER.ACCEPT_LANGUAGE];
			if (acceptLanguageHeader && eligibleForBrowserLangDetection) {
				const supportedLang = getSupportedLangFromAcceptLanguageHeader(
					acceptLanguageHeader,
					languages,
				);
				const excludedLanguages =
					deviceType === DEVICE_TYPE.DESKTOP
						? BROWSER_LANG_DETECTION_EXCLUDED_LANGUAGES_DWEB
						: BROWSER_LANG_DETECTION_EXCLUDED_LANGUAGES_MWEB;
				const shouldRedirectToSupportedLang =
					supportedLang &&
					supportedLang !== DEFAULT_LANG &&
					!location?.asPath?.includes?.(`/${supportedLang}/`) &&
					!excludedLanguages.includes(supportedLang);

				if (shouldRedirectToSupportedLang) {
					store.dispatch(
						changeLanguage({
							code: supportedLang,
							context: ctx,
						}),
					);
					return redirectTo(
						res,
						`/${supportedLang}${location.asPath}`,
					);
				}
			}

			const currencyCodesList = getCurrencyCodesList(store.getState());
			const currencyCode =
				(currencyCodesList.includes(currencyFromUrl) &&
					currencyFromUrl) ||
				cookieCurrency;

			if (currencyCodesList.includes(currencyCode)) {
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
					deviceType,
					countryCode,
					isUABot,
					channel: cookieChannel,
				}),
			);
		}

		const promiseList = [];

		if (!localizedStrings) {
			promiseList.push(assignLocalizationLabels());
		}
		if (!isServer) {
			promiseList.push(store.dispatch(fetchCities()));
		}

		await Promise.all(promiseList);

		const componentPropsSpan = parentSpan
			? tracer.startSpan('component_getInitialProps', {
					childOf: parentSpan,
			  })
			: null;
		const pageProps = Component.getInitialProps
			? await Component.getInitialProps({
					...ctx,
					localizedStrings,
					isBot: isUABot,
					zStore,
					spanContext: componentPropsSpan?.context(),
			  })
			: {};
		componentPropsSpan?.finish();

		const state = store.getState();
		const currentPage = getCurrentPage(state);

		// Trimming cities on server for all pages except cities sitemap
		if (isServer && currentPage !== PAGE_TYPE.CITIES_SITEMAP) {
			const trimCitiesSpan = parentSpan
				? tracer.startSpan('trim_cities_array', { childOf: parentSpan })
				: null;
			const retainCities = [
				PAGE_TYPE.HOME,
				PAGE_TYPE.ACCOUNT,
				PAGE_TYPE.ERROR,
			].some(page => page === currentPage);
			store.dispatch(
				trimCities({
					retainCityCount: retainCities ? 30 : 0,
				}),
			);
			trimCitiesSpan?.finish();
		}

		const url = req ? req.url : window?.location.href;
		const pageStatusCode = res ? res.statusCode : null;
		const APIServerStatus = getAPIServerError(state);
		const APIServerStatusCode = APIServerStatus.statusCode;
		const statusCode = getEffectiveStatusCode(
			pageStatusCode,
			APIServerStatusCode,
		);

		await store.dispatch(setServerPageStatus(url, pageStatusCode));

		// Set response status code if it's an error
		if (res && statusCode >= 400) {
			res.statusCode = statusCode;
		}
		// Change to error page if status code indicates an error
		if (statusCode >= 400) {
			store.dispatch(changePage(PAGE_TYPE.ERROR));
		}

		const pagePropsTransformSpan = parentSpan
			? tracer.startSpan('transform_page_props', { childOf: parentSpan })
			: null;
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

		const experiments = pageProps?.experiments ?? [];

		initGlobalLocale({ lang, cookies });
		pagePropsTransformSpan?.finish();

		const affiliateRedirectSpan = parentSpan
			? tracer.startSpan('affiliate_redirect_check', {
					childOf: parentSpan,
			  })
			: null;
		//Redirects for evanevans.headout.com and other affiliate specific sub-domains
		const whitelistedCategoryUrl = getWhitelistedCategoryUrl({ host });
		if (whitelistedCategoryUrl) {
			switch (currentPage) {
				case PAGE_TYPE.EXPERIENCE:
					const { primaryCollection } =
						getProduct(state, query?.id) ?? {};
					if (primaryCollection?.id !== LTD_COLLECTION_ID) {
						affiliateRedirectSpan?.finish();
						return redirectTo(res, whitelistedCategoryUrl, 301);
					}
					break;
				case PAGE_TYPE.COLLECTION:
					if (Number(query?.id) !== LTD_COLLECTION_ID) {
						affiliateRedirectSpan?.finish();
						return redirectTo(res, whitelistedCategoryUrl, 301);
					}
					break;
				case PAGE_TYPE.CITY:
				case PAGE_TYPE.HOME:
				case PAGE_TYPE.CATEGORY:
				case PAGE_TYPE.SUB_CATEGORY:
					affiliateRedirectSpan?.finish();
					return redirectTo(res, whitelistedCategoryUrl, 301);
			}
		}
		affiliateRedirectSpan?.finish();

		const zStoreFilterSpan = parentSpan
			? tracer.startSpan('filter_zustand_store_state', {
					childOf: parentSpan,
			  })
			: null;
		const zStoreState = Object.fromEntries(
			Object.entries(zStore.getState()).filter(
				([_, v]) => typeof v !== 'function',
			),
		);
		zStoreFilterSpan?.finish();

		return {
			lang,
			pageProps: transformedPageProps,
			cookies,
			currentPage,
			isServer,
			location,
			statusCode,
			host,
			localizedStrings,
			isBot: isUABot,
			isCookieBannerShown: cookieBanner !== 'false',
			err: ctx.err,
			experiments,
			zStore: zStoreState,
		};
	} finally {
		parentSpan?.finish();
	}
};

export default withRedux(configureStore)(AppElements);
