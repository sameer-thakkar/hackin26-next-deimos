/* Node Dependencies */
import React from 'react';
import Router from 'next/router';
import dynamic from 'next/dynamic';
import PropTypes from 'prop-types';
import Link from 'next/link';
import styled, { keyframes } from 'styled-components';
import { connect } from 'react-redux';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import UniversalSearchStrip from 'Components/common/universalSearchStrip';
import DownloadAppSection from 'Components/desktop/downloadAppSection';
import Conditional from 'Components/common/conditional';
import Loader from 'Components/common/loader';
import HoverLink from 'Components/desktop/hoverLink';
import CurrencySelector from 'Containers/desktop/currencySelector';
import LanguageSelector from 'Containers/desktop/languageSelector';
import Logo from 'Containers/common/logo';
import HeaderLoginBox from 'Containers/desktop/headerLoginBox';
const CategoriesDropdownInformation = dynamic(
	() => import('Containers/desktop/categoriesDropdownInformation'),
	{
		ssr: false,
	},
);

/* Redux Store */
import { changeCity } from 'Actions/city';
import { fetchCategoriesByCityCode } from 'Thunks/categories';
import { fetchCollections } from 'Thunks/collections';

/* Constants */
import { strings } from 'Constants/strings';
import {
	ALL_COLLECTIONS,
	GLOBAL_CITY_CODE,
	HEADOUT_SUPPORT_LINE,
	HSID_DEFAULT_VALUE,
	PAGE_TYPE,
	SEARCH_LOCATION,
	SORT_TYPE,
} from 'Constants/constants';

/* Utilities */
import { error } from 'Utils/logUtils';
import {
	doesCurrentRouteIncludeString,
	getWebPathString,
} from 'Utils/urlUtils';
import {
	getCategoriesInfoByCityCode,
	getCitiesMap,
	getCurrenciesMap,
	getCurrentCity,
	getCurrentCityCode,
	getCurrentCurrency,
	getCurrentLanguageCode,
	getCurrentPage,
	getDomainConfig,
	getFetchingStatus,
	getHost,
	getLanguages,
	getSandboxID,
	getUser,
	getUserLandingUrl,
	isBot,
} from 'Utils/stateUtils';
import {
	getCollectionUrlAsPath,
	getCollectionUrlHref,
	getTopCollectionCardInfoByCityCode,
} from 'Utils/collectionsUtils';
import { showCategories } from 'Utils/categoryUtils';
import {
	checkIfClassNameExistsInList,
	checkIfErrorPage,
	checkIfStudentDiscountPage,
	getHeightForContainerInPixels,
	getNodeFromClassName,
	throttle,
} from 'Utils/gen';
import { isServer } from 'Utils/envUtils';
import { trackEvent } from 'Utils/analytics';
import { getSearchAdoptionExperimentVariant } from 'Utils/experiments/experimentUtils';

/* Assets */
import {
	AppIconSvg,
	HelpIcon,
	GlobeIcon,
	HamburgerIcon,
} from 'Assets/svg/header';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';
import { VARIANTS } from 'Constants/experiments';

const OverflowAnimation = keyframes`
	0% {
		overflow: hidden;
	}
	99% {
		overflow: hidden;
	}
	100% {
		overflow: visible;
	}
`;

