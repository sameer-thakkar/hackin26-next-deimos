import React from 'react';
import PropTypes from 'prop-types';
import { browserHistory, Link } from 'react-router';
import { Cookies, withCookies } from 'react-cookie';
import { connect } from 'react-redux';
import { changeCity } from 'Actions/city';
import StateUtils from 'Utils/stateUtils';
import UrlUtils from 'Utils/urlUtils';
import Analytics from 'Utils/analytics';
import { PAGE_TYPES } from 'Constants/constants';
import { changePage } from 'Actions/page';
import { fetchCities } from 'Thunks/city';
import asMobileServerPage from 'Server/mobile/asMobileServerPage';
import LazyImage from 'Components/core/common/lazyImage';
import { redirect } from 'Server/errors';
import noSSR from 'Components/core/common/noSSR';
import { getWhitelistedCategoryUrl } from 'Utils/hostUtils';

class CitiesPageElements extends React.PureComponent {
	static propTypes = {
		citiesMap: PropTypes.object.isRequired,
		cityCodes: PropTypes.object.isRequired,
		onMountDispatch: PropTypes.func.isRequired,
		onCitySelected: PropTypes.func.isRequired,
		user: PropTypes.object,
		host: PropTypes.string.isRequired,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
	};

	state = { isEmailCaptureFormOpen: false };

	componentDidMount() {
		Analytics.sendPageView({ pageType: Analytics.PageTypes.CITIES_SCREEN });
		this.props.onMountDispatch();
	}

	onCityClick = city => {
		const { onCitySelected, cookies } = this.props;
		const { cityCode } = city;
		onCitySelected({ cityCode, cookies });
	};

	getCities = () =>
		this.props.cityCodes.map(cityCode =>
			this.props.citiesMap.get(cityCode),
		);

	mapCityToCityComp = city => {
		const { cityCode, displayName, imageURL } = city;
		return (
			<Link
				key={cityCode}
				className='city-wrapper block'
				onClick={() => this.onCityClick(city)}
				to={`/cities/${UrlUtils.getWebPathString(cityCode)}`}
			>
				<LazyImage
					url={imageURL}
					width={375}
					height={240}
					alt={displayName}
					render={false}
				/>
				<h2>{displayName}</h2>
			</Link>
		);
	};

	render() {
		return (
			<div className='cities-page-wrapper'>
				{this.getCities().map(this.mapCityToCityComp)}
			</div>
		);
	}
}

const mapStateToProps = state => ({
	citiesMap: StateUtils.getCitiesMap(state),
	cityCodes: StateUtils.getDiscoverableCityCodes(state),
	user: StateUtils.getUser(state),
	host: StateUtils.getHost(state),
});

const mapDispatchToProps = dispatch => ({
	onMountDispatch() {
		dispatch(changePage(PAGE_TYPES.CITIES));
		dispatch(fetchCities());
	},
	onCitySelected({ cityCode, cookies }) {
		dispatch(changeCity({ cityCode, cookies }));
	},
});

const mergeProps = (stateProps, dispatchProps, _ownProps) => {
	const onMountDispatch = () => {
		const { host } = stateProps;
		const redirectUrl = getWhitelistedCategoryUrl({ host });
		if (redirectUrl) {
			browserHistory.replace(redirectUrl);
		}
		dispatchProps.onMountDispatch();
	};

	return {
		...stateProps,
		...dispatchProps,
		onMountDispatch,
	};
};

const getTitle = () => 'Experience the world with Headout';
/* eslint-disable max-len */
const getMetaDescription = () =>
	'Hand-picked experiences that you can browse & book on Headout in  New York, Las Vegas, San Francisco, Los Angeles, Dubai, Abu Dhabi, London, Orlando, Hawaii, Paris, Rome, Amsterdam, Barcelona, Madrid,. ✔ Best Price Guaranteed  ✔ No hidden fees/taxes ✔ Last-minute deals ✔ User reviews ✔ Hassle-free booking process ✔ 24x7 Customer Support';
/* eslint-enable max-len */
const getCanonicalUrl = () => `${UrlUtils.getBaseUrl()}`;

const redirectUser = ({ store, location }) => {
	const isBot = StateUtils.isBot(store.getState());
	const host = StateUtils.getHost(store.getState());
	const redirectUrl = getWhitelistedCategoryUrl({ host });
	if (redirectUrl) {
		return Promise.reject(redirect(redirectUrl));
	}
	const cityCode = StateUtils.getCurrentCityCode(store.getState());
	if (cityCode && !isBot) {
		return Promise.reject(
			redirect(
				`/cities/${UrlUtils.getWebPathString(cityCode)}${
					location.search
				}`,
			),
		);
	}
	return Promise.resolve(); // Do nothing if user city is not found
};

const fetchData = ({ store }) => store.dispatch(fetchCities());

const connectCitiesPage = connect(
	mapStateToProps,
	mapDispatchToProps,
	mergeProps,
);
const asCitiesServerPage = asMobileServerPage({
	getTitle,
	getMetaDescription,
	getCanonicalUrl,
	preRender: fetchData,
	prePush: redirectUser,
});

const CitiesPage = asCitiesServerPage(
	connectCitiesPage(noSSR(withCookies(CitiesPageElements))),
);

export default CitiesPage;
