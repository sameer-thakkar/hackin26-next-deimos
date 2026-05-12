/* eslint-disable react/no-is-mounted */
import { Component, createRef } from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
import { withRouter } from 'next/router';
import classNames from 'classnames';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';
import type { TWithZustandStoreProps } from 'Zustand/hocs/withZustandStore';
import { withZustandStore } from 'Zustand/hocs/withZustandStore';
import type { TCityContext } from 'Zustand/type';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { token } from '@headout/pixie/tokens';

import Logo from 'Containers/common/logo';

import Conditional from 'Components/common/conditional';

import { Chevron } from 'Assets/commonSvgs';
import { GlobeIcon } from 'Assets/svg/header/GlobeIcon';
import { SearchIcon } from 'Assets/svg/header/SearchIcon';

import { trackEvent } from 'Utils/analytics';
import { scheduleIdleTask } from 'Utils/deferUtils';
import { isServer } from 'Utils/envUtils';
import {
	checkIfClassNameExistsInList,
	checkIfErrorPage,
	checkIfStudentDiscountPage,
	getHeightForContainerInPixels,
	getNodeFromClassName,
} from 'Utils/gen';
import { isTheatreland } from 'Utils/hostUtils';
import { removeBodyScroll } from 'Utils/scrollUtils';
import { searchInputFocusHandler } from 'Utils/searchUtils';
import {
	getActiveModal,
	getCurrenciesMap,
	getCurrentCurrency,
	getCurrentLanguageCode,
	getCurrentPage,
	getHost,
	getLanguages,
	getLocalizedContentLanguageCode,
} from 'Utils/stateUtils';
import {
	doesCurrentRouteIncludeString,
	getLocationObjectFromRouter,
	getSourceFromUrl,
	isExperiencePageUrl,
} from 'Utils/urlUtils';
import { selectCityContext } from 'Utils/zustandUtils';
import type { TIntlAdapter } from 'I18n/types';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { setActiveModal as setActiveModalInRedux } from 'Actions/app';
import { changeCurrency } from 'Actions/currency';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import {
	BOOKING_FLOW_STAGE,
	CREATORS_CAMPAIGN_ROUTE,
	HOW_IT_WORKS_SECTION_ID,
	PAGE_TYPE,
	PROFILE_PAGE_MODAL,
	SEARCH_LOCATION,
	UNIVERSAL_SEARCH_ID,
} from 'Constants/constants';
import { USD_CURRENCY_CODE } from 'Constants/currency';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

import { SHOW_CONTENT_PAGE_HASH } from './cityPage';

const PopUpSlide = dynamic(
	() =>
		import(
			/* webpackChunkName: 'popUpSlide' */ 'Components/mobile/popUpSlide'
		),
	{
		ssr: false,
	},
);
const CurrencySelector = dynamic(
	() =>
		import(
			/* webpackChunkName: 'CurrencySelector' */ 'Containers/mobile/currencySelector'
		),
	{ ssr: false },
);
const LanguageSelector = dynamic(
	() =>
		import(
			/* webpackChunkName: 'LanguageSelector' */ 'Containers/mobile/languageSelector'
		),
	{ ssr: false },
);
const UniversalSearch = dynamic(
	() =>
		import(
			/* webpackChunkName: 'UniversalSearch' */ 'Containers/mobile/universalSearch'
		),
	{ ssr: false },
);

const CurrencyDisclaimerTooltip = dynamic(
	() =>
		import(
			/* webpackChunkName: 'CurrencyDisclaimerTooltip' */ 'Containers/common/CurrencyDisclaimerTooltip'
		).then(mod => mod.CurrencyDisclaimerTooltip),
	{
		ssr: false,
	},
);