const HeaderWrapperStyled = styled.div`
	position: fixed;
	top: 0;
	width: 100%;
	background-color: ${colors.WHITE};
	z-index: 100;
	transform: translateZ(0);
	border-bottom: ${props =>
		props.currentPage === PAGE_TYPE.HOME ||
		props.currentPage === PAGE_TYPE.CITY
			? 'none'
			: `1px solid ${colors.GREY_DS.G6}`};

	.header {
		min-width: 100em;
		max-width: 120em;
		margin: 0 auto;
		justify-content: space-between;
		padding-top: 1.6em;

		.header-first-row {
			display: flex;
			height: 4.8em;
			flex: 1;
			align-items: center;
			justify-content: space-between;
			margin-bottom: 1.6rem;

			.logo-wrapper {
				margin-right: 1.6em;
				display: flex;
				justify-content: center;
				flex-direction: column;

				.main-logo-wrapper {
					height: 24px;

					img {
						&.whitewash {
							filter: brightness(0) invert(1);
						}
					}
				}
			}

			.header-element-section-wrapper {
				display: flex;
				align-items: center;
			}

			.sign-out-link {
				line-height: 4em;
				margin-left: 4em;

				&:hover {
					color: ${colors.PURPS};
				}
			}

			.core-loading-dots {
				margin: 0 1.2em;
				width: auto;
			}
		}

		.left,
		.right {
			display: flex;
		}

		.highlightText {
			svg line {
				stroke: ${colors.PURPS} !important;
			}
		}

		.header-second-row {
			display: flex;
			justify-content: space-between;
			align-items: start;
			height: 4.8rem;
			transition: all 0.3s linear 0s;
			animation: ${OverflowAnimation} 300ms 1;

			.categories-dropdown-header {
				.categories-dropdown-small-text {
					font-size: 1.2rem;
				}

				.categories-dropdown-large-text {
					display: flex;
					align-items: center;
					font-size: 10px;

					svg {
						width: 1.6rem;
						height: 1.6rem;
						margin-right: 0.8rem;
						transform: translateY(1.5px);
					}
				}

				&:hover {
					.categories-dropdown-large-text {
						svg path {
							stroke: ${colors.PURPS};
						}

						svg line {
							stroke: ${colors.PURPS} !important;
						}

						color: ${colors.PURPS};
					}
				}
			}

			.popup-container {
				position: absolute;
				top: 0;
				display: flex;
				flex-direction: column;
				width: 100%;

				.popup-div {
					padding: 0;
					transform: scaleY(0);
					transform-origin: top;
					overflow: hidden;
					transition: all 0.2s ease-in-out 0s !important;
					opacity: 0;

					&.popup-center-align {
						align-self: center;
						left: auto;
					}

					&.popup-left-align {
						align-self: flex-start;
						left: auto;
					}

					&.popup-right-align {
						align-self: flex-end;
						right: auto;
					}
				}

				&.show-popup {
					.popup-div {
						overflow: visible;
						opacity: 1;
						transform: scaleY(1);
					}

					.currency-popup-div {
						overflow: auto;
					}
				}
			}
		}

		.header-element-wrapper {
			position: relative;
			font-size: 10px;
			margin-right: 3em;
			cursor: pointer !important;
			padding: 1.2rem 0;

			&:hover {
				span.header-element-text {
					color: ${colors.PURPS} !important;
				}
			}

			.header-element {
				cursor: pointer;
				white-space: nowrap;
				display: flex;
				align-items: center;
				justify-content: center;
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};

				&:hover {
					color: ${colors.PURPS};
				}

				&:hover {
					color: ${colors.PURPS};
				}
			}
		}
	}
`;

const HeaderElementSection = styled.div`
	display: flex;
	margin-left: 0.8rem;
	cursor: pointer;
	padding: 0.9rem 1.2rem 1.1rem;
	position: relative;
	background: ${colors.WHITE};
	align-items: center;
	justify-content: center;

	.descriptionIcon {
		width: 1.6em;
		height: 1.6em;
	}

	.elementText {
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		margin-left: 0.4rem;
	}

	.no-margin {
		margin-left: 0;
	}

	&:hover,
	&.selected {
		background: ${colors.GREY['F8']};
		border-radius: 0.4em;
	}

	.helpIcon {
		width: 1.6rem;
		height: 1.6rem;
	}
`;

const StyledSpan = styled.span`
	&.header-element-text {
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	}
`;

const GhostViewSection = styled.div`
	margin: 0;
	flex: 1;
	display: flex;
	height: 4.8em;
`;

const DropdownContainer = styled.div`
	display: flex;
	position: absolute;
	top: 4.8em;
	background: ${colors.WHITE};
	border-radius: 0.4em;
	padding: 1.2em 0;
	left: 0;
	width: max-content;
	z-index: 99999;
	max-height: 60em;
	overflow-y: auto;
	box-shadow: 0px 0px 1px rgba(0, 0, 0, 0.1), 0px 2px 8px rgba(0, 0, 0, 0.1);

	&.language-selector {
		width: 18rem;
	}

	&.fixed-width {
		width: 14.8em;
	}

	&.full-width {
		width: 100vw;
	}

	&.app-download-section {
		display: flex;
		flex: 1;
		top: 12em;
		height: 0;
		border: 0;
		padding: 0;
		transition: height 200ms ease-in-out !important;
		box-shadow: none;
	}

	&.show-app-section {
		height: 38.6rem;
		border-bottom: 1px solid ${colors.GREY['E2']};
	}

	&.scrollable {
		&::-webkit-scrollbar-track {
			background-color: transparent;
		}

		&::-webkit-scrollbar {
			width: 0.2em;
			height: 0.2em;
		}

		&::-webkit-scrollbar-thumb {
			background-color: ${colors.GREY['75']};
		}
	}

	&.hidden {
		display: none;
	}
`;

