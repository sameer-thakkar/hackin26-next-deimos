import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { Cookies, withCookies } from 'react-cookie';
import { fetchLanguages } from 'Thunks/language';
import { GoogleTranslate } from 'Components/common/googleTranslate';
import PromotionalPopup from 'Components/desktop/promotionalPopup';
import {
	ACTIVE_LANGUAGE_CODES,
	CUSTOM_DIMENSIONS_KEYS,
	QUERY_PARAM,
} from 'Constants/constants';
import { fetchCities } from 'Thunks/city';
import { fetchCurrencies } from 'Thunks/currency';
import { fetchCategoriesByCityCodeWithDepth } from 'Thunks/category';
import Footer from '../common/footer';
import Header from '../common/header';
import { notFound, redirect } from 'Server/errors';
import Notifications from 'Components/core/common/notify';
import {
	doesCurrentRouteIncludeString,
	getApiString,
	getCurrencyFromUrl,
	getLanguageFromUrl,
	removePageQuery,
} from 'Utils/urlUtils';
import StateUtils from 'Utils/stateUtils';
import embedScript from 'Components/common/embedScript';
import TimerPopup from 'Components/desktop/timerPopup';
import TimerBanner from 'Components/desktop/timerBanner';
import schemaMetaData from 'Constants/schema';
import { pingSession } from 'Thunks/session';
import LiveChat from 'Components/desktop/liveChat';
import SmartLook from 'Components/common/smartLook';
import Vero from 'Components/common/vero';
import HasOffers from 'Components/common/hasOffers';
import ServiceWorker from 'Components/common/serviceWorker';
import WhyHeadoutStrip from 'Components/desktop/whyHeadoutStrip';
import FacebookSDK from 'Components/common/facebookSDK';
import SiftAnalytics from 'Components/common/sift';
import AnalyticsUtils from 'Utils/analyticsUtils';
import EnvUtils from 'Utils/envUtils';
import {
	hasValidCurrencyCode,
	hasValidLanguageCode,
	isBookingFlowPage,
} from 'Utils/bookingFlowUtils';
import Security from 'Server/security';
import Conditional from 'Components/core/common/conditional';
import { changeCurrency } from 'Actions/currency';
import { changeLanguage } from 'Actions/language';
import LoginModal from 'Components/common/loginModal';
import { closeLoginModal } from 'Actions/user';

class AppElements extends React.Component {
	static propTypes = {
		city: PropTypes.object.isRequired,
		currencyCode: PropTypes.string,
		params: PropTypes.object,
		paramLang: PropTypes.string,
		children: PropTypes.object,
		pingSession: PropTypes.func.isRequired,
		changeCurrency: PropTypes.func.isRequired,
		changeLanguage: PropTypes.func.isRequired,
		backendExperimentMap: PropTypes.object,
		currentPage: PropTypes.string,
		location: PropTypes.object,
		user: PropTypes.object,
		isLoginModalOpen: PropTypes.bool,
		closeLoginModal: PropTypes.func.isRequired,
		host: PropTypes.string.isRequired,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
	};

	componentDidMount() {
		this.props.pingSession();
		this.setCustomDimension();
		this.applyAdditionalLanguageSupport();
		this.handleUrlParameters();
	}

	componentDidUpdate() {
		this.setCustomDimension();
	}

	setCustomDimension = () => {
		const {
			user,
			cookies,
			city: { currentCityCode },
			currentPage,
			paramLang,
			params,
		} = this.props;
		AnalyticsUtils.setCustomDimensions({
			isSignedIn: !!user,
			hsId: cookies.get(CUSTOM_DIMENSIONS_KEYS.HSID),
			currentCity: currentCityCode,
			currentPageType: currentPage,
			currentLanguage: paramLang ? paramLang.toUpperCase() : 'EN',
			pageId: (params && params.id) || null,
			lastVisitedCategoryId: AnalyticsUtils.getLastVisitedCategoryId(),
			lastVisitedCategoryName: AnalyticsUtils.getLastVisitedCategoryName(),
		});
	};

	/* Add the chinese font, if it is not present in the users system - zh: chinese simplified */
	applyAdditionalLanguageSupport = () => {
		const { paramLang } = this.props;
		if (
			!EnvUtils.isServer() &&
			(paramLang === 'zh-cn' || paramLang === 'zh-tw')
		) {
			require('Less/common/chinese.less');
			document.body.classList.add('chinese-language-support');
		}
	};

