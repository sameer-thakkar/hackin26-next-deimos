/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import Router, { withRouter } from 'next/router';
import styled from 'styled-components';
import { connect } from 'react-redux';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import Logo from 'Containers/common/logo';
import Modal from 'Components/common/modal';
import CurrencySelector from 'Containers/mobile/currencySelector';
import LanguageSelector from 'Containers/mobile/languageSelector';
import Conditional from 'Components/common/conditional';

/* Utilities */
import { isServer } from 'Utils/envUtils';
import {
	getCitiesMap,
	getCurrenciesMap,
	getCurrentCityCode,
	getCurrentCurrency,
	getCurrentLanguageCode,
	getCurrentPage,
	getDomainConfig,
	getHost,
	getLanguages,
} from 'Utils/stateUtils';
import {
	constructCityURL,
	doesCurrentRouteIncludeString,
	getLocationObjectFromRouter,
} from 'Utils/urlUtils';
import { getExperimentVariables } from 'Utils/experiments/experimentUtils';
import { isBookingFlowPage } from 'Utils/bookingFlowUtils';
import { setGTMExperimentData } from 'Thunks/gtm';
import {
	checkIfClassNameExistsInList,
	getHeightForContainerInPixels,
	getNodeFromClassName,
} from 'Utils/gen';

/* Assets */
import { GlobeIcon } from 'Assets/svg/header';
import { ChevronBack } from 'Assets/commonSvgs';

/* Constants */
import { EXPERIMENTS } from 'Constants/experiments';
import { PAGE_TYPE, PROFILE_PAGE_MODAL } from 'Constants/constants';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

const HeaderElementSection = styled.div`
	display: flex;
	margin-left: 1.6em;
	cursor: pointer;
	position: relative;
	justify-content: center;
	align-items: center;

	.descriptionIcon {
		width: 1.6em;
		height: 1.6em;
	}
	.elementText {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		color: ${colors.GREY['44']};
		margin-left: 0.3333333333em;
	}
	.no-margin {
		margin-left: 0;
	}
	.helpIcon {
		width: 1.6em;
		height: 1.6em;
	}
	.modal-content {
		overflow-y: auto;
		height: 100%;
		width: 100%;
	}
	.core-modal-content {
		height: 100%;
		width: 100%;
	}
	.selection-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		color: ${colors.GREY['44']};
	}
`;

class HeaderElements extends React.Component {
	static propTypes = {
		citiesMap: PropTypes.object,
		currentCityCode: PropTypes.string,
		currencyCode: PropTypes.string,
		currentPage: PropTypes.string,
		lang: PropTypes.string,
		location: PropTypes.object,
		host: PropTypes.string,
		setGTMData: PropTypes.func,
		gtm: PropTypes.object,
		showSearch: PropTypes.bool,
	};

	state = {
		hideSearchInHeader: false,
		activeModal: PROFILE_PAGE_MODAL.NONE,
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

	shouldHideHeader = () => {
		const { currentPage, location } = this.props;
		return (
			(currentPage === PAGE_TYPE.BOOKING &&
				!doesCurrentRouteIncludeString('confirmation', location)) ||
			doesCurrentRouteIncludeString('buy-gift-credits', location) ||
			doesCurrentRouteIncludeString('post-covid', location) ||
			doesCurrentRouteIncludeString('save', location) ||
			doesCurrentRouteIncludeString(
				'global-travel-reopening-tracker',
				location,
			) ||
			doesCurrentRouteIncludeString('supply-partner', location) ||
			doesCurrentRouteIncludeString('/cities', location)
		);
	};

	selfRef = React.createRef();

	changeCurrencyOnClick = () => {
		this.setState({ activeModal: PROFILE_PAGE_MODAL.CURRENCY });
	};

	changeLanguageOnClick = () => {
		this.setState({ activeModal: PROFILE_PAGE_MODAL.LANGUAGE });
	};

	deactivateModal = () => {
		this.setState({ activeModal: PROFILE_PAGE_MODAL.NONE });
	};

	getCurrencySelectorModal() {
		return (
			<Modal
				open={this.state.activeModal === PROFILE_PAGE_MODAL.CURRENCY}
				contentClassName='confirmation-popup-content currency-popup-content'
			>
				<div className='modal-content'>
					<CurrencySelector
						deactivateModal={this.deactivateModal}
						isHeader
					/>
				</div>
			</Modal>
		);
	}

	getLanguageSelectorModal() {
		const { citiesMap, currentCityCode } = this.props;
		return (
			<Modal
				open={this.state.activeModal === PROFILE_PAGE_MODAL.LANGUAGE}
				contentClassName='confirmation-popup-content language-popup-content'
			>
				<div className='modal-content'>
					<LanguageSelector
						deactivateModal={this.deactivateModal}
						isHeader
						citiesMap={citiesMap}
						currentCityCode={currentCityCode}
					/>
				</div>
			</Modal>
		);
	}

	render() {
		if (this.shouldHideHeader()) return null;
		const {
			currentPage,
			location,
			currentCityCode,
			lang,
			citiesMap,
			currencyCode,
			languageMap,
			languageCode,
			currenciesMap,
		} = this.props;
		if (!languageMap) return;
		const currency =
			currencyCode ||
			citiesMap.getIn([currentCityCode, 'country', 'currency', 'code']) ||
			'USD';
		const currencyLocalSymbol =
			currenciesMap.getIn([currency, 'localSymbol']) || '$';
		const languageText =
			languageMap
				.find(({ code }) => code === languageCode)
				?.get('code')
				.toUpperCase() || (lang ? lang.toUpperCase() : 'EN');
		const isHelpPage = doesCurrentRouteIncludeString('/help', location);

		return (
			<div className='mobile-header' ref={this.selfRef}>
				<div className='left'>
					<Conditional if={isHelpPage}>
						<ChevronBack onClick={() => Router.back()} />
					</Conditional>
					<Logo
						clickUrl={constructCityURL({
							currentCityCode,
							lang,
							citiesMap,
						})}
						ampWidth={125}
						ampHeight={20}
					/>
				</div>
				<Conditional if={!isBookingFlowPage({ currentPage, location })}>
					<div className='right'>
						<HeaderElementSection
							onClick={this.changeLanguageOnClick}
						>
							<GlobeIcon className='descriptionIcon' />
							<span className='elementText'>{languageText}</span>
							{this.getLanguageSelectorModal()}
						</HeaderElementSection>
						<HeaderElementSection
							onClick={this.changeCurrencyOnClick}
						>
							<span className='elementText no-margin'>
								{currencyLocalSymbol}
							</span>
							<Conditional
								if={
									currencyLocalSymbol.trim() !==
									currency.trim()
								}
							>
								<span className='elementText'>{currency}</span>
							</Conditional>
							{this.getCurrencySelectorModal()}
						</HeaderElementSection>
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
		languageMap: getLanguages(state),
		languageCode: getCurrentLanguageCode(state),
		currentCityCode: getCurrentCityCode(state),
		currentPage: getCurrentPage(state),
		lang,
		gtm: state.get('gtm'),
		currencyCode: getCurrentCurrency(state),
		currenciesMap: getCurrenciesMap(state),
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