const AppDownloadSection = styled.div`
	display: flex;
	justify-content: center;
	align-items: center;
	padding: 1.2rem 0;

	&:hover {
		.elementText {
			color: ${colors.PURPS};
		}

		svg path {
			stroke: ${colors.PURPS};
		}
	}

	.app-icon {
		width: 1.6em;
		height: 1.6em;
		cursor: pointer;
	}

	.elementText {
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		margin-left: 0.4rem;
		cursor: pointer;
	}
`;

class HeaderElements extends React.Component {
	state = {
		headerClass: '',
		showLanguageDropdown: false,
		showCurrencyDropdown: false,
		showMoreElementsDropdown: false,
		showAppDownloadDropdown: false,
		selectedCategoryId: ALL_COLLECTIONS,
		searchAdoptionExperimentVariant: null,
		scrollPosition: 0,
	};

	componentDidMount() {
		const {
			currentCityCode,
			onFetchCategoriesByCityCode,
			onFetchCollections,
			paramLang,
			currentPage,
		} = this.props;
		onFetchCategoriesByCityCode({
			cityCode: currentCityCode || GLOBAL_CITY_CODE,
			lang: paramLang,
		});
		onFetchCollections({
			cityCode: currentCityCode || GLOBAL_CITY_CODE,
			lang: paramLang,
			limit: currentPage === PAGE_TYPE.ATTRACTIONS ? 100 : 20,
		});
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
							if (elem) {
								elem.style.top = '0';
							}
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
		window.addEventListener('scroll', throttle(this.scrollListenr, 100));
	}

