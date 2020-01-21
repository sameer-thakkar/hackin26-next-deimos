import React from 'react';
import PropTypes from 'prop-types';
import { Link, withRouter } from 'react-router';
import { connect } from 'react-redux';
import EnvUtils from 'Utils/envUtils';
import UrlUtils from 'Utils/urlUtils';
import StateUtils from 'Utils/stateUtils';
import Logo from 'Containers/common/logo';
import EmbedSVG from 'Components/core/common/embedSVG';
import Conditional from 'Components/core/common/conditional';
import { isNonHeadoutWhitelabel } from 'Utils/hostUtils';
import { isBookingFlowPage } from 'Utils/bookingFlowUtils';
import { PAGE_TYPES } from 'Constants/constants';

if (!EnvUtils.isServer()) {
	require('Less/mobile/currency-language-popup.less');
}

class HeaderElements extends React.Component {
	static propTypes = {
		citiesMap: PropTypes.object,
		currentCityCode: PropTypes.string,
		currentPage: PropTypes.string,
		lang: PropTypes.string,
		location: PropTypes.object,
		host: PropTypes.string.isRequired,
	};

	getLogoClickUrl() {
		const { currentCityCode } = this.props;
		if (currentCityCode) {
			return `/cities/${UrlUtils.getWebPathString(currentCityCode)}`;
		}
		return '/';
	}

	searchIconSvg = require('../../../../static/svg/feed-page.svg');

	render() {
		const { currentPage, host, location } = this.props;
		return (
			<div className='mobile-header'>
				<div className='left'>
					<Logo
						clickUrl={this.getLogoClickUrl()}
						width={125}
						height={20}
						isAmp={true}
					/>
				</div>
				<Conditional
					if={
						!isNonHeadoutWhitelabel({ host }) &&
						!isBookingFlowPage({ currentPage, location }) &&
						currentPage !== PAGE_TYPES.PRODUCT
					}
				>
					<div className='right'>
						<Link
							className='header-search-icon'
							to={'/search'}
							rel='noopener noreferrer'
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
	host: StateUtils.getHost(state),
});

const Header = withRouter(
	connect(
		mapStateToProps,
		null,
	)(HeaderElements),
);

export default Header;
