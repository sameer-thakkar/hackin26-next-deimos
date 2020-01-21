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
} from 'Constants/constants';
import { fetchCities } from 'Thunks/city';
import { fetchCurrencies } from 'Thunks/currency';
import { fetchCategoriesByCityCodeWithDepth } from 'Thunks/category';
import Footer from './footer';
import Header from '../common/header';
import { redirect, notFound } from 'Server/errors';
import Notifications from 'Utils/notify';
import UrlUtils from 'Utils/urlUtils';
import StateUtils from 'Utils/stateUtils';
import embedScript from 'Components/common/embedScript';
import TimerPopup from 'Components/desktop/timerPopup';
import TimerBanner from 'Components/desktop/timerBanner';
import schemaMetaData from 'Constants/schema';
import { pingSession } from 'Thunks/session';
import LiveChat from 'Components/desktop/liveChat';
import FullStory from 'Components/common/fullstory';
import Vero from 'Components/common/vero';
import HasOffers from 'Components/common/hasOffers';
import ServiceWorker from 'Components/common/serviceWorker';
import WhyHeadoutStrip from 'Components/desktop/whyHeadoutStrip';
import FacebookSDK from 'Components/common/facebookSDK';
import SiftAnalytics from 'Components/common/sift';
import AnalyticsUtils from 'Utils/analyticsUtils';
import EnvUtils from 'Utils/envUtils';
import { isBookingFlowPage } from 'Utils/bookingFlowUtils';
import Security from 'Server/security';
import Conditional from 'Components/core/common/conditional';

class AppElements extends React.Component {
	static propTypes = {
		city: PropTypes.object.isRequired,
		currencyCode: PropTypes.string,
		params: PropTypes.object,
		paramLang: PropTypes.string,
		children: PropTypes.object,
		onMountDispatch: PropTypes.func.isRequired,
		backendExperimentMap: PropTypes.object,
		currentPage: PropTypes.string,
		location: PropTypes.object,
		user: PropTypes.object,
		host: PropTypes.string.isRequired,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
	};

	componentDidMount() {
		this.props.onMountDispatch();
		this.setCustomDimension();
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

	/* Hacky solution to not show footer in variant and seatmap page */
	shouldShowFooter = () => {
		const { location } = this.props;
		return (
			!UrlUtils.doesLocationIncludeString('svg-variant', location) &&
			!UrlUtils.doesLocationIncludeString('seatmap-variant', location)
		);
	};

	/* Hacky solution to not show header in help page */
	shouldShowHeader = () =>
		!UrlUtils.doesLocationIncludeString('help', this.props.location);

	/* Add the chinese font, if it is not present in the users system - zh: chinese simplified */
	applyLanguageSupport = paramLang => {
		if (!EnvUtils.isServer() && paramLang === 'zh') {
			require('Less/common/chinese.less');
			document.body.classList.add('chinese-language-support');
		}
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
		} = this.props;
		const isHelpPage = UrlUtils.doesLocationIncludeString('help', location);
		const headerClass =
			isBookingFlowPage({ currentPage, location }) || isHelpPage
				? ''
				: 'header-spacing';
		return (
			<GoogleTranslate
				location={location}
				paramLang={paramLang}
				key='google-translate'
			>
				<Notifications key='notifications' />
				{this.shouldShowHeader() ? <Header key='header' /> : null}
				{this.applyLanguageSupport(paramLang)}
				<Conditional if={!isHelpPage}>
					<LiveChat key='live-chat' />
				</Conditional>
				<PromotionalPopup key='promotional-popup' location={location} />
				<div
					key='content-main'
					className={`content-main ${headerClass}`}
				>
					{children}
				</div>
				<TimerPopup
					key='timer-popup'
					location={location}
					city={city}
					params={params}
				/>

				<FacebookSDK key='fb-sdk' />
				<SiftAnalytics key='sift-sdk' />
				<FullStory key='fullstory' />
				<Vero key='vero' />
				<HasOffers key='has-offers' />
				{this.shouldShowFooter() &&
				!UrlUtils.doesLocationIncludeString('help', location) ? (
					<WhyHeadoutStrip key='whyHeadoutStrip' host={host} />
				) : null}
				{this.shouldShowFooter() ? <Footer key='footer' /> : null}
				<ServiceWorker key='service-worker' />
				{this.shouldShowFooter() ? (
					<TimerBanner
						key='timer-banner'
						location={location}
						city={city}
						params={params}
					/>
				) : null}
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
	host: StateUtils.getHost(state),
});

const mapDispatchToProps = dispatch => ({
	onMountDispatch: () => {
		// NOTE: Right now this is the single point of update for cookies
		dispatch(pingSession());
	},
});

const fetchData = ({ store, params }) => {
	const cityCode =
		UrlUtils.getApiString(params.city || '') ||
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

const handlePageRequest = ({ params, location, cookies: { cookies } }) => {
	if (!Security.hasValidCookie(cookies)) {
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

const connectApp = connect(
	mapStateToProps,
	mapDispatchToProps,
);
const App = withCookies(connectApp(AppElements));

App.getMetaScript = getMetaScript;
App.preRender = fetchData;
App.prePush = prePush;

export default App;
