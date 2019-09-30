import React from 'react';
import { Link, withRouter } from 'react-router';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import UrlUtils from 'Utils/urlUtils';
import { SEARCH_EVENT, SEARCH_LOCATION } from 'Constants/constants';
import EmbedSvg from 'Components/core/common/embedSVG';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import noSSR from 'Components/core/common/noSSR';
import { getExperimentVariables } from 'Utils/experiments/experimentUtils';
import { EXPERIMENTS } from 'Constants/experiments';
import StateUtils from 'Utils/stateUtils';
import Analytics from 'Utils/analytics';
import { hideMobileFooter } from 'Utils/bookingFlowUtils';
import Conditional from 'Components/core/common/conditional';
import CityUtils from 'Utils/cityUtils';

class FooterElements extends React.Component {
	static propTypes = {
		location: PropTypes.object.isRequired,
		host: PropTypes.string.isRequired,
		currentPage: PropTypes.string.isRequired,
		citiesMap: PropTypes.object,
		currentCityCode: PropTypes.string,
	};

	state = {
		showSearchInFooter: false,
	};

	componentDidMount() {
		const { showSearchInFooter } = getExperimentVariables(
			EXPERIMENTS.MOBILE_NAVIGATION_EXPERIMENT,
		);
		this.setState({ showSearchInFooter });
	}

	getLogoClickUrl = (pageType = 'categories') => {
		const { currentCityCode } = this.props;
		if (currentCityCode) {
			return `/${pageType}/${UrlUtils.getWebPathString(currentCityCode)}`;
		}
		return '/';
	};

	getMiddleItem = () =>
		this.state.showSearchInFooter ? (
			<Link
				className={'tile block tab-search-icon'}
				to='/search'
				title={strings.FOOTER.HEADING.SEARCH}
				onClick={this.handleSearchTabClick}
			>
				<div className='icon'>
					<EmbedSvg
						path={this.footerSvg}
						symbolID='search-icon-mobile'
					/>
				</div>
				<div className='text'>
					<LSpan id='tabBarExploreCurrentCity'>
						{strings.FOOTER.HEADING.SEARCH}
					</LSpan>
				</div>
			</Link>
		) : (
			<Link
				className={'tile block tab-collections'}
				to={this.getLogoClickUrl()}
				title={strings.FOOTER.HEADING.COLLECTIONS}
				onClick={this.switchActiveTab}
			>
				<div className='icon'>
					<EmbedSvg path={this.footerSvg} symbolID='collections' />
				</div>
				<div className='text'>
					<LSpan id='tabBarExploreCurrentCity'>
						{strings.FOOTER.HEADING.COLLECTIONS}
					</LSpan>
				</div>
			</Link>
		);

	handleSearchTabClick = e => {
		this.sendAnalyticsEvent();
		this.switchActiveTab(e);
	};

	sendAnalyticsEvent = () => {
		Analytics.trackEvent({
			eventName: SEARCH_EVENT.SEARCH_INITIATED,
			searchLocation: SEARCH_LOCATION.TAB,
		});
	};

	switchActiveTab = e => {
		const activeTabClassName = 'active-tab';
		const currentActiveTab = this.footerNode.current.querySelector(
			`.${activeTabClassName}`,
		);
		if (currentActiveTab) {
			currentActiveTab.classList.remove(activeTabClassName);
		}
		e.currentTarget.classList.add(activeTabClassName);
	};

	footerNode = React.createRef();

	footerSvg = require('Static/svg/footer.svg');

	render() {
		const {
			currentPage,
			location,
			host,
			citiesMap,
			currentCityCode,
		} = this.props;
		const cityDisplayName = CityUtils.getCityDisplayName(
			citiesMap,
			currentCityCode,
		);
		return (
			<Conditional
				if={!hideMobileFooter({ currentPage, location, host })}
			>
				<div className='mobile-footer' ref={this.footerNode}>
					<Conditional if={cityDisplayName}>
						<Link
							className={'tile block tab-feed'}
							to={this.getLogoClickUrl('cities')}
							title={`Explore ${cityDisplayName}`}
							onClick={this.switchActiveTab}
						>
							<div className='icon'>
								<EmbedSvg
									path={this.footerSvg}
									symbolID='explore'
								/>
							</div>
							<div className='text'>
								<LSpan id='tabBarExploreCurrentCity'>
									{strings.FOOTER.HEADING.EXPLORE}
								</LSpan>
							</div>
						</Link>
					</Conditional>
					{this.getMiddleItem()}
					<Link
						className={'tile block tab-search-icon'}
						to='/profile'
						title={strings.FOOTER.HEADING.ACCOUNT}
						onClick={this.switchActiveTab}
					>
						<div className='icon'>
							<EmbedSvg
								path={this.footerSvg}
								symbolID='account'
							/>
						</div>
						<div className='text'>
							<LSpan id='tabBarExploreCurrentCity'>
								{strings.FOOTER.HEADING.ACCOUNT}
							</LSpan>
						</div>
					</Link>
				</div>
			</Conditional>
		);
	}
}

const mapStateToProps = state => ({
	host: StateUtils.getHost(state),
	currentPage: StateUtils.getCurrentPage(state),
	citiesMap: StateUtils.getCitiesMap(state),
	currentCityCode: StateUtils.getCurrentCityCode(state),
});

const Footer = withRouter(noSSR(connect(mapStateToProps)(FooterElements)));

export default Footer;
