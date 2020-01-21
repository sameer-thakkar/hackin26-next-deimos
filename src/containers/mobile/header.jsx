import React from 'react';
import PropTypes from 'prop-types';
import { Link, withRouter } from 'react-router';
import { connect } from 'react-redux';
import EnvUtils from 'Utils/envUtils';
import UrlUtils from 'Utils/urlUtils';
import StateUtils from 'Utils/stateUtils';
import Logo from '../common/logo';
import {
	CUSTOM_DIMENSIONS_KEYS,
	PAGE_TYPES,
	SEARCH_EVENT,
	SEARCH_LOCATION,
} from 'Constants/constants';
import EmbedSVG from 'Components/core/common/embedSVG';
import Analytics from 'Utils/analytics';
import Conditional from 'Components/core/common/conditional';
import { isNonHeadoutWhitelabel } from 'Utils/hostUtils';
import noSSR from 'Components/core/common/noSSR';
import { getExperimentVariables } from 'Utils/experiments/experimentUtils';
import { EXPERIMENTS } from 'Constants/experiments';
import { isBookingFlowPage } from 'Utils/bookingFlowUtils';
import { setGTMExperimentData } from 'Thunks/gtm';

// if (!EnvUtils.isServer()) { // Fix Me
// 	require('Less/mobile/currency-language-popup.less');
// }

class HeaderElements extends React.Component {
	static propTypes = {
		citiesMap: PropTypes.object,
		currentCityCode: PropTypes.string,
		currencyCode: PropTypes.string,
		currentPage: PropTypes.string,
		lang: PropTypes.string,
		location: PropTypes.object,
		host: PropTypes.string.isRequired,
		setGTMData: PropTypes.func,
		gtm: PropTypes.object,
	};

	state = {
		hideSearchInHeader: false,
	};

	componentDidMount() {
		const { currencyCode, citiesMap, currentCityCode } = this.props;
		const currencyText =
			currencyCode ||
			citiesMap.getIn([currentCityCode, 'country', 'currency', 'code']) ||
			'USD';

		const { gtm } = this.props;

		// If hideSearchInHeader already in store, pick it.
		const { hideSearchInHeader } =
			typeof data !== 'undefined' && gtm.hideSearchInHeader
				? gtm.hideSearchInHeader
				: getExperimentVariables(
						EXPERIMENTS.MOBILE_NAVIGATION_EXPERIMENT,
				  );

		// Save optimize in state.
		if (typeof window !== 'undefined' && window.google_optimize) {
			this.props.setGTMData({
				gtmLoaded: true,
				hideSearchInHeader,
			});
		}

		this.setState({ hideSearchInHeader });
		Analytics.sendVariableToDataLayer({
			name: CUSTOM_DIMENSIONS_KEYS.CURRENCY,
			value: currencyText,
		});
	}

	getLogoClickUrl() {
		const { currentCityCode } = this.props;
		if (currentCityCode) {
			return `/cities/${UrlUtils.getWebPathString(currentCityCode)}`;
		}
		return '/';
	}

	sendSearchInitiatedEvent = () => {
		Analytics.trackEvent({
			eventName: SEARCH_EVENT.SEARCH_INITIATED,
			searchLocation: SEARCH_LOCATION.TOP,
		});
	};

	searchIconSvg = require('../../../static/svg/feed-page.svg');

	render() {
		const { currentPage, host, location } = this.props;
		const { hideSearchInHeader } = this.state;
		const isHelpPage = UrlUtils.doesLocationIncludeString('help', location);
		if (isHelpPage) {
			return null;
		}
		return (
			<div className='mobile-header'>
				<div className='left'>
					<Logo clickUrl={this.getLogoClickUrl()} />
				</div>
				<Conditional
					if={
						!isNonHeadoutWhitelabel({ host }) &&
						!isBookingFlowPage({ currentPage, location }) &&
						!hideSearchInHeader &&
						currentPage !== PAGE_TYPES.PRODUCT
					}
				>
					<div className='right'>
						<Link
							className='header-search-icon'
							to={'/search'}
							rel='noopener noreferrer'
							onClick={this.sendSearchInitiatedEvent}
						>
							<EmbedSVG
								path={this.searchIconSvg}
								symbolID='search-icon-mobile'
							/>
						</Link>
					</div>
				</Conditional>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => ({
	citiesMap: StateUtils.getCitiesMap(state),
	currentCityCode: StateUtils.getCurrentCityCode(state),
	currentPage: StateUtils.getCurrentPage(state),
	lang: ownProps.params.lang || 'en',
	gtm: state.get('gtm'),
	currencyCode: StateUtils.getCurrentCurrency(state),
	host: StateUtils.getHost(state),
});

const mapDispatchToProps = dispatch => ({
	setGTMData(data) {
		dispatch(setGTMExperimentData(data));
	},
});

const Header = withRouter(
	noSSR(
		connect(
			mapStateToProps,
			mapDispatchToProps,
		)(HeaderElements),
	),
);

export default Header;