	componentDidUpdate(prevProps, prevState) {
		const { additionalPopupNodeLoaded } = this.state;
		const {
			onFetchCategoriesByCityCode,
			currentCityCode,
			onFetchCollections,
			paramLang,
			currentPage,
		} = this.props;
		if (
			typeof prevProps.currentCityCode === 'undefined' &&
			currentCityCode
		) {
			onFetchCategoriesByCityCode({
				cityCode: currentCityCode,
				lang: paramLang,
			});
			onFetchCollections({
				cityCode: currentCityCode,
				lang: paramLang,
				limit: currentPage === PAGE_TYPE.ATTRACTIONS ? 100 : 20,
			});
		}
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

	componentDidCatch(err, errInfo) {
		error(err, errInfo);
	}

	componentWillUnmount() {
		window.removeEventListener('scroll', throttle(this.scrollListenr, 100));
	}

	scrollListenr = () => {
		const scrollY = window.scrollY;
		this.setState({ scrollPosition: scrollY });
	};

	getSearchExperimentVariant = () => {
		const { searchAdoptionExperimentVariant } = this.state;
		const { hsid } = this.props;

		if (hsid !== HSID_DEFAULT_VALUE && !searchAdoptionExperimentVariant) {
			const variant = getSearchAdoptionExperimentVariant({
				hsid,
			});
			this.setState({ searchAdoptionExperimentVariant: variant });
		}
	};

	setShowCurrencyDropdown = () => {
		this.setState({
			showCurrencyDropdown: !this.state.showCurrencyDropdown,
			showLanguageDropdown: false,
			showAppDownloadDropdown: false,
		});
	};

	setShowLanguageDropdown = languageDisplayOverrideFlag => {
		this.setState({
			showCurrencyDropdown: false,
			showLanguageDropdown:
				languageDisplayOverrideFlag !== undefined
					? languageDisplayOverrideFlag
					: !this.state.showLanguageDropdown,
			showAppDownloadDropdown: false,
		});
	};

	setShowAppDownloadDropdown = val => {
		if (this.timer && val) {
			clearTimeout(this.timer);
		}
		if (!val) {
			this.timer = setTimeout(() => {
				this.setState({ showAppDownloadDropdown: val });
			}, 40);
		} else {
			this.setState({
				showCurrencyDropdown: false,
				showLanguageDropdown: false,
				showMoreElementsDropdown: false,
				showAppDownloadDropdown: val,
			});
		}
	};

	getCollectionsClickUrl = () => {
		const { paramLang, currentCityCode } = this.props;
		const langPrefix = paramLang ? `/${paramLang}` : '';
		return `${langPrefix}/categories/${getWebPathString(
			currentCityCode || 'NEW_YORK',
		)}`;
	};

	getCollectionsClickHref = () => {
		const { paramLang } = this.props;
		const langPrefix = paramLang && paramLang !== 'en' ? `/[lang]` : '';
		return `${langPrefix}/categories/[city]`;
	};

	getProductClickUrl = () => {
		const { paramLang, currentCityCode } = this.props;
		const langPrefix = paramLang ? `/${paramLang}` : '';
		return `${langPrefix}/tours/${getWebPathString(
			currentCityCode || 'NEW_YORK',
		)}?sort-type=${SORT_TYPE.POPULARITY}`;
	};

	getTopCollectionsLink = () => {
		const { topCollectionsInfoByCityCode, paramLang: lang } = this.props;
		return (
			topCollectionsInfoByCityCode &&
			topCollectionsInfoByCityCode.map(collectionCardInfo => {
				const { id, displayName, urlSlugs } = collectionCardInfo;
				const collectionUrlAsPath = getCollectionUrlAsPath({
					urlSlugs,
					lang,
				});
				const collectionUrlHref = getCollectionUrlHref({
					id,
					lang,
				});
				return (
					<Link
						href={collectionUrlHref}
						as={collectionUrlAsPath}
						passHref
						key={id}
					>
						<a className={'header-element-wrapper'}>
							<div className='header-element'>
								<StyledSpan className={'header-element-text'}>
									{displayName}
								</StyledSpan>
							</div>
						</a>
					</Link>
				);
			})
		);
	};

	getHeaderLeftItems = () => {
		const { currentCityCode, host, currentPage, paramLang } = this.props;
		const { selectedCategoryId } = this.state;
		const changeCategory = category => {
			this.setState({ selectedCategoryId: category });
		};
		if (!showCategories({ host })) return null;
		const text = (
			<div className='categories-dropdown-header'>
				<div className='categories-dropdown-large-text'>
					<HamburgerIcon className={'menu-icon'} />
					<StyledSpan className={'header-element-text'}>
						{strings.ALL_CATEGORIES}
					</StyledSpan>
				</div>
			</div>
		);
		const headoutPicks = (
			<HoverLink
				href={this.getCollectionsClickHref()}
				to={this.getCollectionsClickUrl()}
				className={`header-element-wrapper headout-picks-popup-div browse-by-categories-popup ${
					currentPage === PAGE_TYPE.COLLECTION ? 'selected' : ''
				}`}
				changeCategory={changeCategory}
				text={text}
				isLink={false}
				key='headout-picks'
				isHeaderDropdown
			>
				<CategoriesDropdownInformation
					lang={paramLang}
					cityCode={currentCityCode || GLOBAL_CITY_CODE}
					selectedCategoryId={selectedCategoryId}
					setSelectedCategoryId={changeCategory}
					isHeaderDropdown
				/>
			</HoverLink>
		);
		const bestSellers = (
			<div
				href={`${this.props.paramLang ? '/[lang]' : ''}/tours/[city]`}
				onClick={() => {
					Router.push(this.getProductClickUrl());
				}}
				key='best-sellers'
			>
				<div
					className={`header-element-wrapper ${
						currentPage === PAGE_TYPE.COLLECTION ? 'selected' : ''
					}`}
				>
					<div className='header-element'>
						<StyledSpan className='header-element-text'>
							{strings.HD_BEST_SELLERS}
						</StyledSpan>
					</div>
				</div>
			</div>
		);

		const topThreeCollections = this.getTopCollectionsLink();
		return [
			headoutPicks,
			bestSellers,
			topThreeCollections && [...topThreeCollections],
		];
	};

	cityChange = ({ cityCode: nextCityCode }) => {
		const {
			currentCityCode: prevCityCode,
			onCitySelected,
			onCityChange,
		} = this.props;
		const isSearchPage = this.checkIfSearchPage(this.props);
		if (isSearchPage && prevCityCode !== nextCityCode) {
			onCitySelected({ cityCode: nextCityCode });
		} else {
			onCityChange({ cityCode: nextCityCode });
		}
	};

	hideHeaderSecondRow = () => {
		const { location } = this.props;
		return (
			doesCurrentRouteIncludeString('buy-gift-credits', location) ||
			doesCurrentRouteIncludeString('/cities', location) ||
			doesCurrentRouteIncludeString('bilink-generator', location) ||
			doesCurrentRouteIncludeString('/confirmation', location) ||
			doesCurrentRouteIncludeString('/alts-cancel', location) ||
			doesCurrentRouteIncludeString('/audio-guide', location) ||
			doesCurrentRouteIncludeString('/membership', location)
		);
	};

	showHeaderLanguageOnly = () => {
		const { location } = this.props;
		return doesCurrentRouteIncludeString('/audio-guide', location);
	};

	checkIfSearchPage = props => props.currentPage === PAGE_TYPE.SEARCH;

	selfRef = React.createRef();

	render() {
		const {
			showLanguageDropdown,
			showCurrencyDropdown,
			showAppDownloadDropdown,
			searchAdoptionExperimentVariant,
			scrollPosition,
		} = this.state;
		const {
			landingUrl,
			host,
			fetchingStatus,
			location,
			query,
			paramLang,
			currentCityCode,
			showDownloadHeadoutApp,
			showSearch,
			citiesMap,
			currencyCode,
			languageMap,
			languageCode,
			currenciesMap,
			setFetchNearbyCities,
			handleSearchBarDropdown,
			searchBarDropdownStatus,
			currentPage,
		} = this.props;
		const currency =
			currencyCode ||
			citiesMap?.[currentCityCode]?.country?.currency?.code ||
			'USD';
		const currencyLocalSymbol =
			currenciesMap?.[currency]?.localSymbol || '$';
		const languageText =
			languageMap.find(({ code }) => code === languageCode)
				?.displayName || strings.LANGUAGE;
		const { headerClass } = this.state;
		const showHeaderSecondRow = !this.hideHeaderSecondRow();
		const isErrorPage = checkIfErrorPage(currentPage);
		const isStudentDiscountPage = checkIfStudentDiscountPage(currentPage);
		const isTreatment =
			searchAdoptionExperimentVariant ===
			VARIANTS.SEARCH_ADOPTION_TREATMENT;
		const shouldShowSearchStrip =
			!!searchAdoptionExperimentVariant &&
			showSearch &&
			(isTreatment || currentPage !== PAGE_TYPE.CITY) &&
			((isTreatment && scrollPosition >= 360) ||
				currentPage !== PAGE_TYPE.HOME) &&
			!doesCurrentRouteIncludeString('/audio-guide', location);

		return (
			<HeaderWrapperStyled
				currentPage={currentPage}
				className='header-wrapper'
				ref={this.selfRef}
			>
				<div className={`header ${headerClass}`.trim()}>
					<div className='header-first-row'>
						<Logo clickUrl={landingUrl || '/'} />
						<Conditional if={shouldShowSearchStrip}>
							<UniversalSearchStrip
								searchLocation={SEARCH_LOCATION.TOP}
								onCityChange={this.cityChange}
								host={host}
								location={location}
								query={query}
								lang={paramLang}
								searchBarDropdownStatus={
									searchBarDropdownStatus
								}
								handleSearchBarDropdown={
									handleSearchBarDropdown
								}
								setFetchNearbyCities={setFetchNearbyCities}
							/>
						</Conditional>
						<div className='header-element-section-wrapper'>
							<Conditional
								if={!(showSearch && showHeaderSecondRow)}
							>
								<GhostViewSection />
							</Conditional>
							<Conditional if={!isErrorPage}>
								<HeaderElementSection
									className={`notranslate ${
										showLanguageDropdown ? 'selected' : ''
									}`}
									onClick={() =>
										this.setShowLanguageDropdown()
									}
								>
									<GlobeIcon className='descriptionIcon' />
									<span className='elementText'>
										{languageText}
									</span>

									<DropdownContainer
										className={`language-selector ${
											!showLanguageDropdown
												? 'hidden'
												: ''
										}`}
									>
										<LanguageSelector
											location={location}
											query={query}
											paramLang={paramLang}
											languageCode={languageCode}
											onCloseModal={() =>
												this.setShowLanguageDropdown(
													false,
												)
											}
										/>
									</DropdownContainer>
								</HeaderElementSection>
							</Conditional>
							<Conditional if={!this.showHeaderLanguageOnly()}>
								<Conditional if={!isStudentDiscountPage}>
									<HeaderElementSection
										className={
											showCurrencyDropdown
												? 'selected'
												: ''
										}
										onClick={() =>
											this.setShowCurrencyDropdown()
										}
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
											<span className='elementText'>
												{currency}
											</span>
										</Conditional>
										<Conditional if={showCurrencyDropdown}>
											<DropdownContainer
												className={'scrollable'}
											>
												<CurrencySelector
													location={location}
													query={query}
													paramLang={paramLang}
													currencyCode={currency}
													onCloseModal={() =>
														this.setShowCurrencyDropdown()
													}
												/>
											</DropdownContainer>
										</Conditional>
									</HeaderElementSection>
								</Conditional>
								<Link
									href={`${paramLang ? `/[lang]` : ''}/help`}
									as={`${
										paramLang ? `/${paramLang}` : ''
									}/help`}
									passHref
								>
									<a
										onClick={() =>
											trackEvent({
												eventName:
													'Help Navbar Button Clicked',
											})
										}
									>
										<HeaderElementSection>
											<HelpIcon className='helpIcon' />
											<span className='elementText'>
												{strings.CMN_CONTACT.help}
											</span>
										</HeaderElementSection>
									</a>
								</Link>
								<HeaderLoginBox showWishlist={true} />
								<Loader fetchingStatus={fetchingStatus} />
							</Conditional>
						</div>
					</div>
					{showHeaderSecondRow && (
						<div className='header-second-row'>
							<div className='left'>
								{this.getHeaderLeftItems()}
							</div>
							<div className='right'>
								<Conditional if={showDownloadHeadoutApp}>
									<AppDownloadSection
										onMouseEnter={() =>
											this.setShowAppDownloadDropdown(
												true,
											)
										}
										onMouseLeave={() =>
											this.setShowAppDownloadDropdown(
												false,
											)
										}
									>
										<AppIconSvg className='app-icon' />
										<span className='elementText'>
											{strings.CMN_DOWNLOAD_APP}
										</span>
										<DropdownContainer
											className={`full-width app-download-section ${
												showAppDownloadDropdown
													? 'show-app-section'
													: ''
											}`}
										>
											<DownloadAppSection />
										</DropdownContainer>
									</AppDownloadSection>
								</Conditional>
							</div>
						</div>
					)}
				</div>
			</HeaderWrapperStyled>
		);
	}
}

HeaderElements.propTypes = {
	paramLang: PropTypes.string,
	currentPage: PropTypes.string,
	currentCityCode: PropTypes.string,
	currencyCode: PropTypes.string,
	languageCode: PropTypes.string,
	landingUrl: PropTypes.string,
	currentCityPhoneNumber: PropTypes.string,
	onMountDispatch: PropTypes.func,
	onCitySelected: PropTypes.func,
	dispatchFromNonCities: PropTypes.func,
	booking: PropTypes.object,
	fetchingStatus: PropTypes.number,
	onCityChange: PropTypes.func,
	categoriesByCityCode: PropTypes.array,
	location: PropTypes.object,
	superCategories: PropTypes.object,
	languageMap: PropTypes.array,
	citiesMap: PropTypes.object,
	host: PropTypes.string,
	showDownloadHeadoutApp: PropTypes.bool,
	showSearch: PropTypes.bool,
	handleSearchBarDropdown: PropTypes.func,
	searchBarDropdownStatus: PropTypes.string,
};

const mapStateToProps = (state, ownProps) => {
	const currentCityCode = getCurrentCityCode(state);
	const { location } = ownProps;
	const { query } = location;
	const { lang: paramLang } = query;
	const user = getUser(state);
	return {
		currentCityCode,
		user,
		query,
		paramLang,
		location,
		currentPage: getCurrentPage(state),
		languageCode: getCurrentLanguageCode(state),
		currencyCode: getCurrentCurrency(state),
		currentCityPhoneNumber: getCurrentCity(state)
			? getCurrentCity(state)?.phoneNumber
			: HEADOUT_SUPPORT_LINE,
		fetchingStatus: getFetchingStatus(state),
		languageMap: getLanguages(state),
		citiesMap: getCitiesMap(state),
		host: getHost(state),
		landingUrl: getUserLandingUrl(state),
		currenciesMap: getCurrenciesMap(state),
		categoriesByCityCode: getCategoriesInfoByCityCode(
			state,
			currentCityCode,
		),
		topCollectionsInfoByCityCode: getTopCollectionCardInfoByCityCode(
			state,
			currentCityCode,
		),
		isBot: isBot(state),
		showDownloadHeadoutApp:
			getDomainConfig(state)?.['showDownloadHeadoutApp'],
		showSearch: getDomainConfig(state)?.['showSearch'],
		hsid: getSandboxID(state),
	};
};

const mapDispatchToProps = {
	onFetchCategoriesByCityCode: fetchCategoriesByCityCode,
	onCitySelected: changeCity,
	onFetchCollections: fetchCollections,
};

const Header = connect(mapStateToProps, mapDispatchToProps)(HeaderElements);

export default Header;
