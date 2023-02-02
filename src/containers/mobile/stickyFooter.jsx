/* Node Dependencies */
import React from 'react';
import Router, { withRouter } from 'next/router';
import Link from 'next/link';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import styled, { css } from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import LSpan from 'Components/common/localizedTags/localizedSpan';
import Conditional from 'Components/common/conditional';

/* Assets */
import {
	AccountSvg,
	ExploreSvg,
	CollectionsGridSvg,
	SearchIconSvg,
} from 'Assets/svg/footer';

/* Utilities */
import {
	doesCurrentRouteIncludeString,
	getWebPathString,
} from 'Utils/urlUtils';
import {
	getCitiesMap,
	getCurrentCityCode,
	getCurrentPage,
	getHost,
	getSandboxID,
} from 'Utils/stateUtils';
import { trackEvent } from 'Utils/analytics';
import { hideMobileStickyFooter } from 'Utils/bookingFlowUtils';
import { getSearchAdoptionExperimentVariant } from 'Utils/experiments/experimentUtils';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';
import { ANALYTICS_EVENTS } from 'Constants/analytics';
import { VARIANTS } from 'Constants/experiments';

/* Constants */
import { strings } from 'Constants/strings';
import {
	HSID_DEFAULT_VALUE,
	PAGE_TYPE,
	SEARCH_LOCATION,
} from 'Constants/constants';

/* Styled Components */
const StickyFooterExperiment_Styles = css`
	.categories-tab {
		position: relative;

		&:before,
		&:after {
			content: '';
			position: absolute;
			height: 2.4rem;
			top: 50%;
			transform: translateY(-50%);
		}

		&:before {
			left: 0;
			border-left: 1px solid ${colors.GREY_DS.G7};
		}

		&:after {
			right: 0;
			border-right: 1px solid ${colors.GREY_DS.G7};
		}
	}
`;

const StickyFooterWrapper = styled.div`
	position: fixed;
	bottom: 0;
	width: 100%;
	background-color: #fff;
	z-index: 100;
	border-top: 1px solid #e2e2e2;
	display: flex;
	justify-content: space-around;
	align-items: center;
	height: 6em;
	.icon {
		font-size: 10px;
	}
	.footer-element-text {
		margin-top: 0.4em;
		font-size: 10px;
		height: 1.6em;
		.text {
			color: ${colors.GREY['66']};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		}
	}

	.active-tab {
		.text {
			color: ${colors.GREY['22']};
		}
		&.feed-tab {
			svg {
				fill: ${colors.GREY['22']};
			}
			.compass {
				stroke: ${colors.WHITE};
				fill: ${colors.WHITE};
			}
		}
		&.categories-tab {
			svg {
				path {
					fill: ${colors.GREY['22']};
					stroke: ${colors.GREY['22']};
				}
			}
		}
		&.account-tab {
			svg {
				fill: ${colors.GREY['22']};
				path {
					fill: ${colors.GREY['22']};
					stroke: ${colors.GREY['22']};
				}
			}
		}
		&.search-tab {
			svg {
				path {
					stroke: ${colors.GREY['22']};
					stroke-width: 2;
				}
			}
		}
	}

	${({ $isTreatment }) => $isTreatment && StickyFooterExperiment_Styles}
`;

class StickyFooterElements extends React.Component {
	static propTypes = {
		location: PropTypes.object,
		host: PropTypes.string,
		currentPage: PropTypes.string,
		citiesMap: PropTypes.object,
		currentCityCode: PropTypes.string,
		setGTMData: PropTypes.func,
		gtm: PropTypes.object,
	};

	state = {
		showSearchInStickyFooter: false,
		hideFooter: false,
		searchAdoptionExperimentVariant: null,
	};

	componentDidMount() {
		this.updateActiveTab();
		this.initialInnerHeight = window.innerHeight;
		this.initialInnerWidth = window.innerWidth;
		window.addEventListener('resize', this.toggleFooterVisiblity);
		this.getSearchExperimentVariant();
	}

	componentDidUpdate() {
		this.updateActiveTab();
		this.getSearchExperimentVariant();
	}

	componentWillUnmount() {
		window.removeEventListener('resize', this.toggleFooterVisiblity);
	}

	getSearchExperimentVariant = () => {
		const { hsid } = this.props;
		const { searchAdoptionExperimentVariant } = this.state;

		if (hsid !== HSID_DEFAULT_VALUE && !searchAdoptionExperimentVariant) {
			const variant = getSearchAdoptionExperimentVariant({
				hsid,
				noTrack: true,
			});
			this.setState({ searchAdoptionExperimentVariant: variant });
		}
	};

