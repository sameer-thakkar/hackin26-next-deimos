import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { Cookies, withCookies } from 'react-cookie';
import { fetchLanguages } from 'Thunks/language';
import { GoogleTranslate } from 'Components/common/googleTranslate';
import HasOffers from 'Components/common/hasOffers';
import {
	ACTIVE_LANGUAGE_CODES,
	CUSTOM_DIMENSIONS_KEYS,
	PAGE_TYPES,
	QUERY_PARAM,
} from 'Constants/constants';
import { notFound, redirect } from 'Server/errors';
import Notifications from 'Components/core/common/notify';
import { fetchCities } from 'Thunks/city';
import { fetchCurrencies } from 'Thunks/currency';
import embedScript from 'Components/common/embedScript';
import TimerPopup from 'Components/mobile/timerPopup';
import schemaMetaData from 'Constants/schema';
import CouponCodeBanner from 'Components/common/couponCodeBanner';
import LiveChat from 'Components/mobile/liveChat';
import SmartLook from 'Components/common/smartLook';
import Vero from 'Components/common/vero';
import ServiceWorker from 'Components/common/serviceWorker';
import { pingSession } from 'Thunks/session';
import FacebookSDK from 'Components/common/facebookSDK';
import SiftAnalytics from 'Components/common/sift';
import {
	doesCurrentRouteIncludesString,
	getCurrencyFromUrl,
	getLanguageFromUrl,
	getSourceFromUrl,
	removePageQuery,
} from 'Utils/urlUtils';
import AnalyticsUtils from 'Utils/analyticsUtils';
import StateUtils from 'Utils/stateUtils';
import TimerBanner from 'Components/mobile/timerBanner';
import EnvUtils from 'Utils/envUtils';
import Gen from 'Utils/gen';
import StickyHeaderFooter from './stickyHeaderFooter';
import Security from 'Server/security';
import Conditional from 'Components/core/common/conditional';
import Footer from 'Containers/common/footer';
import { changeCurrency } from 'Actions/currency';
import { changeLanguage } from 'Actions/language';
import {
	hasValidCurrencyCode,
	hasValidLanguageCode,
} from 'Utils/bookingFlowUtils';
import BreadCrumbs from 'Containers/mobile/breadCrumbs';
import LoginModal from 'Components/common/loginModal';
import { closeLoginModal } from 'Actions/user';

class MobileAppElements extends React.Component {
	static propTypes = {
		city: PropTypes.object.isRequired,
		params: PropTypes.object,
		paramLang: PropTypes.string,
		currencyCode: PropTypes.string,
		children: PropTypes.object,
		pingSession: PropTypes.func.isRequired,
		changeCurrency: PropTypes.func.isRequired,
		changeLanguage: PropTypes.func.isRequired,
		currentPage: PropTypes.string.isRequired,
		booking: PropTypes.object,
		location: PropTypes.object,
		user: PropTypes.object,
		host: PropTypes.string.isRequired,
		isTimerBannerOpen: PropTypes.bool,
		isLoginModalOpen: PropTypes.bool,
		closeLoginModal: PropTypes.func.isRequired,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
	};

	state = {
		showTimerPopUp: false,
	};

	componentDidMount() {
		this.props.pingSession();
		this.setCustomDimension();
		this.handleUrlParameters();
	}

	componentDidUpdate() {
		this.setCustomDimension();
	}

	setShowTimerPopUp = value => {
		this.setState({
			showTimerPopUp: value,
		});
	};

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

	shouldShowStickyHeaderFooter = () =>
		getSourceFromUrl(this.props.location) !== 'ios_app' &&
		getSourceFromUrl(this.props.location) !== 'android_app';

	shouldShowBreadcrumbs = () =>
		doesCurrentRouteIncludesString('tour', this.props.location);

	shouldShowTimerBanner = () => {
		const { currentPage } = this.props;
		return !(
			currentPage === PAGE_TYPES.CITY_FEED ||
			currentPage === PAGE_TYPES.NON_CITY_FEED
		);
	};

	selfRef = React.createRef();

	render() {
		const {
			location,
			paramLang,
			children,
			city,
			user,
			params,
			currentPage,
			isLoginModalOpen,
			closeLoginModal: onLoginModalClose,
		} = this.props;
		const showStickyHeaderFooter = this.shouldShowStickyHeaderFooter();
		const isHelpPage = doesCurrentRouteIncludesString('help', location);
		return (
			<GoogleTranslate location={location} paramLang={paramLang}>
				<Notifications />
				<StickyHeaderFooter show={showStickyHeaderFooter} />
				<CouponCodeBanner location={location} />
				<TimerPopup
					location={location}
					city={city}
					params={params}
					showTimerPopUp={this.state.showTimerPopUp}
					setShowTimerPopUp={this.setShowTimerPopUp}
				/>
				<Conditional if={this.shouldShowTimerBanner()}>
					<TimerBanner
						location={location}
						city={city}
						params={params}
						callback={() => this.setPaddingForMainContainer()}
						setShowTimerPopUp={this.setShowTimerPopUp}
					/>
				</Conditional>
				<FacebookSDK />
				<div
					className={`content-main ${
						!showStickyHeaderFooter || isHelpPage
							? 'no-padding'
							: ''
					}${isHelpPage ? ' bg-white' : ''}`}
					ref={this.selfRef}
				>
					{children}
				</div>
				<Conditional if={this.shouldShowBreadcrumbs()}>
					<BreadCrumbs params={params} currentPage={currentPage} />
				</Conditional>
				<Footer />
				<Conditional if={!isHelpPage}>
					<LiveChat />
				</Conditional>
				<SiftAnalytics />
				<SmartLook />
				<Vero />
				<HasOffers />
				<ServiceWorker />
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

MobileAppElements.getMetaScript = ({ isServer }) =>
	embedScript({
		id: 'appSchemaMetaData',
		type: 'application/ld+json',
		scriptAsString: JSON.stringify(schemaMetaData),
		isServer,
	});

const getMetaScript = () => MobileAppElements.getMetaScript({ isServer: true });

const mapStateToProps = (state, ownProps) => ({
	params: ownProps.params,
	paramLang: ownProps.params.lang,
	location: ownProps.location,
	city: state.get('city'),
	booking: state.get('bookings'),
	currentPage: StateUtils.getCurrentPage(state),
	currencyCode: StateUtils.getCurrentCurrency(state),
	user: StateUtils.getUser(state),
	host: StateUtils.getHost(state),
	isLoginModalOpen: StateUtils.isLoginModalOpen(state),
});

const mapDispatchToProps = {
	pingSession,
	changeCurrency,
	changeLanguage,
	closeLoginModal,
};

const fetchData = ({ store, _params }) =>
	Promise.all([
		store.dispatch(fetchCities()),
		store.dispatch(fetchCurrencies()),
		store.dispatch(fetchLanguages()),
	]);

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

const prePush = pageInfo => handlePageRequest(pageInfo);

const connectApp = connect(mapStateToProps, mapDispatchToProps);

const MobileApp = withCookies(connectApp(MobileAppElements));

MobileApp.getMetaScript = getMetaScript;

MobileApp.preRender = fetchData;

MobileApp.prePush = prePush;

export default MobileApp;