const transparentBgGradient = `linear-gradient(180deg,rgb(0 0 0 / 60%) -28.88%,rgba(0,0,0,0) 100%);`;
const StyledMobileHeader = styled.header<{
	$transparentBg?: boolean;
	$currentPage?: string;
	$isAtTop?: boolean;
	$isTravelGuidePage?: boolean;
	$isCollectionPage?: boolean;
	$showOutline?: boolean;
	$hideHeader?: boolean;
}>`
	&.mobile-header {
		position: sticky;
		top: 0;
		width: 100%;
		height: 3.5rem;
		background: ${({ $transparentBg, $isTravelGuidePage }) => {
			if ($isTravelGuidePage) return 'transparent';
			if ($transparentBg) return transparentBgGradient;
			return colors.WHITE;
		}};
		z-index: ${({ $currentPage }) =>
			$currentPage === PAGE_TYPE.SEARCH_LIST || $currentPage === ''
				? `100`
				: `100001`};
		padding: 0 1rem;
		outline-color: ${({ $isAtTop, $transparentBg }) =>
			$isAtTop || $transparentBg ? 'transparent' : colors.GREY.EB};
		outline-width: ${({ $isAtTop, $transparentBg }) =>
			$isAtTop || $transparentBg ? '0' : '1px'};
		outline-style: solid;
		opacity: ${({ $hideHeader }) => ($hideHeader ? 0 : 1)};
		pointer-events: ${({ $hideHeader }) => ($hideHeader ? 'none' : 'auto')};
		transition: background 0.2s ease-out, outline-width 0.2s ease-out,
			outline-color 0.2s ease-out, box-shadow 0.2s ease-out,
			opacity 300ms cubic-bezier(0.7, 0, 0.3, 1);
		box-shadow: ${({ $transparentBg }) =>
			$transparentBg ? 'none' : token('shadows.shadow.level.1')};
		${({ $transparentBg }) =>
			$transparentBg
				? `
			pointer-events: none;
			& a, & button {
				pointer-events: auto;
			}
		`
				: ''}

		.confirmation-header {
			.separator-logo {
				background-color: ${colors.CHARCOAL};
				width: 2px;
				margin: 0 10px;
			}
		}

		.left,
		.right {
			height: 3.5rem;
		}

		.left {
			display: flex;
			width: 50%;
			justify-content: flex-start;
			align-items: center;

			.back-button {
				display: flex;
				height: 100%;
				width: 2.5rem;
				align-items: center;

				svg {
					width: 1rem;
					height: 1rem;
					fill: ${colors.CHARCOAL};
					margin: auto;
				}
			}

			.logo-wrapper {
				display: flex;
				cursor: pointer;
				font-size: 0.625rem;

				.main-logo-wrapper {
					display: flex;
					align-items: center;
					height: 3.5rem;
					width: 7.0313rem;
					height: 1.125rem;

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
				line-height: 0.625rem;

				svg {
					fill: ${colors.CHARCOAL};
					width: 0.875rem;
					height: 2.25rem;
				}
			}

			.header-telephone,
			.header-help {
				height: 3.5rem;
				display: flex;
				align-items: center;

				span {
					font-family: ${fonts.HALYARD.TEXT};
					font-size: 0.875rem;
					color: ${colors.CHARCOAL};
					font-weight: 500;
					line-height: 1.26;
					letter-spacing: normal;
					margin-right: 0.9375rem;
				}
			}

			.currency-language-preference {
				height: 3.5rem;
				display: flex;
				align-items: center;
				margin-right: 0.9375rem;

				span {
					font-family: ${fonts.HALYARD.TEXT};
					font-size: 0.875rem;
					color: ${colors.CHARCOAL};
					font-weight: 500;
					line-height: 1.26;
					letter-spacing: normal;
				}

				svg {
					width: 0.625rem;
					height: 0.625rem;
					fill: ${colors.CHARCOAL};

					&.right {
						transform: rotate(270deg);
					}
				}
			}
		}
	}
`;

const HeaderFirstRow = styled.div`
	display: flex;
	justify-content: space-between;
`;

const HeaderElementSection = styled.button<{ $whiteText?: boolean }>`
	display: flex;
	margin-left: 0.5rem;
	position: relative;
	justify-content: center;
	align-items: center;
	background-color: ${colors.TRANSPARENT};
	background-image: none;
	padding: 0;

	.descriptionIcon {
		width: 0.75rem;
		height: 0.75rem;
		margin-top: 0.0625rem;
	}

	.currency-local-symbol {
		margin-right: -0.125rem;
	}

	.elementText {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		color: ${({ $whiteText }) =>
			$whiteText ? colors.WHITE : colors.GREY['44']};
		margin-left: 0.25rem;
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
		width: 1rem;
		height: 1rem;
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
		width: 2rem;
		height: 100%;
		margin-right: 0.25rem;

		svg {
			width: 1rem;
			height: 1rem;
		}
	}
`;

const HowItWorksSection = styled.span`
	color: ${colors.BLACK};
	${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
`;

