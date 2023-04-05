import React from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { withRouter } from 'next/router';
import PropTypes from 'prop-types';
import styled, { css } from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import Logo from 'Containers/common/logo';
import CurrencySelector from 'Containers/mobile/currencySelector';
import LanguageSelector from 'Containers/mobile/languageSelector';

import Conditional from 'Components/common/conditional';
import PopUpSlide from 'Components/mobile/popUpSlide';

import { Chevron } from 'Assets/commonSvgs';
import { GlobeIcon } from 'Assets/svg/header/GlobeIcon';
import { SearchIcon } from 'Assets/svg/header/SearchIcon';

import { trackEvent } from 'Utils/analytics';
import { isServer } from 'Utils/envUtils';
import {
	getABTestingVariantBySandboxId,
	getExperimentVariables,
} from 'Utils/experiments/experimentUtils';
import {
	checkIfClassNameExistsInList,
	checkIfErrorPage,
	checkIfStudentDiscountPage,
	getHeightForContainerInPixels,
	getNodeFromClassName,
	throttle,
} from 'Utils/gen';
import {
	getCitiesMap,
	getCurrenciesMap,
	getCurrentCityCode,
	getCurrentCurrency,
	getCurrentLanguageCode,
	getCurrentPage,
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
	isHomePageUrl,
} from 'Utils/urlUtils';

import { setGTMExperimentData } from 'Thunks/gtm';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import {
	BOOKING_FLOW_STAGE,
	HSID_DEFAULT_VALUE,
	PAGE_TYPE,
	PROFILE_PAGE_MODAL,
	SEARCH_LOCATION,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, EXPERIMENTS, VARIANTS } from 'Constants/experiments';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

const DummySearchBox = dynamic(() =>
	import('Components/mobile/dummySearchBox'),
);

const transparentBgGradient = `linear-gradient(180deg,rgb(0 0 0 / 60%) -28.88%,rgba(0,0,0,0) 100%);`;
const StyledMobileHeader = styled.div`
	&.mobile-header {
		position: sticky;
		top: 0;
		width: 100%;
		/* height: 5.6rem; */
		background-color: ${({ $transparentBg }) =>
			!$transparentBg && colors.WHITE};
		background: ${({ $transparentBg }) =>
			$transparentBg && transparentBgGradient};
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
		.right {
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

	${({ $showSearchBar }) => $showSearchBar && SearchEfficacy_TreatmentStyles}

	${({ $showSearchBar, $isUpScroll }) =>
		$showSearchBar &&
		$isUpScroll &&
		`
		&.mobile-header {
			top: 0;
		}`}
`;

const SearchEfficacy_TreatmentStyles = css`
	&.mobile-header {
		top: -5rem;
		transition: all 0.2s ease-in-out;

		.header-first-row {
			height: 5rem;
			align-items: center;

			.left,
			.right {
				height: 5rem;
			}
		}
	}
`;

const HeaderFirstRow = styled.div`
	display: flex;
	justify-content: space-between;
`;

const HeaderSecondRow = styled.div`
	background: ${colors.WHITE};
	padding-bottom: 1.2rem;

	${({ $isSticky }) =>
		$isSticky &&
		`
		padding: 1.2rem 0;
	`}
`;

