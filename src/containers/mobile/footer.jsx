import React from 'react';
import { Link, withRouter } from 'react-router';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import UrlUtils from 'Utils/urlUtils';
import { SEARCH_EVENT, SEARCH_LOCATION } from 'Constants/constants';
import EmbedSvg from 'Components/core/common/embedSVG';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import { getExperimentVariables } from 'Utils/experiments/experimentUtils';
import { EXPERIMENTS } from 'Constants/experiments';
import StateUtils from 'Utils/stateUtils';
import Analytics from 'Utils/analytics';
import { hideMobileFooter } from 'Utils/bookingFlowUtils';
import Conditional from 'Components/core/common/conditional';
import CityUtils from 'Utils/cityUtils';
import { setGTMExperimentData } from 'Thunks/gtm';
import footerSvg from '../../../static/svg/footer.svg';

class FooterElements extends React.Component {
	static propTypes = {
		location: PropTypes.object.isRequired,
		host: PropTypes.string.isRequired,
		currentPage: PropTypes.string.isRequired,
		citiesMap: PropTypes.object,
		currentCityCode: PropTypes.string,
		setGTMData: PropTypes.func,
		gtm: PropTypes.object,
	};

	state = {
		showSearchInFooter: false,
	};

	componentDidMount() {
		const { gtm } = this.props;
		// If showSearchInFooter already in store, pick it.
		const { showSearchInFooter } =
			typeof gtm !== 'undefined' && gtm && gtm.showSearchInFooter
				? gtm.showSearchInFooter
				: getExperimentVariables(
						EXPERIMENTS.MOBILE_NAVIGATION_EXPERIMENT,
				  );
		// Save optimize in state.
		if (typeof window !== 'undefined' && window.google_optimize) {
			this.props.setGTMData({
				gtmLoaded: true,
				showSearchInFooter,
			});
		}
		this.setState({ showSearchInFooter });
		this.updateActiveTab();
	}

	componentDidUpdate() {
		this.updateActiveTab();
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
				className={'tile block search-tab'}
				to='/search'
				title={strings.FOOTER.HEADING.SEARCH}
				onClick={this.handleSearchTabClick}
			>
				<div className='icon'>
					<EmbedSvg path={footerSvg} symbolID='search-icon-mobile' />
				</div>
				<div className='text'>
					<LSpan>{strings.FOOTER.HEADING.SEARCH}</LSpan>
				</div>
			</Link>
		) : (
			<Link
				className={'tile block collections-tab'}
				to={this.getLogoClickUrl()}
				title={strings.FOOTER.HEADING.COLLECTIONS}
				onClick={this.switchActiveTab}
			>
				<div className='icon'>
					<EmbedSvg path={footerSvg} symbolID='collections' />
				</div>
				<div className='text'>
					<LSpan>{strings.FOOTER.HEADING.COLLECTIONS}</LSpan>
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

	removeActiveTab = () => {
		const node = this.footerNode.current;
		if (node) {
			const currentActiveTab = node.querySelector(
				`.${this.activeTabClassName}`,
			);
			if (currentActiveTab) {
				currentActiveTab.classList.remove(this.activeTabClassName);
			}
		}
	};

	switchActiveTab = e => {
		this.removeActiveTab();
		e.currentTarget.classList.add(this.activeTabClassName);
	};

	activateTab = className => {
		const node = this.footerNode.current;
		if (node) {
			const activatedTab = node.querySelector(`.${className}`);
			if (activatedTab) {
				activatedTab.classList.add(this.activeTabClassName);
			}
		}
	};

	updateActiveTab = () => {
		const {
			location: { pathname },
		} = this.props;
		this.removeActiveTab();
		switch (true) {
			case pathname.includes('/cities'):
				this.activateTab('feed-tab');
				break;
			case pathname.includes('/search'):
				this.activateTab('search-tab');
				break;
			case pathname.includes('/categories'):
				this.activateTab('collections-tab');
				break;
			case pathname.includes('/profile'):
				this.activateTab('account-tab');
				break;
			default:
		}
	};

	footerNode = React.createRef();

	activeTabClassName = 'active-tab';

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
							className={'tile block feed-tab'}
							to={this.getLogoClickUrl('cities')}
							title={`Explore ${cityDisplayName}`}
							onClick={this.switchActiveTab}
						>
							<div className='icon'>
								<EmbedSvg path={footerSvg} symbolID='explore' />
							</div>
							<div className='text'>
								<LSpan>{strings.FOOTER.HEADING.EXPLORE}</LSpan>
							</div>
						</Link>
					</Conditional>
					{this.getMiddleItem()}
					<Link
						className={'tile block account-tab'}
						to='/profile'
						title={strings.FOOTER.HEADING.ACCOUNT}
						onClick={this.switchActiveTab}
					>
						<div className='icon'>
							<EmbedSvg path={footerSvg} symbolID='account' />
						</div>
						<div className='text'>
							<LSpan>{strings.FOOTER.HEADING.ACCOUNT}</LSpan>
						</div>
					</Link>
				</div>
			</Conditional>
		);
	}
}

const mapDispatchToProps = dispatch => ({
	setGTMData(data) {
		dispatch(setGTMExperimentData(data));
	},
});

const mapStateToProps = state => ({
	host: StateUtils.getHost(state),
	currentPage: StateUtils.getCurrentPage(state),
	citiesMap: StateUtils.getCitiesMap(state),
	gtm: state.get('gtm'),
	currentCityCode: StateUtils.getCurrentCityCode(state),
});

const Footer = withRouter(
	connect(
		mapStateToProps,
		mapDispatchToProps,
	)(FooterElements),
);

export default Footer;