type HeaderElementsProps = {
	currencyCode?: string;
	currentPage?: string;
	lang?: string;
	location?: any;
	host?: string;
	gtm?: any;
	activeModal: string | null;
	transparentBar?: boolean;
	setActiveModal: (activeModal: string | null) => void;
	className?: string;
	isAtTop?: boolean;
	hideHeader?: boolean;
	changeCurrency: (args: Parameters<typeof changeCurrency>[0]) => void;
	intl: TIntlAdapter;
} & TWithZustandStoreProps<TCityContext>;

type HeaderElementsState = any;

class HeaderElementsInner extends Component<
	HeaderElementsProps,
	HeaderElementsState
> {
	state = {
		additionalPopupNodeLoaded: false,
		showHowItWorksSection: false,
		shouldLoadNonCriticalWidgets: false,
	};

	mutationObserver: MutationObserver | null = null;

	popupResizeObserver: ResizeObserver | null = null;

	cancelDeferredHeaderTask: (() => void) | null = null;

	componentDidMount() {
		if (!isServer()) {
			this.cancelDeferredHeaderTask = scheduleIdleTask(() => {
				this.setState({ shouldLoadNonCriticalWidgets: true });
				this.startWebEngagePushDownObserver();
			});
		}

		this.checkHowItWorksSection();

		const { currentCityCode, cities } = this.props.zState;
		if (currentCityCode) {
			const currencyCode =
				this.props?.currencyCode ||
				cities?.[currentCityCode]?.country?.currency?.code ||
				USD_CURRENCY_CODE;
			if (currencyCode !== this.props.currencyCode) {
				this.props.changeCurrency({ currencyCode });
			}
		}
	}

	componentDidUpdate(
		_prevProps: HeaderElementsProps,
		prevState: HeaderElementsState,
	) {
		const { additionalPopupNodeLoaded } = this.state;
		if (
			prevState.additionalPopupNodeLoaded !== additionalPopupNodeLoaded &&
			additionalPopupNodeLoaded
		) {
			this.observePopupHeight();
		}
		// Section may mount after the header on initial load or appear/
		// disappear on route changes. Re-check; setState is guarded.
		this.checkHowItWorksSection();
	}

	componentWillUnmount(): void {
		const { activeModal, setActiveModal } = this.props;

		// Close any open modal when navigating away from the current page
		if (activeModal) {
			setActiveModal(null);
		}
		this.cancelDeferredHeaderTask?.();
		this.cancelDeferredHeaderTask = null;
		this.disconnectMutationObserver();
		this.disconnectPopupResizeObserver();
	}

	startWebEngagePushDownObserver = () => {
		if (this.mutationObserver || isServer() || !document.body) return;

		this.mutationObserver = new MutationObserver(mutationsList => {
			for (const mutation of mutationsList) {
				if (mutation.type !== 'childList') continue;
				if (
					checkIfClassNameExistsInList(
						mutation.removedNodes as any,
						'webengage-push-down',
					)
				) {
					const elem = this.selfRef.current;
					if (elem) (elem as any).style.top = '0';
					this.disconnectPopupResizeObserver();
					this.disconnectMutationObserver();
					return;
				}
				if (
					checkIfClassNameExistsInList(
						mutation.addedNodes as any,
						'webengage-push-down',
					)
				) {
					this.setState({ additionalPopupNodeLoaded: true });
				}
			}
		});
		// Scope to body and only watch structural changes — avoids firing on
		// every attribute mutation across the entire document.
		this.mutationObserver.observe(document.body, {
			childList: true,
			subtree: true,
		});

		if (getNodeFromClassName('webengage-push-down')) {
			this.setState({ additionalPopupNodeLoaded: true });
		}
	};

	disconnectMutationObserver = () => {
		this.mutationObserver?.disconnect();
		this.mutationObserver = null;
	};

	disconnectPopupResizeObserver = () => {
		this.popupResizeObserver?.disconnect();
		this.popupResizeObserver = null;
	};

	observePopupHeight = () => {
		const elem = this.selfRef.current;
		const additionalPopUpNode = getNodeFromClassName('webengage-push-down');
		if (!elem || !additionalPopUpNode) return;

		(elem as any).style.top = `${getHeightForContainerInPixels(
			additionalPopUpNode,
		)}px`;

		if (typeof ResizeObserver === 'undefined') return;

		this.popupResizeObserver = new ResizeObserver(entries => {
			const height = entries[0]?.contentRect?.height ?? 0;
			(elem as any).style.top = `${height}px`;
		});
		this.popupResizeObserver.observe(additionalPopUpNode as Element);
	};

	checkHowItWorksSection = () => {
		if (isServer()) return;
		if (
			!doesCurrentRouteIncludeString(
				CREATORS_CAMPAIGN_ROUTE,
				this.props.location,
			)
		) {
			if (this.state.showHowItWorksSection) {
				this.setState({ showHowItWorksSection: false });
			}
			return;
		}
		const exists = !!document.getElementById(HOW_IT_WORKS_SECTION_ID);
		if (this.state.showHowItWorksSection !== exists) {
			this.setState({ showHowItWorksSection: exists });
		}
	};

	hideOnBookingFlow = (currentPage: any, location: any) =>
		currentPage === PAGE_TYPE.BOOKING &&
		!doesCurrentRouteIncludeString(
			BOOKING_FLOW_STAGE.CONFIRMATION,
			location,
		) &&
		!doesCurrentRouteIncludeString('choose-alternative', location);

	shouldHideHeader = () => {
		const { currentPage, location } = this.props;

		// Check if confirmation page should hide header
		// Exclude if _pv_state=1 is present (payment verification flow)
		const isConfirmationPage = doesCurrentRouteIncludeString(
			'/confirmation',
			location,
		);
		const shouldHideConfirmationHeader =
			isConfirmationPage && location?.query?._pv_state !== '1';

		return (
			this.hideOnBookingFlow(currentPage, location) ||
			doesCurrentRouteIncludeString('buy-gift-credits', location) ||
			doesCurrentRouteIncludeString('post-covid', location) ||
			doesCurrentRouteIncludeString(
				'global-travel-reopening-tracker',
				location,
			) ||
			doesCurrentRouteIncludeString('supply-partner', location) ||
			doesCurrentRouteIncludeString('/profile/saved-cards', location) ||
			shouldHideConfirmationHeader
		);
	};

	shouldShowBackButton = () => {
		// @ts-expect-error TS(2339): Property 'pathname' does not exist on type 'Readon... Remove this comment to see the full error message
		const { location, pathname } = this.props;
		const travelGuidePage = doesCurrentRouteIncludeString(
			SHOW_CONTENT_PAGE_HASH,
			location,
		);

		const isInWebviewMode = getSourceFromUrl(location) === 'app';
		const isExperiencePage = isExperiencePageUrl(pathname);
		return (isInWebviewMode && isExperiencePage) || travelGuidePage;
	};

	selfRef = createRef();

	changeCurrencyOnClick = () => {
		const { setActiveModal } = this.props;
		setActiveModal(PROFILE_PAGE_MODAL.CURRENCY);
		removeBodyScroll(true);
	};

	changeLanguageOnClick = () => {
		const { setActiveModal } = this.props;
		setActiveModal(PROFILE_PAGE_MODAL.LANGUAGE);
		removeBodyScroll(true);
	};

	deactivateModal = () => {
		const { setActiveModal } = this.props;
		setActiveModal(null);
		removeBodyScroll(false);
	};

	getCurrencySelectorModal() {
		return (
			<PopUpSlide
				visible={this.props.activeModal === PROFILE_PAGE_MODAL.CURRENCY}
				ContainerClassName='confirmation-popup-content currency-popup-content'
				onClose={this.deactivateModal}
				isSelectorModal
				allowTouchEvents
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
		const {
			zState: { cities, currentCityCode },
		} = this.props;

		return (
			<PopUpSlide
				visible={this.props.activeModal === PROFILE_PAGE_MODAL.LANGUAGE}
				ContainerClassName='confirmation-popup-content language-popup-content'
				onClose={this.deactivateModal}
				isSelectorModal
				allowTouchEvents
			>
				<LanguageSelector
					deactivateModal={this.deactivateModal}
					isHeader
					citiesMap={cities}
					currentCityCode={currentCityCode ?? undefined}
				/>
			</PopUpSlide>
		);
	}

	searchIconClicked = () => {
		const { setActiveModal } = this.props;

		trackEvent({
			eventName: ANALYTICS_EVENTS.SEARCH.MWEB_TAPPED,
			Placement: SEARCH_LOCATION.TOP,
		});

		setActiveModal(PROFILE_PAGE_MODAL.SEARCH);
		removeBodyScroll(true);
		window.setTimeout(this.focusSearchInput, 0);
	};

	focusSearchInput = (attempt = 0) => {
		const searchInput = document.getElementById(UNIVERSAL_SEARCH_ID);
		if (searchInput) {
			searchInputFocusHandler({ searchInput, timeout: 320 });
			return;
		}

		if (attempt < 10) {
			window.setTimeout(() => this.focusSearchInput(attempt + 1), 50);
		}
	};

	render() {
		if (this.shouldHideHeader()) return null;
		const {
			currentPage,
			lang,
			zState,
			currencyCode,
			// @ts-expect-error TS(2339): Property 'languageMap' does not exist on type 'Rea... Remove this comment to see the full error message
			languageMap,
			// @ts-expect-error TS(2339): Property 'languageCode' does not exist on type 'Re... Remove this comment to see the full error message
			languageCode,
			// @ts-expect-error TS(2339): Property 'currenciesMap' does not exist on type 'R... Remove this comment to see the full error message
			currenciesMap,
			// @ts-expect-error TS(2339): Property 'router' does not exist on type 'Readonly... Remove this comment to see the full error message
			router,
			transparentBar,
			className = '',
			location,
			isAtTop,
			hideHeader,
			host,
		} = this.props;
		const { cities, currentCityCode } = zState;
		const { activeModal } = this.props;
		const isTheatrelandHost = isTheatreland({ host });
		const { showHowItWorksSection, shouldLoadNonCriticalWidgets } =
			this.state;
		if (!languageMap) return;
		const currency =
			currencyCode ||
			// @ts-expect-error TS(2538): Type 'undefined' cannot be used as an index type.
			cities?.[currentCityCode]?.country?.currency?.code ||
			USD_CURRENCY_CODE;
		const currencyLocalSymbol =
			currenciesMap?.[currency]?.localSymbol || '$';
		const languageText =
			languageMap
				// @ts-expect-error TS(7031): Binding element 'code' implicitly has an 'any' typ... Remove this comment to see the full error message
				.find(({ code }) => code === languageCode)
				?.code.toUpperCase() || (lang ? lang.toUpperCase() : 'EN');
		const isErrorPage = checkIfErrorPage(currentPage);
		const isStudentDiscountPage = checkIfStudentDiscountPage(currentPage);

		const travelGuidePage = doesCurrentRouteIncludeString(
			SHOW_CONTENT_PAGE_HASH,
			location,
		);
		const isGuaranteePage = doesCurrentRouteIncludeString(
			'/guarantee',
			location,
		);
		const isCreatorsCampaignPage = doesCurrentRouteIncludeString(
			CREATORS_CAMPAIGN_ROUTE,
			location,
		);

		const showHowItWorksButton =
			isCreatorsCampaignPage && !transparentBar && showHowItWorksSection;

		const isCollectionPage = currentPage === PAGE_TYPE.COLLECTION;
		const showOutline = isCollectionPage || (!isAtTop && !transparentBar);
		const isCurrencyModalActive =
			activeModal === PROFILE_PAGE_MODAL.CURRENCY;
		const isLanguageModalActive =
			activeModal === PROFILE_PAGE_MODAL.LANGUAGE;
		const isSearchModalActive = activeModal === PROFILE_PAGE_MODAL.SEARCH;

		return (
			<StyledMobileHeader
				className={classNames('mobile-header', className)}
				$currentPage={currentPage}
				$transparentBg={transparentBar}
				$isTravelGuidePage={travelGuidePage}
				$isAtTop={isAtTop}
				$showOutline={showOutline}
				$hideHeader={hideHeader}
				// @ts-expect-error TS(2769): No overload matches this call.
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
							{/* @ts-expect-error */}
							<Logo
								forceFullyWhitewash={transparentBar}
								opaqueBgOnWhitewash={isTheatrelandHost}
								clickUrl='/'
								resetCurrentCityOnClick
							/>
						</Conditional>
					</div>
					<div className='right'>
						<Conditional
							if={
								!isGuaranteePage &&
								!isStudentDiscountPage &&
								!this.showHeaderLanguageOnly() &&
								!isCreatorsCampaignPage
							}
						>
							<HeaderElementSection
								className={'search-icon'}
								onClick={this.searchIconClicked}
							>
								<SearchIcon
									stroke={
										!(transparentBar && !travelGuidePage) &&
										colors.GREY_DS.G2
									}
									role='img'
									aria-label={this.props.intl.t(
										'CITY_SEARCH_PAGE.HEADING',
									)}
								/>
							</HeaderElementSection>
						</Conditional>
						<Conditional if={showHowItWorksButton}>
							<HeaderElementSection
								onClick={() =>
									document
										.getElementById(HOW_IT_WORKS_SECTION_ID)
										?.scrollIntoView({ behavior: 'smooth' })
								}
							>
								<HowItWorksSection>
									{this.props.intl.t(
										'CREATORS_CAMPAIGN.HERO.HOW_IT_WORKS',
									)}
								</HowItWorksSection>
							</HeaderElementSection>
						</Conditional>
						<HeaderElementSection
							$whiteText={transparentBar && !travelGuidePage}
							onClick={this.changeLanguageOnClick}
							data-qa-marker='language-selector'
							aria-label={languageText}
						>
							<Conditional
								if={
									!isErrorPage &&
									!isGuaranteePage &&
									(!isStudentDiscountPage ||
										this.showHeaderLanguageOnly()) &&
									!isCreatorsCampaignPage
								}
							>
								<GlobeIcon
									isMobile={true}
									className='descriptionIcon'
									stroke={
										transparentBar &&
										!travelGuidePage &&
										colors.WHITE
									}
									role='img'
									aria-label={this.props.intl.t('LANGUAGE')}
								/>
								<span className='elementText'>
									{languageText}
								</span>
							</Conditional>
						</HeaderElementSection>
						<Conditional
							if={
								!isGuaranteePage &&
								!isStudentDiscountPage &&
								!this.showHeaderLanguageOnly() &&
								!isCreatorsCampaignPage
							}
						>
							<HeaderElementSection
								$whiteText={transparentBar && !travelGuidePage}
								onClick={this.changeCurrencyOnClick}
								data-qa-marker='currency-selector'
								aria-label={currencyLocalSymbol}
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
								<Conditional if={shouldLoadNonCriticalWidgets}>
									<CurrencyDisclaimerTooltip isMobile />
								</Conditional>
							</HeaderElementSection>
						</Conditional>
					</div>
					{!isErrorPage &&
						(!isStudentDiscountPage ||
							this.showHeaderLanguageOnly()) &&
						isLanguageModalActive &&
						this.getLanguageSelectorModal()}
					{!isStudentDiscountPage &&
						isCurrencyModalActive &&
						this.getCurrencySelectorModal()}
					<Conditional if={isSearchModalActive}>
						<UniversalSearch
							visible={isSearchModalActive}
							onClose={this.deactivateModal}
						/>
					</Conditional>
				</HeaderFirstRow>
			</StyledMobileHeader>
		);
	}
}

const HeaderElements = (props: Omit<HeaderElementsProps, 'intl'>) => {
	const intl = useIntlAdapter();
	return <HeaderElementsInner {...props} intl={intl} />;
};

const mapStateToProps = (state: any, ownProps: any) => {
	const {
		router: { query, pathname, asPath },
	} = ownProps;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const storeLang = getCurrentLanguageCode(state);
	const lang = String(storeLang || 'en').toLowerCase();
	const activeModal = getActiveModal(state);
	const localizedContentLanguageCode = getLocalizedContentLanguageCode(state);

	return {
		languageMap: getLanguages(state),
		languageCode: getCurrentLanguageCode(state),
		currentPage: getCurrentPage(state),
		lang,
		localizedContentLanguageCode,
		gtm: state?.gtm,
		currencyCode: getCurrentCurrency(state),
		currenciesMap: getCurrenciesMap(state),
		host: getHost(state),
		location,
		pathname,
		activeModal,
	};
};

const mapDispatchToProps = (dispatch: any) => ({
	setActiveModal(activeModal: string | null) {
		dispatch(setActiveModalInRedux(activeModal));
	},
	changeCurrency(args: Parameters<typeof changeCurrency>[0]) {
		dispatch(changeCurrency(args));
	},
});

const Header = withRouter(
	withZustandStore(
		connect(mapStateToProps, mapDispatchToProps)(HeaderElements),
		{
			selector: selectCityContext,
		},
	),
);

export default Header;