	switchLanguage = () => {
		const {
			location,
			cookies,
			paramLang,
			changeLanguage: onLanguageChange,
		} = this.props;
		const languageFromUrl = getLanguageFromUrl(location);
		if (languageFromUrl) {
			if (hasValidLanguageCode(languageFromUrl, paramLang)) {
				onLanguageChange({ code: languageFromUrl, cookies });
			}
			removePageQuery(QUERY_PARAM.LANGUAGE_CODE);
		}
	};

	switchCurrency = () => {
		const {
			location,
			cookies,
			currencyCode: currentCurrencyCode,
			changeCurrency: onCurrencyChange,
		} = this.props;
		const currencyFromUrl = getCurrencyFromUrl(location);
		if (currencyFromUrl) {
			if (hasValidCurrencyCode(currencyFromUrl, currentCurrencyCode)) {
				onCurrencyChange({ currencyCode: currencyFromUrl, cookies });
			}
			removePageQuery(QUERY_PARAM.CURRENCY_CODE);
		}
	};

	handleUrlParameters = () => {
		this.switchLanguage();
		this.switchCurrency();
	};

	render() {
		// If cookie is null then return null, wait for cookie to be populated and then render.
		const {
			host,
			location,
			paramLang,
			currentPage,
			children,
			city,
			params,
			user,
			isLoginModalOpen,
			closeLoginModal: onLoginModalClose,
		} = this.props;
		const isHelpPage = doesCurrentRouteIncludeString('help', location);
		const headerClass =
			isBookingFlowPage({ currentPage, location }) || isHelpPage
				? ''
				: 'header-spacing';
		return (
			<GoogleTranslate location={location} paramLang={paramLang}>
				<Notifications />
				<Header />
				<Conditional if={!isHelpPage}>
					<LiveChat />
				</Conditional>
				<PromotionalPopup location={location} />
				<div className={`content-main ${headerClass}`}>{children}</div>
				<TimerPopup location={location} city={city} params={params} />
				<FacebookSDK />
				<SiftAnalytics />
				<SmartLook />
				<Vero />
				<HasOffers />
				<WhyHeadoutStrip host={host} location={location} />
				<Footer />
				<ServiceWorker />
				<TimerBanner location={location} city={city} params={params} />
				<LoginModal
					isOpen={isLoginModalOpen}
					onClose={onLoginModalClose}
					user={user}
					location={location}
				/>
			</GoogleTranslate>
		);
	}
}

AppElements.getMetaScript = ({ isServer }) =>
	embedScript({
		id: 'appSchemaMetaData',
		type: 'application/ld+json',
		scriptAsString: JSON.stringify(schemaMetaData),
		isServer,
	});

const getMetaScript = () => AppElements.getMetaScript({ isServer: true });

const mapStateToProps = (state, ownProps) => ({
	city: state.get('city'),
	params: ownProps.params,
	paramLang: ownProps.params.lang,
	location: ownProps.location,
	backendExperimentMap: state.get('experimentVariantMap'),
	currentPage: state.get('page').get('currentPage'),
	currencyCode: StateUtils.getCurrentCurrency(state),
	user: StateUtils.getUser(state),
	isLoginModalOpen: StateUtils.isLoginModalOpen(state),
	host: StateUtils.getHost(state),
});

const mapDispatchToProps = {
	pingSession,
	changeCurrency,
	changeLanguage,
	closeLoginModal,
};

const fetchData = ({ store, params }) => {
	const cityCode =
		getApiString(params.city || '') ||
		StateUtils.getCurrentCityCode(store.getState()) ||
		'';
	return Promise.all([
		cityCode
			? store.dispatch(
					fetchCategoriesByCityCodeWithDepth({
						cityCode,
						depth: 3,
						lang: params.lang,
					}),
			  )
			: null,
		store.dispatch(fetchCities()),
		store.dispatch(fetchCurrencies()),
		store.dispatch(fetchLanguages()),
	]);
};

const handlePageRequest = async ({
	params,
	location,
	cookies: { cookies },
}) => {
	const isCookiesValid = await Security.hasValidCookie(cookies);
	if (!isCookiesValid) {
		return Promise.reject(notFound(`Page not found`));
	}

	const { lang: paramLang } = params;
	if (paramLang && ACTIVE_LANGUAGE_CODES.indexOf(paramLang) < 0) {
		const sanitizedPathname = location.pathname.replace(
			`/${paramLang}/`,
			'/en/',
		);
		return Promise.reject(
			redirect(`${sanitizedPathname}${location.search}`, true),
		);
	}
	return Promise.resolve();
};

const prePush = (pageInfo) => handlePageRequest(pageInfo);

const connectApp = connect(mapStateToProps, mapDispatchToProps);

const App = withCookies(connectApp(AppElements));

App.getMetaScript = getMetaScript;

App.preRender = fetchData;

App.prePush = prePush;

export default App;
