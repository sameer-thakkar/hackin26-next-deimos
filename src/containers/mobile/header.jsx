/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'next/router';
import Link from 'next/link';
import styled, { css } from 'styled-components';
import { connect } from 'react-redux';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import Logo from 'Containers/common/logo';
import CurrencySelector from 'Containers/mobile/currencySelector';
import LanguageSelector from 'Containers/mobile/languageSelector';
import Conditional from 'Components/common/conditional';
import PopUpSlide from 'Components/mobile/popUpSlide';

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
	getSandboxID,
} from 'Utils/stateUtils';
import {
	doesCurrentRouteIncludeString,
	getLocationObjectFromRouter,
	getSearchPageUrl,
	getSourceFromUrl,
	isExperiencePageUrl,
} from 'Utils/urlUtils';
import {
	getExperimentVariables,
	getSearchAdoptionExperimentVariant,
} from 'Utils/experiments/experimentUtils';
import { setGTMExperimentData } from 'Thunks/gtm';
import {
	checkIfClassNameExistsInList,
	checkIfErrorPage,
	checkIfStudentDiscountPage,
	getHeightForContainerInPixels,
	getNodeFromClassName,
} from 'Utils/gen';
import { trackEvent } from 'Utils/analytics';

/* Assets */
import { GlobeIcon } from 'Assets/svg/header';
import { SearchIcon } from 'Assets/svg/feedPage';

/* Constants */
import { EXPERIMENT_NAMES, EXPERIMENTS, VARIANTS } from 'Constants/experiments';
import {
	BOOKING_FLOW_STAGE,
	HSID_DEFAULT_VALUE,
	PAGE_TYPE,
	PROFILE_PAGE_MODAL,
	SEARCH_LOCATION,
	SEARCHBAR_TYPES,
} from 'Constants/constants';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { Chevron } from 'Assets/commonSvgs';

const MobileHeader = styled.div`
	&.mobile-header {
		position: fixed;
		top: 0;
		display: flex;
		justify-content: space-between;
		width: 100%;
		height: 5.6rem;
		background-color: ${colors.WHITE};
		z-index: ${({ currentPage }) =>
			currentPage === PAGE_TYPE.SEARCH_LIST ? `100` : `100001`};
		padding: 0 2.4em;
		border-bottom: ${({ currentPage }) =>
			currentPage === PAGE_TYPE.HOME || currentPage === PAGE_TYPE.CITY
				? 'none'
				: `1px solid ${colors.GREY.EB}`};

		&.with-box-shadow {
			box-shadow: 0 2px 10px rgba(0, 0, 0, 0.12);
			border-bottom: none;
		}

		.confirmation-header {
			.separator-logo {
				background-color: ${colors.CHARCOAL};
				width: 2px;
				margin: 0 10px;
			}
		}

		.left,
		.right,
		.center {
			height: 5.6rem;
		}

		.left {
			display: flex;
			width: 50%;
			justify-content: flex-start;
			align-items: center;

			.back-button {
				display: flex;
				height: 100%;
				width: 4em;
				align-items: center;

				svg {
					width: 1.6em;
					height: 1.6em;
					fill: ${colors.CHARCOAL};
					margin: auto;
				}
			}

			.logo-wrapper {
				display: flex;
				cursor: pointer;
				font-size: 1em;

				.main-logo-wrapper {
					display: flex;
					align-items: center;
					height: 5.6rem;
					width: 11.25em;
					height: 1.8em;

					img {
						&.whitewash {
							filter: brightness(0) invert(1);
						}
					}
				}
			}
		}

		.right {
			display: flex;
			width: 50%;
			align-items: center;
			justify-content: flex-end;

			.header-search-icon {
				height: 100%;

				svg {
					fill: ${colors.CHARCOAL};
					width: 1.4em;
					height: 3.6em;
				}
			}

			.help-icon-mobile {
				line-height: 1em;

				svg {
					fill: ${colors.CHARCOAL};
					width: 1.4em;
					height: 3.6em;
				}
			}

			.header-telephone,
			.header-help {
				height: 5.6rem;
				display: flex;
				align-items: center;

				span {
					font-family: ${fonts.HALYARD.TEXT};
					font-size: 1.4em;
					color: ${colors.CHARCOAL};
					font-weight: 500;
					line-height: 1.26;
					letter-spacing: normal;
					margin-right: 1.5em;
				}
			}

			.currency-language-preference {
				height: 5.6rem;
				display: flex;
				align-items: center;
				margin-right: 1.5em;

				span {
					font-family: ${fonts.HALYARD.TEXT};
					font-size: 1.4em;
					color: ${colors.CHARCOAL};
					font-weight: 500;
					line-height: 1.26;
					letter-spacing: normal;
				}

				svg {
					width: 1em;
					height: 1em;
					fill: ${colors.CHARCOAL};

					&.right {
						transform: rotate(270deg);
					}
				}
			}
		}
	}
`;