	toggleFooterVisiblity = () => {
		const hasOrientationChanged =
			window.innerHeight === this.initialInnerWidth;
		const hasKeyboardOpened = window.innerHeight < this.initialInnerHeight;

		if (hasKeyboardOpened && !hasOrientationChanged) {
			this.setState({ hideFooter: true });
		} else {
			this.setState({ hideFooter: false });
		}
	};

	getClickUrl = pageType => {
		const { currentCityCode, paramLang, citiesMap } = this.props;
		if (currentCityCode && pageType === 'city') {
			const urlSlugs = citiesMap?.[currentCityCode]?.urlSlugs;
			return urlSlugs?.[paramLang] || urlSlugs?.['EN'];
		}
		if (pageType === 'categories') {
			return `${paramLang ? `/${paramLang}` : ''}/${pageType}/${
				getWebPathString(currentCityCode) || ''
			}`;
		}
		return `${paramLang ? `/${paramLang}/${pageType}` : `/${pageType}`}`;
	};

	handleSearchTabClick = e => {
		this.sendAnalyticsEvent();
		this.switchActiveTab(e);
	};

	sendAnalyticsEvent = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.SEARCH.MWEB_TAPPED,
			Placement: SEARCH_LOCATION.TAB,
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
				this.activateTab('categories-tab');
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
		const { searchAdoptionExperimentVariant } = this.state;
		const isTreatment =
			searchAdoptionExperimentVariant ===
			VARIANTS.SEARCH_ADOPTION_TREATMENT;
		const shouldHideFooterForExperiment =
			isTreatment &&
			doesCurrentRouteIncludeString('/search', location) &&
			currentPage !== PAGE_TYPE.SEARCH_LIST;

		return (
			<Conditional
				if={
					searchAdoptionExperimentVariant &&
					!shouldHideFooterForExperiment &&
					!hideMobileStickyFooter({ currentPage, location, host })
				}
			>
				<StickyFooterWrapper
					className={`sticky-footer ${
						this.state.hideFooter ? 'hidden' : ''
					}`}
					ref={this.stickyFooterNode}
					$isTreatment={isTreatment}
				>
					<Link
						href={this.getClickUrl(currentCityCode ? 'city' : '')}
					>
						<a
							className={'tile feed-tab'}
							onClick={this.switchActiveTab}
						>
							<div className='icon'>
								<ExploreSvg />
							</div>
							<div className='footer-element-text'>
								<LSpan className={'text'}>
									{strings.STICKY_FOOTER.HEADING.EXPLORE}
								</LSpan>
							</div>
						</a>
					</Link>
					<div
						className={'tile categories-tab'}
						onClick={e => {
							this.switchActiveTab(e);
							Router.push(this.getClickUrl('categories'));
						}}
					>
						<div className='icon'>
							<CollectionsGridSvg />
						</div>
						<div className='footer-element-text'>
							<LSpan className={'text'}>
								{strings.STICKY_FOOTER.HEADING.CATEGORIES}
							</LSpan>
						</div>
					</div>
					<Conditional if={!isTreatment}>
						<Link href={this.getClickUrl('search')}>
							<a
								className={'tile search-tab'}
								onClick={this.handleSearchTabClick}
							>
								<div className='icon'>
									<SearchIconSvg />
								</div>
								<div className='footer-element-text'>
									<LSpan className={'text'}>
										{strings.STICKY_FOOTER.HEADING.SEARCH}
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
							className={'tile account-tab'}
							onClick={this.switchActiveTab}
						>
							<div className='icon'>
								<AccountSvg />
							</div>
							<div className='footer-element-text'>
								<LSpan className={'text'}>
									{strings.STICKY_FOOTER.HEADING.ACCOUNT}
								</LSpan>
							</div>
						</a>
					</Link>
				</StickyFooterWrapper>
			</Conditional>
		);
	}
}

const mapStateToProps = (state, ownProps) => ({
	host: getHost(state),
	currentPage: getCurrentPage(state),
	citiesMap: getCitiesMap(state),
	currentCityCode: getCurrentCityCode(state),
	paramLang: ownProps.router.query.lang,
	hsid: getSandboxID(state),
});

const StickyFooter = withRouter(connect(mapStateToProps)(StickyFooterElements));

export default StickyFooter;
