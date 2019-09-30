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
} from 'Constants/constants';
import { redirect } from 'Server/errors';
import WebEngage from 'Components/common/webEngage';
import Notifications from 'Utils/notify';
import { fetchCities } from 'Thunks/city';
import { fetchCurrencies } from 'Thunks/currency';
import Footer from './footer';
import Header from './header';
import embedScript from 'Components/common/embedScript';
import TimerPopup from 'Components/mobile/timerPopup';
import schemaMetaData from 'Constants/schema';
import CouponCodeBanner from 'Components/common/couponCodeBanner';
import LiveChat from 'Components/mobile/liveChat';
import FullStory from 'Components/common/fullstory';
import Vero from 'Components/common/vero';
import ServiceWorker from 'Components/common/serviceWorker';
import { pingSession } from 'Thunks/session';
import FacebookSDK from 'Components/common/facebookSDK';
import SiftAnalytics from 'Components/common/sift';
import UrlUtils from 'Utils/urlUtils';
import AnalyticsUtils from 'Utils/analyticsUtils';
import StateUtils from 'Utils/stateUtils';
import GoogleAuth from 'Components/common/googleAuth';
import TimerBanner from 'Components/mobile/timerBanner';
import EnvUtils from 'Utils/envUtils';
import Gen from 'Utils/gen';

class MobileAppElements extends React.Component {
	static propTypes = {
		city: PropTypes.object.isRequired,
		params: PropTypes.object,
		paramLang: PropTypes.string,
		currencyCode: PropTypes.string,
		children: PropTypes.object,
		onMountDispatch: PropTypes.func.isRequired,
		booking: PropTypes.object,
		currentPage: PropTypes.string.isRequired,
		location: PropTypes.object,
		host: PropTypes.string.isRequired,
		isTimerBannerOpen: PropTypes.bool,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
	};

	state = {
		showCurrencyPopup: false,
		showTimerPopUp: false,
	};

	componentDidMount() {
		this.props.onMountDispatch();
		this.setCustomDimension();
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
			cookies,
			city: { currentCityCode },
			currentPage,
			paramLang,
			params,
		} = this.props;
		AnalyticsUtils.setCustomDimensions({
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

	shouldShowTimerBanner = () =>
		!UrlUtils.doesLocationIncludeString(
			'seatmap-variant',
			this.props.location,
		) || !UrlUtils.doesLocationIncludeString('help', this.props.location);

	selfRef = React.createRef();

	render() {
		const {
			location,
			paramLang,
			children,
			host,
			city,
			params,
		} = this.props;
		return (
			<GoogleTranslate location={location} paramLang={paramLang}>
				<Notifications />
				<Header />
				<CouponCodeBanner location={location} />
				<TimerPopup
					location={location}
					city={city}
					params={params}
					showTimerPopUp={this.state.showTimerPopUp}
					setShowTimerPopUp={this.setShowTimerPopUp}
				/>
				{this.shouldShowTimerBanner() ? (
					<TimerBanner
						location={location}
						city={city}
						params={params}
						callback={() => this.setPaddingForMainContainer()}
						setShowTimerPopUp={this.setShowTimerPopUp}
					/>
				) : null}
				<FacebookSDK />
				<div className='content-main' ref={this.selfRef}>
					{children}
				</div>
				<GoogleAuth host={host} />
				<Footer />
				<LiveChat />
				<SiftAnalytics />
				<FullStory />
				<Vero />
				<WebEngage />
				<HasOffers key='has-offers' />
				<ServiceWorker />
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
	city: state.get('city'),
	params: ownProps.params,
	paramLang: ownProps.params.lang,
	booking: state.get('bookings'),
	currentPage: state.get('page').get('currentPage'),
	currencyCode: StateUtils.getCurrentCurrency(state),
	location: ownProps.location,
	host: StateUtils.getHost(state),
});

const mapDispatchToProps = dispatch => ({
	onMountDispatch: () => {
		// NOTE: Right now this is the single point of update for cookies
		dispatch(pingSession());
	},
});

const fetchData = ({ store, _params }) =>
	Promise.all([
		store.dispatch(fetchCities()),
		store.dispatch(fetchCurrencies()),
		store.dispatch(fetchLanguages()),
	]);

const checkForRedirect = ({ params, location }) => {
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

const prePush = pageInfo => checkForRedirect(pageInfo);

const connectApp = connect(
	mapStateToProps,
	mapDispatchToProps,
);
const MobileApp = withCookies(connectApp(MobileAppElements));
MobileApp.getMetaScript = getMetaScript;
MobileApp.preRender = fetchData;
MobileApp.prePush = prePush;

export default MobileApp;