const HeaderElementSectionExperiment_Styles = css`
	margin-left: 0.8rem;

	&.search-icon {
		width: 3.2rem;
		height: 100%;

		svg {
			width: 1.6rem;
			height: 1.6rem;
		}
	}
`;

const HeaderElementSection = styled.div`
	display: flex;
	margin-left: 1.2rem;
	cursor: pointer;
	position: relative;
	justify-content: center;
	align-items: center;

	.descriptionIcon {
		width: 1.2rem;
		height: 1.2rem;
		margin-top: 0.1rem;
	}

	.currency-local-symbol {
		margin-right: -0.2rem;
	}

	.elementText {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		color: ${colors.GREY['44']};
		margin-left: 0.4rem;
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

	${({ $isTreatment }) =>
		$isTreatment && HeaderElementSectionExperiment_Styles}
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
		searchAdoptionExperimentVariant: null,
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
		this.getSearchExperimentVariant();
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
			let additionalPopUpHeight =
				getHeightForContainerInPixels(additionalPopUpNode);
			const heightChangeInterval = setInterval(() => {
				const newAdditionalPopUpHeight =
					getHeightForContainerInPixels(additionalPopUpNode);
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
		this.getSearchExperimentVariant();
	}

	getSearchExperimentVariant = () => {
		const { searchAdoptionExperimentVariant } = this.state;
		const { hsid, currentPage, location } = this.props;
		const noTrack =
			doesCurrentRouteIncludeString('/search', location) &&
			currentPage !== PAGE_TYPE.SEARCH_LIST;

		if (hsid !== HSID_DEFAULT_VALUE && !searchAdoptionExperimentVariant) {
			const variant = getSearchAdoptionExperimentVariant({
				hsid,
				noTrack,
			});
			this.setState({ searchAdoptionExperimentVariant: variant });
			const isTreatment = variant === VARIANTS.SEARCH_ADOPTION_TREATMENT;
			if (isTreatment && !noTrack) {
				trackEvent({
					eventName: ANALYTICS_EVENTS.EXP_COMPONENT_LOADED,
					[ANALYTICS_PROPERTIES.EXPERIMENT_NAME]:
						EXPERIMENT_NAMES.SEARCH_ADOPTION,
					[ANALYTICS_PROPERTIES.COMPONENT_NAME]:
						SEARCHBAR_TYPES.NAVBAR_SEARCH,
				});
			}
		}
	};

	hideOnBookingFlow = (currentPage, location) =>
		currentPage === PAGE_TYPE.BOOKING &&
		!doesCurrentRouteIncludeString(
			BOOKING_FLOW_STAGE.CONFIRMATION,
			location,
		) &&
		!doesCurrentRouteIncludeString(
			BOOKING_FLOW_STAGE.MICROAUTH,
			location,
		) &&
		!doesCurrentRouteIncludeString('choose-alternative', location);

	shouldHideHeader = () => {
		const { currentPage, location } = this.props;
		return (
			this.hideOnBookingFlow(currentPage, location) ||
			doesCurrentRouteIncludeString('buy-gift-credits', location) ||
			doesCurrentRouteIncludeString('post-covid', location) ||
			doesCurrentRouteIncludeString(
				'global-travel-reopening-tracker',
				location,
			) ||
			doesCurrentRouteIncludeString('supply-partner', location)
		);
	};

	shouldShowBackButton = () => {
		const { location, pathname } = this.props;
		const isInWebviewMode = getSourceFromUrl(location) === 'app';
		const isExperiencePage = isExperiencePageUrl(pathname);
		return isInWebviewMode && isExperiencePage;
	};

	selfRef = React.createRef();

	changeCurrencyOnClick = () => {
		this.setState({ activeModal: PROFILE_PAGE_MODAL.CURRENCY });
		window.document.body.style.overflow = 'hidden';
	};

	changeLanguageOnClick = () => {
		this.setState({ activeModal: PROFILE_PAGE_MODAL.LANGUAGE });
		window.document.body.style.overflow = 'hidden';
	};

	searchIconClicked = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.SEARCH.MWEB_TAPPED,
			Placement: SEARCH_LOCATION.TOP,
		});
	};

	deactivateModal = () => {
		this.setState({ activeModal: PROFILE_PAGE_MODAL.NONE });
		window.document.body.style.overflow = 'auto';
	};

	getCurrencySelectorModal() {
		return (
			<PopUpSlide
				visible={this.state.activeModal === PROFILE_PAGE_MODAL.CURRENCY}
				ContainerClassName='confirmation-popup-content currency-popup-content'
				onClose={this.deactivateModal}
				isSelectorModal
			>
				<CurrencySelector
					deactivateModal={this.deactivateModal}
					isHeader
				/>
			</PopUpSlide>
		);
	}

	showHeaderLanguageOnly = () => {
		const { location } = this.props;
		return doesCurrentRouteIncludeString('/audio-guide', location);
	};

	getLanguageSelectorModal() {
		const { citiesMap, currentCityCode } = this.props;

		return (
			<PopUpSlide
				visible={this.state.activeModal === PROFILE_PAGE_MODAL.LANGUAGE}
				ContainerClassName='confirmation-popup-content language-popup-content'
				onClose={this.deactivateModal}
				isSelectorModal
				isLanguageSelector
			>
				<LanguageSelector
					deactivateModal={this.deactivateModal}
					isHeader
					citiesMap={citiesMap}
					currentCityCode={currentCityCode}
				/>
			</PopUpSlide>
		);
	}

	render() {
		if (this.shouldHideHeader()) return null;
		const {
			currentPage,
			currentCityCode,
			lang,
			citiesMap,
			currencyCode,
			languageMap,
			languageCode,
			currenciesMap,
			router,
		} = this.props;
		const { searchAdoptionExperimentVariant } = this.state;
		if (!languageMap) return;
		const currency =
			currencyCode ||
			citiesMap?.[currentCityCode]?.country?.currency?.code ||
			'USD';
		const currencyLocalSymbol =
			currenciesMap?.[currency]?.localSymbol || '$';
		const languageText =
			languageMap
				.find(({ code }) => code === languageCode)
				?.code.toUpperCase() || (lang ? lang.toUpperCase() : 'EN');
		const isErrorPage = checkIfErrorPage(currentPage);
		const isStudentDiscountPage = checkIfStudentDiscountPage(currentPage);
		const isTreatment =
			searchAdoptionExperimentVariant ===
			VARIANTS.SEARCH_ADOPTION_TREATMENT;
		return (
			<MobileHeader
				currentPage={currentPage}
				className='mobile-header'
				ref={this.selfRef}
			>
				<div className='left confirmation-header'>
					<Conditional if={this.shouldShowBackButton()}>
						<button onClick={() => router.back()}>
							<Chevron orientation='left' />
						</button>
					</Conditional>

					<Conditional if={!this.shouldShowBackButton()}>
						<Logo clickUrl='/' />
					</Conditional>
				</div>
				<div className='right'>
					<Conditional
						if={isTreatment && !this.showHeaderLanguageOnly()}
					>
						<Link href={getSearchPageUrl(lang)}>
							<HeaderElementSection
								as={'a'}
								className={'search-icon'}
								$isTreatment={isTreatment}
								onClick={this.searchIconClicked}
							>
								<SearchIcon />
							</HeaderElementSection>
						</Link>
					</Conditional>
					<HeaderElementSection
						onClick={this.changeLanguageOnClick}
						$isTreatment={isTreatment}
					>
						<Conditional
							if={
								!isErrorPage &&
								(!isStudentDiscountPage ||
									this.showHeaderLanguageOnly())
							}
						>
							<GlobeIcon
								isMobile={true}
								className='descriptionIcon'
							/>
							<span className='elementText'>{languageText}</span>
						</Conditional>
					</HeaderElementSection>
					<Conditional
						if={
							!isStudentDiscountPage &&
							!this.showHeaderLanguageOnly()
						}
					>
						<HeaderElementSection
							onClick={this.changeCurrencyOnClick}
							$isTreatment={isTreatment}
						>
							<span className='elementText no-margin currency-local-symbol'>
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
						</HeaderElementSection>
					</Conditional>
				</div>
				{!isErrorPage &&
					(!isStudentDiscountPage || this.showHeaderLanguageOnly()) &&
					this.getLanguageSelectorModal()}
				{!isStudentDiscountPage && this.getCurrencySelectorModal()}
			</MobileHeader>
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
		gtm: state?.gtm,
		currencyCode: getCurrentCurrency(state),
		currenciesMap: getCurrenciesMap(state),
		host: getHost(state),
		location,
		showSearch: getDomainConfig(state)?.['showSearch'],
		hsid: getSandboxID(state),
		pathname,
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
