import type { ComponentType } from 'react';
import {
	startTransition,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from 'react';
import { Provider } from 'react-redux';
import dynamic from 'next/dynamic';
import AppRouter, { useRouter } from 'next/router';
import { NextIntlClientProvider } from 'next-intl';
import { QueryClientProvider } from '@tanstack/react-query';
import Cookies from 'js-cookie';
import type { TAppElementsProps, TAppLocation } from 'src/types/app/types';
/* eslint-disable-next-line no-restricted-imports */
import { StyleSheetManager } from 'styled-components';
import type { TStoreState } from 'Zustand/type';
import { ZustandProvider } from 'Zustand/ZustandProvider';

import { ToastProvider } from '@headout/eevee';

import { initializeClarity } from 'Server/initializeTrackingScripts';

import ExperimentProvider from 'HOC/experimentProvider';

import CommonHeader from 'Containers/common/commonHeader';

import Analytics from 'Components/common/analytics';
import Conditional from 'Components/common/conditional';
import { HIDE_COOKIE_BANNER_KEY } from 'Components/common/cookieBanner';
import HasOffers from 'Components/common/hasOffers';
import HSIDProvider from 'Components/common/hsidProvider';
import {
	BrandLoaderOverlay,
	VerificationLoaderOverlay,
} from 'Components/common/loaderOverlay';
import ServiceWorker from 'Components/common/serviceWorker';

import { ProductCardProvider } from 'Contexts/productCardContext';
import { sendVariableToDataLayer, trackEvent } from 'Utils/analytics';
import { setCustomDimensionFn } from 'Utils/app/analytics';
import { APP_DURATION_MS } from 'Utils/app/constants';
import { trackUKExtraChargeExperiment } from 'Utils/app/experiments';
import { getLanguageBasedGlobalStyling } from 'Utils/app/globalStyling';
import { getMainContentClass, getPageChromeState } from 'Utils/app/layout';
import { initClarityProjectId } from 'Utils/clarityUtils';
import { setCurrencyCookie } from 'Utils/cookieUtils';
import {
	initializeCoralogixRum,
	sendCoralogixLog,
	sendException,
	setCoralogixClientContext,
} from 'Utils/coralogix/log';
import { scheduleIdleTask } from 'Utils/deferUtils';
import {
	isDevelopmentEnvironment,
	isProductionEnvironment,
} from 'Utils/envUtils';
import {
	getActiveLanguageCodeFromPathname,
	initGlobalLocale,
} from 'Utils/localizationUtils';
import { read, write } from 'Utils/localStorageUtils';
import { initializeDynamicViewPorts } from 'Utils/polyfills/dynamicViewPort';
import { queryClient } from 'Utils/queryClient';
import {
	getCurrentLanguageCode,
	getCurrentPage,
	getDeviceType,
	getHost as getHostFromState,
	isBot as isBotFromState,
} from 'Utils/stateUtils';
import {
	getLocationObjectFromRouter,
	getNakedDomain,
	getQueryObject,
	removeMultiplePageQueries,
	saveAffiliateParamsToCookies,
	shouldShowVerificationLoader,
} from 'Utils/urlUtils';
import { isSignedIn } from 'Utils/userUtils';
import { resolveRuntimeIntlConfig } from 'I18n/resolveRuntimeIntlConfig';

import { setStoreReference, wrapper } from 'Store/configureStore';
import { fetchUserDetails } from 'Thunks/user';
import { fetchUserGeoLocation } from 'Thunks/userGeoLocation';
import { setSandboxID } from 'Actions/user';
import { getExperiments } from 'Reducers/experiments';
import type { TAppDispatch } from 'ReduxTypes/rootState';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	COOKIE,
	DEVICE_TYPE,
	LOG_CATEGORIES,
	LOG_LEVELS,
	LOGIN_EVENT,
	LOGIN_OPTION,
	QUERY_PARAM,
	RTL_LANGUAGE_CODES,
} from 'Constants/constants';

import { AccessibilityGlobalStyle } from 'Static/globalStyles/accessibility';
import { GlobalFocusStyle } from 'Static/globalStyles/focus';