const HeaderElementSection = styled.div`
	display: flex;
	margin-left: 0.8rem;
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
		color: ${({ $whiteText }) =>
			$whiteText ? colors.WHITE : colors.GREY['44']};
		margin-left: 0.4rem;
	}
	${({ $whiteText }) =>
		$whiteText &&
		`
			svg{
				stroke: ${colors.WHITE} !important;
			}
		`}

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

	&.search-icon {
		width: 3.2rem;
		height: 100%;
		margin-right: 0.4rem;

		svg {
			width: 1.6rem;
			height: 1.6rem;
		}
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
	};

	state = {
		hideSearchInHeader: false,
		activeModal: PROFILE_PAGE_MODAL.NONE,
		searchEfficacyExperimentVariant: null,
		scrollPosition: 0,
		isHeaderFirstRowSticky: false,
	};

	componentDidMount() {
		const { gtm } = this.props;
		this.appMountTime = Date.now();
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

		window.addEventListener('scroll', throttle(this.scrollHandler, 200));
	}

	componentDidUpdate(_prevProps, prevState) {
		const { additionalPopupNodeLoaded } = this.state;
		const { currentPage, location } = this.props;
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

		if (
			(currentPage === PAGE_TYPE.HOME ||
				currentPage === PAGE_TYPE.CITY ||
				currentPage === PAGE_TYPE.COLLECTION) &&
			!doesCurrentRouteIncludeString('search', location)
		) {
			this.getSearchExperimentVariant();
		}
	}

	componentWillUnmount() {
		window.removeEventListener('scroll', throttle(this.scrollHandler, 200));
	}

	scrollHandler = () => {
		const { scrollPosition } = this.state;
		const verticalScroll = window.pageYOffset;
		const isUpScroll = scrollPosition > verticalScroll;

		this.setState({
			scrollPosition: verticalScroll,
			isHeaderFirstRowSticky: isUpScroll,
		});
	};

	getSearchExperimentVariant = () => {
		const { searchEfficacyExperimentVariant } = this.state;
		const { hsid } = this.props;

		if (hsid !== HSID_DEFAULT_VALUE && !searchEfficacyExperimentVariant) {
			const variant = getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.SEARCH_EFFICACY,
				hsid,
			);
			this.setState({ searchEfficacyExperimentVariant: variant });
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

	searchIconClicked = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.SEARCH.MWEB_TAPPED,
			Placement: SEARCH_LOCATION.TOP,
		});
	};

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
			homePageTransparentBar,
			location,
		} = this.props;
		const {
			searchEfficacyExperimentVariant,
			scrollPosition,
			isHeaderFirstRowSticky,
		} = this.state;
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
		const isTransparentBar =
			homePageTransparentBar && isHomePageUrl(location.pathname);
		const isTreatment =
			searchEfficacyExperimentVariant ===
			VARIANTS.SEARCH_EFFICACY_TREATMENT;
		const hideSearchIcon =
			isTreatment &&
			(currentPage === PAGE_TYPE.HOME ||
				currentPage === PAGE_TYPE.CITY ||
				currentPage === PAGE_TYPE.COLLECTION) &&
			!doesCurrentRouteIncludeString('search', location);
		const showSearchBar =
			currentPage === PAGE_TYPE.HOME
				? hideSearchIcon &&
				  !homePageTransparentBar &&
				  scrollPosition >= 475 // make sure the banner is not visible
				: hideSearchIcon;

		return (
			<StyledMobileHeader
				currentPage={currentPage}
				className='mobile-header'
				$transparentBg={isTransparentBar}
				$showSearchBar={showSearchBar}
				$isUpScroll={isHeaderFirstRowSticky}
				ref={this.selfRef}
			>
				<HeaderFirstRow className={'header-first-row'}>
					<div className='left confirmation-header'>
						<Conditional if={this.shouldShowBackButton()}>
							<button onClick={() => router.back()}>
								<Chevron orientation='left' />
							</button>
						</Conditional>

						<Conditional if={!this.shouldShowBackButton()}>
							<Logo
								forceFullyWhitewash={homePageTransparentBar}
								clickUrl='/'
							/>
						</Conditional>
					</div>
					<div className='right'>
						<Conditional if={!hideSearchIcon}>
							<Link href={getSearchPageUrl(lang)} passHref>
								<HeaderElementSection
									as={'a'}
									className={'search-icon'}
									onClick={this.searchIconClicked}
								>
									<SearchIcon
										stroke={
											!isTransparentBar &&
											colors.GREY_DS.G2
										}
									/>
								</HeaderElementSection>
							</Link>
						</Conditional>
						<HeaderElementSection
							$whiteText={isTransparentBar}
							onClick={this.changeLanguageOnClick}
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
									stroke={isTransparentBar && colors.WHITE}
								/>
								<span className='elementText'>
									{languageText}
								</span>
							</Conditional>
						</HeaderElementSection>
						<Conditional
							if={
								!isStudentDiscountPage &&
								!this.showHeaderLanguageOnly()
							}
						>
							<HeaderElementSection
								$whiteText={isTransparentBar}
								onClick={this.changeCurrencyOnClick}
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
									<span className='elementText'>
										{currency}
									</span>
								</Conditional>
							</HeaderElementSection>
						</Conditional>
					</div>
					{!isErrorPage &&
						(!isStudentDiscountPage ||
							this.showHeaderLanguageOnly()) &&
						this.getLanguageSelectorModal()}
					{!isStudentDiscountPage && this.getCurrencySelectorModal()}
				</HeaderFirstRow>
				<Conditional if={showSearchBar}>
					<HeaderSecondRow
						$isSticky={scrollPosition && !isHeaderFirstRowSticky}
						className={'header-second-row'}
					>
						<DummySearchBox
							isSticky
							appMountTime={this.appMountTime}
						/>
					</HeaderSecondRow>
				</Conditional>
			</StyledMobileHeader>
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
		pathname,
		hsid: getSandboxID(state),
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
