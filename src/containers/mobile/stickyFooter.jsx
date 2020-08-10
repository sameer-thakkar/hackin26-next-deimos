import React from 'react';
import { withRouter } from 'next/router';
import Link from 'next/link';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { getWebPathString } from 'Utils/urlUtils';
import { SEARCH_EVENT, SEARCH_LOCATION } from 'Constants/constants';
import EmbedSvg from 'Components/common/embedSVG';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import { getExperimentVariables } from 'Utils/experiments/experimentUtils';
import { EXPERIMENTS } from 'Constants/experiments';
import {
	getHost,
	getCurrentPage,
	getCitiesMap,
	getCurrentCityCode,
} from 'Utils/stateUtils';
import { trackEvent } from 'Utils/analytics';
import { hideMobileStickyFooter } from 'Utils/bookingFlowUtils';
import Conditional from 'Components/common/conditional';
import { getCityDisplayName } from 'Utils/cityUtils';
import { setGTMExperimentData } from 'Thunks/gtm';
import FooterSvg from 'Static/svg/footer.svg';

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
	}

	componentDidUpdate() {
		this.updateActiveTab();
	}

	getClickUrl = (pageType = 'categories') => {
		const { currentCityCode, paramLang } = this.props;
		if (currentCityCode) {
			return `${
				paramLang ? `/${paramLang}` : ''
			}/${pageType}/${getWebPathString(currentCityCode)}`;
		}
		return `${paramLang ? `/${paramLang}` : ''}/cities`;
	};

	getClickUrlHref = (pageType = 'categories') => {
		const { currentCityCode, paramLang } = this.props;
		if (currentCityCode) {
			return `${paramLang ? '/[lang]' : ''}/${pageType}/[city]`;
		}
		return `${paramLang ? '/[lang]' : ''}/cities`;
	};

	getMiddleItem = () =>
		this.state.showSearchInStickyFooter ? (
			<Link prefetch={false} href={'/search'} as={'/search'}>
				<a
					className={'tile block search-tab'}
					onClick={this.handleSearchTabClick}
				>
					<div className='icon'>
						<EmbedSvg
							path={FooterSvg}
							symbolID='search-icon-mobile'
						/>
					</div>
					<div className='text'>
						<LSpan>{strings.STICKY_FOOTER.HEADING.SEARCH}</LSpan>
					</div>
				</a>
			</Link>
		) : (
			this.getDefaultMiddleItem()
		);

	getDefaultMiddleItem = () =>
		this.props.currentCityCode ? (
			<Link
				prefetch={false}
				as={this.getClickUrl()}
				href={this.getClickUrlHref()}
			>
				<a
					className={'tile block collections-tab'}
					onClick={this.switchActiveTab}
				>
					<div className='icon'>
						<EmbedSvg path={FooterSvg} symbolID='collections' />
					</div>
					<div className='text'>
						<LSpan>
							{strings.STICKY_FOOTER.HEADING.COLLECTIONS}
						</LSpan>
					</div>
				</a>
			</Link>
		) : (
			<Link
				prefetch={false}
				as={this.getClickUrl()}
				href={this.getClickUrlHref()}
			>
				<a
					className={'tile block cities-tab'}
					onClick={this.switchActiveTab}
				>
					<div className='icon'>
						<EmbedSvg path={FooterSvg} symbolID='explore' />
					</div>
					<div className='text'>
						<LSpan>{strings.STICKY_FOOTER.HEADING.CITIES}</LSpan>
					</div>
				</a>
			</Link>
		);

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
			case pathname.includes('/cities/'):
				this.activateTab('feed-tab');
				break;
			case pathname.includes('/search'):
				this.activateTab('search-tab');
				break;
			case pathname.includes('/categories'):
				this.activateTab('collections-tab');
				break;
			case pathname.includes('/cities'):
				this.activateTab('cities-tab');
				break;
			case pathname.includes('/profile'):
				this.activateTab('account-tab');
				break;
			default:
		}
	};

	stickyFooterNode = React.createRef();

	activeTabClassName = 'active-tab';

	render() {
		const {
			currentPage,
			router: location,
			host,
			citiesMap,
			currentCityCode,
			paramLang,
		} = this.props;
		const cityDisplayName = getCityDisplayName(citiesMap, currentCityCode);
		return (
			<Conditional
				if={!hideMobileStickyFooter({ currentPage, location, host })}
			>
				<div className='sticky-footer' ref={this.stickyFooterNode}>
					<Conditional if={cityDisplayName}>
						<Link
							as={this.getClickUrl('cities')}
							href={this.getClickUrlHref('cities')}
						>
							<a
								className={'tile block feed-tab'}
								onClick={this.switchActiveTab}
							>
								<div className='icon'>
									<EmbedSvg
										path={FooterSvg}
										symbolID='explore'
									/>
								</div>
								<div className='text'>
									<LSpan>
										{strings.STICKY_FOOTER.HEADING.EXPLORE}
									</LSpan>
								</div>
							</a>
						</Link>
					</Conditional>
					{this.getMiddleItem()}
					<Link
						href={`${paramLang ? '/[lang]' : ''}/profile`}
						as={`${paramLang ? `/${paramLang}` : ''}/profile`}
					>
						<a
							className={'tile block account-tab'}
							onClick={this.switchActiveTab}
						>
							<div className='icon'>
								<EmbedSvg path={FooterSvg} symbolID='account' />
							</div>
							<div className='text'>
								<LSpan>
									{' '}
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
