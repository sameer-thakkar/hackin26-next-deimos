import React from 'react';
import { withRouter } from 'next/router';
import Link from 'next/link';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { getWebPathString } from 'Utils/urlUtils';
import { SEARCH_EVENT, SEARCH_LOCATION } from 'Constants/constants';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import { getExperimentVariables } from 'Utils/experiments/experimentUtils';
import { EXPERIMENTS } from 'Constants/experiments';
import {
	getCitiesMap,
	getCurrentCityCode,
	getCurrentPage,
	getHost,
} from 'Utils/stateUtils';
import { trackEvent } from 'Utils/analytics';
import { hideMobileStickyFooter } from 'Utils/bookingFlowUtils';
import Conditional from 'Components/common/conditional';
import { getCityDisplayName } from 'Utils/cityUtils';
import { setGTMExperimentData } from 'Thunks/gtm';
import { AccountSvg, CollectionsSvg, ExploreSvg } from 'Assets/svg/footer';
import { SmallSearchIconSvg } from 'Assets/svg/feedPage';

class StickyFooterElements extends React.Component {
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
		showSearchInStickyFooter: false,
		hideFooter: false,
	};

	componentDidMount() {
		const { gtm } = this.props;
		// If showSearchInStickyFooter already in store, pick it.
		const { showSearchInStickyFooter } =
			typeof gtm !== 'undefined' && gtm && gtm.showSearchInStickyFooter
				? gtm.showSearchInStickyFooter
				: getExperimentVariables(
						EXPERIMENTS.MOBILE_NAVIGATION_EXPERIMENT,
				  );
		// Save optimize in state.
		if (typeof window !== 'undefined' && window.google_optimize) {
			this.props.setGTMData({
				gtmLoaded: true,
				showSearchInStickyFooter,
			});
		}
		this.setState({ showSearchInStickyFooter });
		this.updateActiveTab();
		this.initialInnerHeight = window.innerHeight;
		window.addEventListener('resize', this.toggleFooterVisiblity);
	}

	componentDidUpdate() {
		this.updateActiveTab();
	}

	componentWillUnmount() {
		window.removeEventListener('resize', this.toggleFooterVisiblity);
	}

	toggleFooterVisiblity = () => {
		if (window.innerHeight < this.initialInnerHeight) {
			this.setState({ hideFooter: true });
		} else {
			this.setState({ hideFooter: false });
		}
	};

	getClickUrl = pageType => {
		const { currentCityCode, paramLang, citiesMap } = this.props;
		if (currentCityCode && pageType === 'city') {
			return citiesMap.getIn([
				currentCityCode,
				'urlSlugs',
				paramLang ? paramLang.toUpperCase() : 'EN',
			]);
		}
		if (pageType === 'categories') {
			return `${
				paramLang ? `/${paramLang}` : ''
			}/${pageType}/${getWebPathString(currentCityCode)}`;
		}
		return `${paramLang ? `/${paramLang}/${pageType}` : `/${pageType}`}`;
	};

	getClickUrlHref = pageType => {
		const { currentCityCode, paramLang, citiesMap } = this.props;
		if (currentCityCode && pageType === 'city') {
			const cityDisplayName = getCityDisplayName(
				citiesMap,
				currentCityCode,
			);
			return `${
				paramLang ? '/[lang]' : ''
			}/${pageType}/[city]?city=${getWebPathString(
				cityDisplayName,
			)}&lang=${paramLang ? paramLang : 'en'}`;
		}
		if (pageType === 'categories') {
			return `${paramLang ? '/[lang]' : ''}/${pageType}/[city]`;
		}
		return `${paramLang ? `/[lang]/${pageType}` : `/${pageType}`}`;
	};

	handleSearchTabClick = e => {
		this.sendAnalyticsEvent();
		this.switchActiveTab(e);
	};

	sendAnalyticsEvent = () => {
		trackEvent({
			eventName: SEARCH_EVENT.SEARCH_INITIATED,
			searchLocation: SEARCH_LOCATION.TAB,
		});
	};

	removeActiveTab = () => {
		const node = this.stickyFooterNode.current;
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
		const node = this.stickyFooterNode.current;
		if (node) {
			const activatedTab = node.querySelector(`.${className}`);
			if (activatedTab) {
				activatedTab.classList.add(this.activeTabClassName);
			}
		}
	};

	updateActiveTab = () => {
		const {
			router: { pathname },
		} = this.props;
		this.removeActiveTab();
		switch (true) {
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
				this.activateTab('feed-tab');
				break;
		}
	};

	stickyFooterNode = React.createRef();

	activeTabClassName = 'active-tab';

	render() {
		const {
			currentPage,
			router: location,
			host,
			currentCityCode,
			paramLang,
		} = this.props;
		return (
			<Conditional
				if={!hideMobileStickyFooter({ currentPage, location, host })}
			>
				<div
					className={`sticky-footer ${
						this.state.hideFooter ? 'hidden' : ''
					}`}
					ref={this.stickyFooterNode}
				>
					<Link
						as={this.getClickUrl(currentCityCode ? 'city' : '')}
						href={this.getClickUrlHref(
							currentCityCode ? 'city' : '',
						)}
					>
						<a
							className={'tile block feed-tab'}
							onClick={this.switchActiveTab}
						>
							<div className='icon'>
								<ExploreSvg />
							</div>
							<div className='text'>
								<LSpan>
									{strings.STICKY_FOOTER.HEADING.EXPLORE}
								</LSpan>
							</div>
						</a>
					</Link>
					<Link
						as={this.getClickUrl('search')}
						href={this.getClickUrlHref('search')}
					>
						<a
							className={'tile block search-tab'}
							onClick={this.handleSearchTabClick}
						>
							<div className='icon'>
								<SmallSearchIconSvg />
							</div>
							<div className='text'>
								<LSpan>
									{strings.STICKY_FOOTER.HEADING.SEARCH}
								</LSpan>
							</div>
						</a>
					</Link>
					<Conditional if={currentCityCode}>
						<Link
							prefetch={false}
							as={this.getClickUrl('categories')}
							href={this.getClickUrlHref('categories')}
						>
							<a
								className={'tile block collections-tab'}
								onClick={this.switchActiveTab}
							>
								<div className='icon'>
									<CollectionsSvg />
								</div>
								<div className='text'>
									<LSpan>
										{
											strings.STICKY_FOOTER.HEADING
												.COLLECTIONS
										}
									</LSpan>
								</div>
							</a>
						</Link>
					</Conditional>
					<Link
						href={`${paramLang ? '/[lang]' : ''}/profile`}
						as={`${paramLang ? `/${paramLang}` : ''}/profile`}
					>
						<a
							className={'tile block account-tab'}
							onClick={this.switchActiveTab}
						>
							<div className='icon'>
								<AccountSvg />
							</div>
							<div className='text'>
								<LSpan>
									{strings.STICKY_FOOTER.HEADING.ACCOUNT}
								</LSpan>
							</div>
						</a>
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

const mapStateToProps = (state, ownProps) => ({
	host: getHost(state),
	currentPage: getCurrentPage(state),
	citiesMap: getCitiesMap(state),
	gtm: state.get('gtm'),
	currentCityCode: getCurrentCityCode(state),
	paramLang: ownProps.router.query.lang,
});

const StickyFooter = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(StickyFooterElements),
);

export default StickyFooter;
