import React from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'next/router';
import Link from 'next/link';
import { connect } from 'react-redux';
import EnvUtils from 'Utils/envUtils';
import {
	constructCityURL,
	doesCurrentRouteIncludeString,
	getLocationObjectFromRouter,
	getWebPathString,
} from 'Utils/urlUtils';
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
import { isNonHeadoutWhitelabel, isWhitelabel } from 'Utils/hostUtils';
import { getExperimentVariables } from 'Utils/experiments/experimentUtils';
import { EXPERIMENTS } from 'Constants/experiments';
import { isBookingFlowPage, isConfirmationPage } from 'Utils/bookingFlowUtils';
import { setGTMExperimentData } from 'Thunks/gtm';
import Gen from 'Utils/gen';
import { checkIfClassNameExistsInList } from 'Utils/domUtils';
import SearchIconSvg from 'Static/svg/feed-page.svg';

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
		const elem = this.selfRef.current;
		if (!EnvUtils.isServer()) {
			const observer = new MutationObserver(
				(mutationsList, observerRef) => {
					mutationsList.forEach((mutation) => {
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
			const additionalPopUpNode = Gen.getNodeFromClassName(
				'webengage-push-down',
			);
			let additionalPopUpHeight = Gen.getHeightForContainerInPixels(
				additionalPopUpNode,
			);
			const heightChangeInterval = setInterval(() => {
				const newAdditionalPopUpHeight = Gen.getHeightForContainerInPixels(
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
			(currentPage === PAGE_TYPES.BOOKING &&
				!doesCurrentRouteIncludeString('confirmation', location)) ||
			doesCurrentRouteIncludeString('help', location) ||
			doesCurrentRouteIncludeString('buy-gift-credits', location) ||
			doesCurrentRouteIncludeString('post-covid', location) ||
			doesCurrentRouteIncludeString(
				'global-travel-reopening-tracker',
				location,
			)
		);
	};

	sendSearchInitiatedEvent = () => {
		Analytics.trackEvent({
			eventName: SEARCH_EVENT.SEARCH_INITIATED,
			searchLocation: SEARCH_LOCATION.TOP,
		});
	};

	selfRef = React.createRef();

	render() {
		if (this.shouldHideHeader()) return null;
		const {
			currentPage,
			host,
			location,
			lang,
			currentCityCode,
		} = this.props;
		const { hideSearchInHeader } = this.state;
		const showDefaultLogo =
			isWhitelabel({ host }) && isConfirmationPage({ location });

		return (
			<div className='mobile-header' ref={this.selfRef}>
				<div className='left confirmation-header'>
					<Logo clickUrl={constructCityURL(currentCityCode)} />
					<Conditional if={showDefaultLogo}>
						<div className='seprator-logo'>|</div>
						<Logo
							clickUrl={`${lang ? `/${lang}` : ''}/`}
							showPoweredLogo={true}
							clickUrlHref={`${lang ? '/[lang]' : ''}/`}
						/>
					</Conditional>
				</div>
				<Conditional
					if={
						!isNonHeadoutWhitelabel({ host }) &&
						!isBookingFlowPage({ currentPage, location }) &&
						!hideSearchInHeader &&
						currentPage !== PAGE_TYPES.PRODUCT &&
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
		citiesMap: StateUtils.getCitiesMap(state),
		currentCityCode: StateUtils.getCurrentCityCode(state),
		currentPage: StateUtils.getCurrentPage(state),
		lang,
		gtm: state.get('gtm'),
		currencyCode: StateUtils.getCurrentCurrency(state),
		host: StateUtils.getHost(state),
		location,
	};
};

const mapDispatchToProps = (dispatch) => ({
	setGTMData(data) {
		dispatch(setGTMExperimentData(data));
	},
});

const Header = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(HeaderElements),
);

export default Header;