import '../styles/globals.css';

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
const RtlStyleSheetManager = dynamic(
	() =>
		import(
			/* webpackChunkName: 'RtlStyleSheetManager' */ 'Components/common/rtlStyleSheetManager'
		),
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

const WhyHeadoutStrip = dynamic(
	() =>
		import(
			/* webpackChunkName: 'WhyHeadoutStrip' */ 'Components/desktop/whyHeadoutStrip'
		),
);

const Footer = dynamic(
	() => import(/* webpackChunkName: 'Footer' */ 'Containers/common/footer'),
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
		// Clarity is observability-only — no value in the first paint window.
		// Defer to idle so its script-injection IIFE doesn't sit on the
		// hydration task.
		const cancel = scheduleIdleTask(() => {
			let clarityProjectId = Cookies.get(COOKIE.CLARITY_PROJECT_ID);
			if (!clarityProjectId?.length) {
				clarityProjectId = initClarityProjectId();
			}

			if (isProductionEnvironment()) {
				initializeClarity(clarityProjectId);
			}
		}, 2000);

		return cancel;
	}, []);

	return null;
};

const EMPTY_ZSTORE_SEED: Partial<TStoreState> = {};
const DEFAULT_INTL_TIME_ZONE = 'UTC';

const AppElements = (props: TAppElementsProps) => {
	const { Component, pageProps, store, err } = props;
	const router = useRouter();
	const { query: routerQuery, pathname, asPath, isReady, replace } = router;
	// Next.js often provides `router.query === {}` on the client's first hydration pass
	// while SSR had full dynamic params. Merge GSSP `initialQuery` so location building
	// and fallbacks match the server HTML for non-English routes.
	const query = useMemo(() => {
		let merged: Record<string, any>;
		const seed = pageProps?.initialQuery;
		if (seed && typeof seed === 'object' && !Array.isArray(seed)) {
			merged = { ...seed, ...routerQuery } as Record<string, any>;
		} else {
			merged = routerQuery as Record<string, any>;
		}

		const pathOnly = (asPath ?? '').split('?')[0] ?? '';
		const pathLang = getActiveLanguageCodeFromPathname(pathOnly);
		if (!pathLang) {
			return merged;
		}

		const rawLang = merged.lang;
		const hasUsableLang =
			(typeof rawLang === 'string' && rawLang.length > 0) ||
			(Array.isArray(rawLang) && Boolean(rawLang[0]));

		if (!hasUsableLang) {
			return { ...merged, lang: pathLang };
		}

		const mergedLangStr =
			typeof rawLang === 'string'
				? rawLang.toLowerCase()
				: Array.isArray(rawLang)
				? rawLang[0]?.toLowerCase()
				: undefined;

		if (mergedLangStr && mergedLangStr !== pathLang) {
			return { ...merged, lang: pathLang };
		}

		return merged;
	}, [pageProps?.initialQuery, routerQuery, asPath]);
	const routerLang =
		typeof query.lang === 'string'
			? query.lang
			: Array.isArray(query.lang)
			? query.lang[0]
			: undefined;

	useEffect(() => {
		if (!isReady) return;

		const pathOnly = (asPath ?? '').split('?')[0] ?? '';
		const pathLang = getActiveLanguageCodeFromPathname(pathOnly);
		if (!pathLang) return;

		const raw = routerQuery.lang;
		const queryLang =
			typeof raw === 'string'
				? raw.toLowerCase()
				: Array.isArray(raw)
				? raw[0]?.toLowerCase()
				: undefined;

		if (queryLang === pathLang) return;

		void replace(
			{ pathname, query: { ...routerQuery, lang: pathLang } },
			asPath,
			{ shallow: true },
		);
	}, [isReady, pathname, asPath, replace, routerQuery]);

	// Common fields come from pageProps (set by getAppCommonPageProps in each GSSP).
	// Fall back to Redux store selectors for pages that don't supply them.
	const zStore: Partial<TStoreState> = pageProps?.zStore ?? EMPTY_ZSTORE_SEED;
	const runtimeMessageCacheRef = useRef<
		Record<string, NonNullable<typeof pageProps.messages>>
	>({});

	const pageMessagesProp = pageProps?.messages;
	const pageLangProp = pageProps?.lang;
	const storeLang = getCurrentLanguageCode(store.getState());
	const { lang, messages } = useMemo(
		() =>
			resolveRuntimeIntlConfig({
				pageMessages: pageMessagesProp,
				pageLang: pageLangProp,
				routerLang,
				storeLang,
				messageCache: runtimeMessageCacheRef.current,
			}),
		[pageMessagesProp, pageLangProp, routerLang, storeLang],
	);
	const deviceType: string =
		pageProps?.deviceType ?? getDeviceType(store.getState());
	const isBot: boolean =
		pageProps?.isBot ?? isBotFromState(store.getState()) ?? false;
	const host: string =
		pageProps?.host ??
		(typeof window !== 'undefined'
			? window.location.host
			: getHostFromState(store.getState()) ?? '');
	const isCookieBannerShown: boolean = pageProps?.isCookieBannerShown ?? true;
	const clientCookies: Record<string, string> =
		pageProps?.clientCookies ?? {};
	const cookies = clientCookies;
	const currentPage: string = getCurrentPage(store.getState());
	const statusCode: number | undefined = pageProps?.statusCode;

	const location = useMemo<TAppLocation>(
		() => ({
			...getLocationObjectFromRouter(
				query as Record<string, any>,
				pathname,
				asPath,
			),
			route: pathname,
			basePath: '',
			isLocaleDomain: false,
		}),
		[query, pathname, asPath],
	);

	const isDesktop = deviceType === DEVICE_TYPE.DESKTOP;
	const dispatch = store.dispatch as TAppDispatch;
	const PageComponent = Component as ComponentType<Record<string, unknown>>;

	const [showTimerPopUp, setShowTimerPopUp] = useState(false);
	const [pageLoaded, setPageLoaded] = useState(true);
	const [hsidReady, setHsidReady] = useState(
		() => !!cookies?.[COOKIE.SANDBOX_ID] || isBot,
	);
	const [showCookieBanner, setShowCookieBanner] = useState(false);
	const [showVerificationLoader, setShowVerificationLoader] = useState(false);
	const [
		shouldLoadDeferredClientWidgets,
		setShouldLoadDeferredClientWidgets,
	] = useState(false);
	// Gates lightweight post-hydration work that should not run during SSR.
	const [isHydrated, setIsHydrated] = useState(false);

	const appMountTime = useRef(Date.now());
	const selfRef = useRef<HTMLElement>(null);
	const hasHandledInitialLangEffect = useRef(false);
	const analyticsZState = useMemo(
		() => ({
			cities: zStore.cities ?? {},
			currentCityCode: zStore.currentCityCode ?? null,
		}),
		[zStore.cities, zStore.currentCityCode],
	);
	const customDimensionProps = useMemo(
		() => ({ host, cookies, deviceType }),
		[host, cookies, deviceType],
	);
	const customDimensionPropsRef = useRef(customDimensionProps);
	const locationRef = useRef(location);
	const analyticsZStateRef = useRef(analyticsZState);
	// Updated every render so the global error handler — registered once at
	// mount with a stable reference — always reads the latest host/asPath.
	const errorContextRef = useRef({ host, asPath });

	useEffect(() => {
		customDimensionPropsRef.current = customDimensionProps;
		locationRef.current = location;
		analyticsZStateRef.current = analyticsZState;
		errorContextRef.current = { host, asPath };
	}, [analyticsZState, asPath, customDimensionProps, host, location]);

	// Stable reference: registered once in the mount effect and never re-bound.
	// Reads host/asPath from errorContextRef so post-navigation errors log the
	// correct path instead of the mount-time closure values.
	const globalErrorHandler = useCallback((err: ErrorEvent) => {
		const { host: currentHost, asPath: currentPath } =
			errorContextRef.current;

		const isGTMScriptError =
			err?.message?.includes('googletagmanager') ||
			err?.error?.stack?.includes('googletagmanager');

		const isExternalScriptError =
			err?.filename &&
			err?.filename !== '' &&
			!err?.filename?.includes(currentHost);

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
			Domain: currentHost,
			Path: currentPath,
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
	}, []);

	const onHSIDReady = useCallback(
		({ hsid }: { hsid: string | null }) => {
			const hsidResolutionTime = Date.now() - appMountTime.current;
			sendVariableToDataLayer({
				name: ANALYTICS_PROPERTIES.HSID_LOAD_TIME,
				value: hsidResolutionTime,
			});

			if (hsid) {
				setCustomDimensionFn(
					customDimensionPropsRef.current,
					store,
					locationRef.current,
					null,
					analyticsZStateRef.current,
				);
			}
			dispatch(setSandboxID({ hsid }));
			setHsidReady(true);
		},
		[dispatch, store],
	);

	const setRouteLoadingState = useCallback(
		({
			pageLoaded: nextPageLoaded,
			showVerificationLoader: nextShowVerificationLoader,
		}: {
			pageLoaded: boolean;
			showVerificationLoader: boolean;
		}) => {
			startTransition(() => {
				setShowVerificationLoader(nextShowVerificationLoader);
				setPageLoaded(nextPageLoaded);
			});
		},
		[],
	);

	const routeStartHandler = useCallback(
		(_url: string, { shallow }: { shallow: boolean }) => {
			if (!shallow) {
				const previousRoute = window.location.pathname;
				const showVerificationLoaderValue =
					shouldShowVerificationLoader(previousRoute);

				window.scrollTo({
					top: 0,
					left: 0,
					behavior: 'smooth',
				});
				setRouteLoadingState({
					pageLoaded: false,
					showVerificationLoader: showVerificationLoaderValue,
				});
			}
		},
		[setRouteLoadingState],
	);

	const routeStopHandler = useCallback(() => {
		setRouteLoadingState({
			pageLoaded: true,
			showVerificationLoader: false,
		});
		setCustomDimensionFn(
			customDimensionPropsRef.current,
			store,
			locationRef.current,
			null,
			analyticsZStateRef.current,
		);
	}, [store]);

	const routeErrorHandler = useCallback(
		(error: Error & { cancelled?: boolean }) => {
			if (error.cancelled) {
				setRouteLoadingState({
					pageLoaded: true,
					showVerificationLoader: false,
				});
			}
		},
		[setRouteLoadingState],
	);

	useEffect(() => {
		// Tier 1: visual correctness — must run before the re-render that
		// setPageLoaded triggers, otherwise above-the-fold content paints
		// with the wrong viewport (--vh) and fallback locale, deferring FCP.
		const cookiesSnapshot = Cookies.get();
		initializeDynamicViewPorts({ isMobile: !isDesktop });
		initGlobalLocale({ lang, cookies: cookiesSnapshot });
		if (cookiesSnapshot?.currentCurrency)
			setCurrencyCookie(cookiesSnapshot.currentCurrency);
		saveAffiliateParamsToCookies();

		if (cookiesSnapshot[COOKIE.LOGIN_SUCCESS_TRACKER]?.length) {
			trackEvent({
				eventName: LOGIN_EVENT.SUCCESSFUL,
				source: LOGIN_OPTION.EMAIL,
			});
			Cookies.remove(COOKIE.LOGIN_SUCCESS_TRACKER);
		}

		const { hostname } = window.location;
		const nakedDomain = getNakedDomain(hostname);
		const experimentOverride = getQueryObject(window.location)?.[
			COOKIE.EXPERIMENT_OVERRIDE
		];
		if (experimentOverride && typeof experimentOverride === 'string') {
			Cookies.set(COOKIE.EXPERIMENT_OVERRIDE, experimentOverride, {
				domain: nakedDomain,
				path: '/',
				expires: new Date(Date.now() + APP_DURATION_MS.ONE_HOUR),
			});
		}

		// Set analytics custom dimensions synchronously so any child-component
		// useEffect that fires analytics events during the same effect flush
		// sees the correct dimensions instead of undefined/stale values.
		const initialState = store.getState();
		setCustomDimensionFn(
			customDimensionPropsRef.current,
			store,
			locationRef.current,
			initialState,
			analyticsZStateRef.current,
		);

		setShowVerificationLoader(false);
		setPageLoaded(true);

		const listenerController = new AbortController();
		const { signal } = listenerController;

		// Global error capture must be live for the full page lifecycle —
		// register early but in the effect (not render) so it doesn't sit
		// on React's render path.
		window.addEventListener('error', globalErrorHandler, { signal });

		AppRouter.events.on('routeChangeStart', routeStartHandler);
		AppRouter.events.on('routeChangeComplete', routeStopHandler);
		AppRouter.events.on('routeChangeError', routeErrorHandler);

		const pageshowHandler = (event: PageTransitionEvent) => {
			if (event.persisted) {
				setShowVerificationLoader(false);
				setPageLoaded(true);
			}
		};
		const beforeunloadHandler = () => {
			routeStartHandler('', { shallow: false });
		};
		window.addEventListener('pageshow', pageshowHandler, { signal });
		window.addEventListener('beforeunload', beforeunloadHandler, {
			signal,
		});

		// Tier 2: non-visual setup (user fetch, RUM, hydration gate) — yield
		// to browser so hydration task ends before this runs.
		const rafId = requestAnimationFrame(() => {
			initializeCoralogixRum();

			const userAlreadyInStore = initialState?.user?.user?.customerId;

			if (
				!userAlreadyInStore &&
				cookiesSnapshot[COOKIE.IS_SIGNED_IN]?.length
			) {
				dispatch(fetchUserDetails({ cookies: cookiesSnapshot }));
			}

			const cookieHSID = cookiesSnapshot[COOKIE.SANDBOX_ID];
			if (cookieHSID) {
				setCoralogixClientContext({
					hsid: cookieHSID,
					experiments: getExperiments(initialState),
				});
			}

			setIsHydrated(true);
		});

		const cancelDeferredTask = scheduleIdleTask(() => {
			dispatch(fetchUserGeoLocation());
			removeMultiplePageQueries([
				QUERY_PARAM.CURRENCY_CODE,
				QUERY_PARAM.LANGUAGE_CODE,
			]);
			trackUKExtraChargeExperiment(store);

			const refererCollectionId = AppRouter?.query?.refererCollectionId;
			if (refererCollectionId && AppRouter?.query?.id) {
				sendVariableToDataLayer({
					name: ANALYTICS_PROPERTIES.REFERRER_COLLECTION_ID,
					value: Number(refererCollectionId),
				});
			}

			if (isCookieBannerShown) {
				setShowCookieBanner(!read(HIDE_COOKIE_BANNER_KEY, false));
				write(HIDE_COOKIE_BANNER_KEY, true);
			}
		});

		const cancelDeferredClientWidgets = scheduleIdleTask(() => {
			setShouldLoadDeferredClientWidgets(true);
		});

		return () => {
			cancelAnimationFrame(rafId);
			cancelDeferredTask();
			cancelDeferredClientWidgets();
			AppRouter.events.off('routeChangeStart', routeStartHandler);
			AppRouter.events.off('routeChangeComplete', routeStopHandler);
			AppRouter.events.off('routeChangeError', routeErrorHandler);
			listenerController.abort();
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	useEffect(() => {
		if (!hasHandledInitialLangEffect.current) {
			hasHandledInitialLangEffect.current = true;
			return;
		}

		const cookiesSnapshot = Cookies.get();
		initGlobalLocale({ lang, cookies: cookiesSnapshot });
		setCustomDimensionFn(
			customDimensionPropsRef.current,
			store,
			locationRef.current,
			null,
			analyticsZStateRef.current,
		);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [lang]);

	const hasError = statusCode !== undefined && statusCode >= 400;
	const isDev = isDevelopmentEnvironment();
	const pageChrome = useMemo(
		() => getPageChromeState(location, showCookieBanner),
		[location, showCookieBanner],
	);
	const {
		isHomePage,
		isRescheduleFlow,
		isGuaranteePage,
		hideCommonFooter,
		hideWhyHeadoutStrip,
		hideCommonHeader,
		isZendeskChatEnabled,
	} = pageChrome;
	const mainContentClass = getMainContentClass({
		isDesktop,
		isHomePage,
		isRescheduleFlow,
		hasError,
		pageLoaded,
		showVerificationLoader,
	});
	const shouldRenderLoaderOverlays = isHydrated || !pageLoaded;
	const shouldUseRtlStyleSheetManager = RTL_LANGUAGE_CODES.includes(lang);

	const appElements = (
		<QueryClientProvider client={queryClient}>
			<ZustandProvider initState={zStore}>
				<NextIntlClientProvider
					locale={lang}
					messages={messages}
					timeZone={DEFAULT_INTL_TIME_ZONE}
				>
					<ToastProvider>
						<ExperimentProvider>
							{getLanguageBasedGlobalStyling(lang)}
							<AccessibilityGlobalStyle />
							<GlobalFocusStyle />
							<Analytics host={host} />
							<ProductCardProvider>
								<Conditional if={hsidReady}>
									<SiftAnalytics cookies={cookies} />
								</Conditional>
								<Conditional
									if={
										shouldLoadDeferredClientWidgets &&
										!isSignedIn(cookies) &&
										!isGuaranteePage
									}
								>
									<GoogleOneTapSignin />
								</Conditional>
								{/*
									Keep loader overlays out of the SSR/first hydration
									tree when the page is already loaded. Otherwise their
									hidden markup can briefly take layout space before CSS
									hydrates, causing a visible flash on direct loads.
								*/}
								<Conditional if={shouldRenderLoaderOverlays}>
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
								</Conditional>
								<ConditionalBiLinkBanner
									showBiLinkBanner={pageLoaded}
									location={location}
									setShowTimerPopUp={setShowTimerPopUp}
								/>
								<Conditional
									if={pageLoaded && !hideCommonHeader}
								>
									<CommonHeader currentPage={currentPage} />
								</Conditional>
								<Conditional
									if={
										shouldLoadDeferredClientWidgets &&
										isZendeskChatEnabled
									}
								>
									<ZendeskChat
										isBot={isBot}
										location={location}
										isZendeskChatEnabled={
											isZendeskChatEnabled
										}
									/>
								</Conditional>

								<main
									key='content-main'
									className={mainContentClass}
									ref={selfRef}
								>
									{!hasError && (
										<PageComponent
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

								<BiLinkPopup
									showTimerPopUp={showTimerPopUp}
									setShowTimerPopUp={setShowTimerPopUp}
								/>

								<HasOffers key='has-offers' />

								<Conditional
									if={
										pageLoaded &&
										!hideCommonFooter &&
										!hasError
									}
								>
									<Conditional if={!hideWhyHeadoutStrip}>
										<WhyHeadoutStrip key='whyHeadoutStrip' />
									</Conditional>
									<Footer />
								</Conditional>
								<ServiceWorker key='service-worker' />
								<Conditional
									if={shouldLoadDeferredClientWidgets}
								>
									<LoginModal location={location} />
								</Conditional>
							</ProductCardProvider>
							<HSIDProvider onReady={onHSIDReady} />
							<div id='modal-root' />
							<Clarity />
							<Conditional if={!isDev}>
								<ConsentBanner isPageLoaded={pageLoaded} />
							</Conditional>
							<PerformanceMonitor />
						</ExperimentProvider>
					</ToastProvider>
				</NextIntlClientProvider>
			</ZustandProvider>
		</QueryClientProvider>
	);

	return shouldUseRtlStyleSheetManager ? (
		<RtlStyleSheetManager>{appElements}</RtlStyleSheetManager>
	) : (
		<StyleSheetManager>{appElements}</StyleSheetManager>
	);
};

const App = (props: Record<string, any>) => {
	const { store, props: wrappedProps } = wrapper.useWrappedStore(props);

	// Sync the module-level store singleton used by fetchWrapper and coralogix.
	// A ref guard avoids calling this on every re-render while still running
	// synchronously (before any child effects) so consumers always see the
	// current store instance.
	const syncedStoreRef = useRef<typeof store | null>(null);
	if (syncedStoreRef.current !== store) {
		syncedStoreRef.current = store;
		setStoreReference(store);
	}

	return (
		<Provider store={store}>
			<AppElements {...wrappedProps} store={store} />
		</Provider>
	);
};

export default App;
