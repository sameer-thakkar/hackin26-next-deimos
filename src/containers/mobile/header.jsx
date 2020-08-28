import React from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'next/router';
import Link from 'next/link';
import { connect } from 'react-redux';
import { isServer } from 'Utils/envUtils';
import {
	getCitiesMap,
	getCurrentCityCode,
	getCurrentPage,
	getCurrentCurrency,
	getHost,
	getDomainConfig,
} from 'Utils/stateUtils';
import {
	constructCityURL,
	doesCurrentRouteIncludeString,
	getLocationObjectFromRouter,
	getWebPathString,
} from 'Utils/urlUtils';
import Logo from '../common/logo';
import { PAGE_TYPE, SEARCH_EVENT, SEARCH_LOCATION } from 'Constants/constants';
import EmbedSVG from 'Components/common/embedSVG';
import { trackEvent } from 'Utils/analytics';
import Conditional from 'Components/common/conditional';

import { getExperimentVariables } from 'Utils/experiments/experimentUtils';
import { EXPERIMENTS } from 'Constants/experiments';
import { isBookingFlowPage, isConfirmationPage } from 'Utils/bookingFlowUtils';
import { setGTMExperimentData } from 'Thunks/gtm';
import {
	getNodeFromClassName,
	getHeightForContainerInPixels,
	checkIfClassNameExistsInList,
} from 'Utils/gen';
import SearchIconSvg from 'Static/svg/feed-page.svg';
import { isWhitelabel } from 'Utils/hostUtils';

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
		showSearch: PropTypes.bool.isRequired,
	};

	state = {
		hideSearchInHeader: false,
	};

	componentDidMount() {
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
		const elem = this.selfRef.current;
		if (!isServer()) {
			const observer = new MutationObserver(
				(mutationsList, observerRef) => {
					mutationsList.forEach(mutation => {
						const removedNodes = mutation.removedNodes;
						if (
							mutation.type === 'childList' &&
							checkIfClassNameExistsInList(
								removedNodes,
								'webengage-push-down',
							)
						) {
							if (elem) elem.style.top = '0';
							observerRef.disconnect();
						}
						const addedNodes = mutation.addedNodes;
						if (
							mutation.type === 'childList' &&
							checkIfClassNameExistsInList(
								addedNodes,
								'webengage-push-down',
							)
						) {
							this.setState({
								additionalPopupNodeLoaded: true,
							});
						}
					});
				},
			);
			observer.observe(document, {
				childList: true,
				subtree: true,
				attributes: true,
				characterData: false,
			});
		}
	}

	componentDidUpdate(_prevProps, prevState) {
		const { additionalPopupNodeLoaded } = this.state;
		if (
			prevState.additionalPopupNodeLoaded !== additionalPopupNodeLoaded &&
			additionalPopupNodeLoaded
		) {
			const elem = this.selfRef && this.selfRef.current;
			const additionalPopUpNode = getNodeFromClassName(
				'webengage-push-down',
			);
			let additionalPopUpHeight = getHeightForContainerInPixels(
				additionalPopUpNode,
			);
			const heightChangeInterval = setInterval(() => {
				const newAdditionalPopUpHeight = getHeightForContainerInPixels(
					additionalPopUpNode,
				);
				if (
					newAdditionalPopUpHeight === additionalPopUpHeight &&
					newAdditionalPopUpHeight
				) {
					clearInterval(heightChangeInterval);
				}
				if (elem) {
					elem.style.top = `${newAdditionalPopUpHeight}px`;
				}
				additionalPopUpHeight = newAdditionalPopUpHeight;
			}, 25);
		}
	}

	getLogoClickUrl() {
		const { currentCityCode, lang } = this.props;
		if (currentCityCode) {
			return `${lang ? `/${lang}` : ''}/cities/${getWebPathString(
				currentCityCode,
			)}`;
		}
		return `${lang ? `/${lang}` : ''}/`;
	}

	getLogoClickUrlHref() {
		const { currentCityCode, lang } = this.props;
		if (currentCityCode) {
			return `${lang ? '/[lang]' : ''}/cities/[city]`;
		}
		return `${lang ? '/[lang]' : ''}/`;
	}

	shouldHideHeader = () => {
		const { currentPage, location } = this.props;
		return (
			(currentPage === PAGE_TYPE.BOOKING &&
				!doesCurrentRouteIncludeString('confirmation', location)) ||
			doesCurrentRouteIncludeString('help', location) ||
			doesCurrentRouteIncludeString('buy-gift-credits', location) ||
			doesCurrentRouteIncludeString('post-covid', location) ||
			doesCurrentRouteIncludeString('save', location) ||
			doesCurrentRouteIncludeString(
				'global-travel-reopening-tracker',
				location,
			) ||
			doesCurrentRouteIncludeString('supply-partner', location)
		);
	};

	sendSearchInitiatedEvent = () => {
		trackEvent({
			eventName: SEARCH_EVENT.SEARCH_INITIATED,
			searchLocation: SEARCH_LOCATION.TOP,
		});
	};

	selfRef = React.createRef();

	render() {
		if (this.shouldHideHeader()) return null;
		const {
			currentPage,
			showSearch,
			location,
			currentCityCode,
			host,
			lang,
		} = this.props;
		const { hideSearchInHeader } = this.state;
		const showDefaultLogo =
			isConfirmationPage({ location }) && isWhitelabel({ host });

		return (
			<div className='mobile-header' ref={this.selfRef}>
				<div className='left confirmation-header'>
					<Logo
						clickUrl={constructCityURL(currentCityCode)}
						ampWidth={125}
						ampHeight={20}
					/>
					<Conditional if={showDefaultLogo}>
						<div className='seprator-logo'>|</div>
						<Logo
							clickUrl={`${lang ? `/${lang}` : ''}/`}
							showPoweredLogo={true}
							clickUrlHref={`${lang ? '/[lang]' : ''}/`}
							ampWidth={125}
							ampHeight={20}
						/>
					</Conditional>
				</div>
				<Conditional
					if={
						showSearch &&
						!isBookingFlowPage({ currentPage, location }) &&
						!hideSearchInHeader &&
						currentPage !== PAGE_TYPE.EXPERIENCE &&
						!doesCurrentRouteIncludeString(
							'buy-gift-credits',
							location,
						)
					}
				>
					<div className='right'>
						<Link prefetch={false} href={'/search'} as={'/search'}>
							<a
								className='header-search-icon'
								rel='noopener noreferrer'
								onClick={this.sendSearchInitiatedEvent}
							>
								<EmbedSVG
									path={SearchIconSvg}
									symbolID='search-icon-mobile'
								/>
							</a>
						</Link>
					</div>
				</Conditional>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const {
		router: { query, pathname, asPath },
	} = ownProps;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const { lang } = query;
	return {
		citiesMap: getCitiesMap(state),
		currentCityCode: getCurrentCityCode(state),
		currentPage: getCurrentPage(state),
		lang,
		gtm: state.get('gtm'),
		currencyCode: getCurrentCurrency(state),
		host: getHost(state),
		location,
		showSearch: getDomainConfig(state, ['showSearch']),
	};
};

const mapDispatchToProps = dispatch => ({
	setGTMData(data) {
		dispatch(setGTMExperimentData(data));
	},
});

const Header = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(HeaderElements),
);

export default Header;
