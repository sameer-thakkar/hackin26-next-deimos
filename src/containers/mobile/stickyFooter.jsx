/* Node Dependencies */
import React from 'react';
import { withRouter } from 'next/router';
import Link from 'next/link';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import styled from 'styled-components';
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

/* Constants */
import { strings } from 'Constants/strings';
import {
	GLOBAL_CITY_CODE,
	SEARCH_EVENT,
	SEARCH_LOCATION,
} from 'Constants/constants';

/* Utilities */
import { getWebPathString } from 'Utils/urlUtils';
import {
	getCitiesMap,
	getCurrentCityCode,
	getCurrentPage,
	getHost,
} from 'Utils/stateUtils';
import { trackEvent } from 'Utils/analytics';
import { hideMobileStickyFooter } from 'Utils/bookingFlowUtils';
import { getCityDisplayName } from 'Utils/cityUtils';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

/* Styled Components */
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
	};

	componentDidMount() {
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
			return citiesMap?.[currentCityCode]?.urlSlugs?.paramLang
				? paramLang.toUpperCase()
				: 'EN';
		}
		if (pageType === 'categories') {
			return `${paramLang ? `/${paramLang}` : ''}/${pageType}/${
				getWebPathString(currentCityCode) || ''
			}`;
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
			return `${paramLang ? '/[lang]' : ''}/${pageType}/${
				currentCityCode ? '[city]' : ''
			}`;
		}
		return `${paramLang ? `/[lang]/${pageType}` : `/${pageType}`}`;
	};

	handleSearchTabClick = e => {
		this.sendAnalyticsEvent();
		this.switchActiveTab(e);
	};

	sendAnalyticsEvent = () => {
		trackEvent({
			eventName: 'Search Started',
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
		return (
			<Conditional
				if={!hideMobileStickyFooter({ currentPage, location, host })}
			>
				<StickyFooterWrapper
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
					<Link
						prefetch={false}
						as={this.getClickUrl('categories')}
						href={this.getClickUrlHref('categories')}
					>
						<a
							className={'tile categories-tab'}
							onClick={this.switchActiveTab}
						>
							<div className='icon'>
								<CollectionsGridSvg />
							</div>
							<div className='footer-element-text'>
								<LSpan className={'text'}>
									{strings.STICKY_FOOTER.HEADING.CATEGORIES}
								</LSpan>
							</div>
						</a>
					</Link>
					<Link
						as={this.getClickUrl('search')}
						href={this.getClickUrlHref('search')}
					>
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
});

const StickyFooter = withRouter(connect(mapStateToProps)(StickyFooterElements));

export default StickyFooter;
