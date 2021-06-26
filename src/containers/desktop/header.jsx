import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import styled from 'styled-components';
import { connect } from 'react-redux';
import { List } from 'immutable';
import UniversalSearchStrip from 'Components/common/universalSearchStrip';
import DownloadAppSection from 'Components/desktop/downloadAppSection';
import { fetchProductList } from 'Thunks/productList';
import { changeCity } from 'Actions/city';
import Conditional from 'Components/common/conditional';
import {
	HEADOUT_SUPPORT_LINE,
	PAGE_TYPE,
	SEARCH_LOCATION,
	SORT_TYPE,
} from 'Constants/constants';
import { getWhitelistedCategoryIds } from 'Utils/hostUtils';
import { error } from 'Utils/logUtils';
import {
	constructCityURL,
	doesCurrentRouteIncludeString,
	getWebPathString,
} from 'Utils/urlUtils';
import {
	getAllCategoryIds,
	getCategory,
	getCategoryIdsByCityCode,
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
	getSuperCategoryIdsByCityCode,
	getUser,
	getUserLandingUrl,
	isBot,
} from 'Utils/stateUtils';
import Loader from 'Components/common/loader';
import HoverLink from 'Components/desktop/hoverLink';
import LinksDropdown from 'Components/desktop/linksDropdown';
import BrowseByCategories from 'Components/desktop/browseByCategories';
import {
	fetchCategoriesByCityCodeWithDepth,
	fetchSuperCategoriesAll,
} from 'Thunks/category';
import CurrencySelector from 'Containers/desktop/currencySelector';
import LanguageSelector from 'Containers/desktop/languageSelector';
import Logo from 'Containers/common/logo';
import { getCategoryUrl, showCategories } from 'Utils/categoryUtils';
import HeaderLoginBox from 'Containers/desktop/headerLoginBox';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import {
	checkIfClassNameExistsInList,
	getHeightForContainerInPixels,
	getNodeFromClassName,
} from 'Utils/gen';
import { isServer } from 'Utils/envUtils';
import { withReducers } from 'Store/injectReducers';
import { categoryStore, subCategories } from 'Reducers/category';
import { userStore } from 'Reducers/user';
import { wishlistStore } from 'Reducers/wishlist';
import {
	AppIconSvg,
	GlobeIcon,
	HamburgerIcon,
	HelpIcon,
} from 'Assets/svg/header';
import fonts from 'Static/typography/fonts';
import colors from 'Static/typography/colors';

const HeaderElementSection = styled.div`
	display: flex;
	margin-left: 0.6em;
	cursor: pointer;
	padding: 1.2em;
	position: relative;
	background: ${colors.WHITE};

	.descriptionIcon {
		width: 1.6em;
		height: 1.6em;
	}

	.elementText {
		font-size: 1.6em;
		font-family: ${fonts.AVENIR};
		font-weight: ${fonts.FONT_WEIGHT.NORMAL};
		color: ${colors.GREY['66']};
		line-height: 1em;
		margin-left: 0.4em;
	}

	.no-margin {
		margin-left: 0;
	}

	&:hover {
		background: ${colors.GREY['F8']};
		border-radius: 0.4em;
	}

	.helpIcon {
		width: 1.6em;
		height: 1.6em;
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
	border: 1px solid ${colors.GREY.E2};
	padding: 1.2em 0;
	left: 0;
	width: max-content;
	z-index: 99999;
	max-height: 60em;
	overflow-y: scroll;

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
		transition: height 200ms ease-in-out;
	}

	&.show-app-section {
		height: 25.5em;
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
`;

const AppDownloadSection = styled.div`
	display: flex;

	&:hover {
		.elementText {
			color: ${colors.PINK};
		}

		svg path {
			stroke: ${colors.PINK};
		}
	}

	.app-icon {
		width: 1.6em;
		height: 1.6em;
		cursor: pointer;
	}

	.elementText {
		font-size: 1.6em;
		font-family: ${fonts.AVENIR};
		font-weight: ${fonts.FONT_WEIGHT.NORMAL};
		color: ${colors.GREY['66']};
		line-height: 1em;
		margin-left: 0.4em;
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
	};

	componentDidMount() {
		const { onMountDispatch, currentCityCode } = this.props;
		onMountDispatch(currentCityCode);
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
	}

	componentDidUpdate(prevProps, prevState) {
		const { additionalPopupNodeLoaded } = this.state;
		const { dispatchFromNonCities, currentCityCode } = this.props;
		if (
			typeof prevProps.currentCityCode === 'undefined' &&
			currentCityCode
		) {
			dispatchFromNonCities(currentCityCode);
		}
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

	componentDidCatch(err, errInfo) {
		error(err, errInfo);
	}

	componentWillUnmount() {
		this.removeListeners();
	}

	setShowCurrencyDropdown = () => {
		this.setState({
			showCurrencyDropdown: !this.state.showCurrencyDropdown,
			showLanguageDropdown: false,
			showAppDownloadDropdown: false,
		});
	};

	setShowLanguageDropdown = () => {
		this.setState({
			showCurrencyDropdown: false,
			showLanguageDropdown: !this.state.showLanguageDropdown,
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

	getTopCategoriesLink = (numCategories = 3, filterCategoryIds) => {
		const { categoriesList, superCategories, paramLang } = this.props;
		const categories = superCategories || categoriesList;
		return categories
			.filter(
				cat =>
					!filterCategoryIds ||
					filterCategoryIds.contains(cat.get('id').toString()),
			)
			.slice(0, numCategories)
			.map(item => (
				<a
					href={getCategoryUrl({
						category: item,
						paramLang,
					})}
					key={item.get('id')}
					className={'header-element-wrapper'}
				>
					<div className='header-element'>
						<LSpan className={'header-element-text'}>
							{item.get('displayName')}
						</LSpan>
					</div>
				</a>
			));
	};

	getHeaderLeftItems = () => {
		const {
			superCategories,
			currentCityCode,
			host,
			currentPage,
			paramLang,
		} = this.props;
		if (!showCategories({ host }))
			return this.getTopCategoriesLink(
				3,
				new List(getWhitelistedCategoryIds({ host })),
			);
		const text = currentCityCode ? (
			<div className='categories-dropdown-header'>
				<div className='categories-dropdown-large-text'>
					<HamburgerIcon className={'menu-icon'} />
					<LSpan className={'header-element-text'}>
						{strings.ALL_CATEGORIES}
					</LSpan>
				</div>
			</div>
		) : (
			<a
				className={`header-element-wrapper ${
					currentPage === PAGE_TYPE.COLLECTION ? 'selected' : ''
				}`}
				href={this.getProductClickUrl()}
			>
				<div className='header-element'>
					<LSpan className='header-element-text'>
						{strings.HD_HEADOUT_PICKS}
					</LSpan>
				</div>
			</a>
		);

		const headoutPicks = (
			<HoverLink
				href={this.getCollectionsClickHref()}
				to={this.getCollectionsClickUrl()}
				className={`header-element-wrapper headout-picks-popup-div${
					currentCityCode ? ' browse-by-categories-popup' : ''
				} ${currentPage === PAGE_TYPE.COLLECTION ? 'selected' : ''}`}
				text={text}
				isLink={false}
				key='headout-picks'
			>
				{currentCityCode ? (
					<BrowseByCategories
						paramLang={paramLang}
						currentCityCode={currentCityCode}
						superCategories={superCategories}
					/>
				) : (
					<LinksDropdown
						categoriesList={superCategories}
						paramLang={paramLang}
					/>
				)}
			</HoverLink>
		);
		const bestSellers = (
			<Link
				href={`${this.props.paramLang ? '/[lang]' : ''}/tours/[city]`}
				as={this.getProductClickUrl()}
				key='best-sellers'
			>
				<a
					className={`header-element-wrapper ${
						currentPage === PAGE_TYPE.COLLECTION ? 'selected' : ''
					}`}
				>
					<div className='header-element'>
						<LSpan className='header-element-text'>
							{strings.HD_BEST_SELLERS}
						</LSpan>
					</div>
				</a>
			</Link>
		);

		const topThreeCategories = this.getTopCategoriesLink(3);

		return new List([headoutPicks, bestSellers, ...topThreeCategories]);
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

	removeListeners = () => {
		window.removeEventListener('scroll', this.scrollListener);
	};

	scrollListener = () => {
		this.scrollAction(window.scrollY);
	};

	scrollAction = scrollPos => {
		const { headerClass } = this.state;
		const shrinkHeaderClass = 'shrink-header';
		this.isScrollIncreasing = scrollPos > this.scrollPos;
		if (headerClass === '') {
			// header is expanded/full
			if (this.isScrollIncreasing && scrollPos >= this.scrollPos + 5) {
				// user is scrolling down
				// shrink the header to allow user to consume more content
				this.scrollPos = scrollPos;
				this.setState({ headerClass: shrinkHeaderClass });
			} else if (!this.isScrollIncreasing) {
				// user continues to scroll to top
				// update the scrollPos to see if he starts to scroll down next
				this.scrollPos = scrollPos;
			}
		} else if (headerClass === shrinkHeaderClass) {
			// header is shrinked
			if (!this.isScrollIncreasing && scrollPos <= this.scrollPos - 5) {
				// user is scrolling up
				// expand the header and show the user more navigation options
				this.scrollPos = scrollPos;
				this.setState({ headerClass: '' });
			} else if (this.isScrollIncreasing) {
				// user continues to scroll down and consume content
				// update the scrollPos to see if he starts going back to top after this
				this.scrollPos = scrollPos;
			}
		}
	};

	hideHeaderSecondRow = () => {
		const { location } = this.props;
		return (
			doesCurrentRouteIncludeString('buy-gift-credits', location) ||
			doesCurrentRouteIncludeString('/cities', location) ||
			doesCurrentRouteIncludeString('bilink-generator', location)
		);
	};

	checkIfSearchPage = props => props.currentPage === PAGE_TYPE.SEARCH;

	componentName = 'header';

	scrollPos = 0;

	isScrollIncreasing = false;

	selfRef = React.createRef();

	render() {
		const {
			showLanguageDropdown,
			showCurrencyDropdown,
			showAppDownloadDropdown,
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
		} = this.props;
		const currency =
			currencyCode ||
			citiesMap.getIn([currentCityCode, 'country', 'currency', 'code']) ||
			'USD';
		const currencyLocalSymbol =
			currenciesMap.getIn([currency, 'localSymbol']) || '$';
		const languageText =
			languageMap
				.find(({ code }) => code === languageCode)
				?.get('displayName') || strings.LANGUAGE;
		const { headerClass } = this.state;
		const showHeaderSecondRow = !this.hideHeaderSecondRow();
		return (
			<div className='header-wrapper' ref={this.selfRef}>
				<div className={`header ${headerClass}`.trim()}>
					<div className='header-first-row'>
						<Logo
							clickUrl={
								landingUrl ||
								constructCityURL({
									currentCityCode,
									citiesMap,
									lang: paramLang,
								})
							}
						/>
						<Conditional if={showSearch && showHeaderSecondRow}>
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
						<Conditional if={!(showSearch && showHeaderSecondRow)}>
							<GhostViewSection />
						</Conditional>
						<HeaderElementSection
							onClick={() => this.setShowLanguageDropdown()}
						>
							<GlobeIcon className='descriptionIcon' />
							<span className='elementText'>{languageText}</span>
							<Conditional if={showLanguageDropdown}>
								<DropdownContainer>
									<LanguageSelector
										location={location}
										query={query}
										paramLang={paramLang}
										languageCode={languageCode}
										onCloseModal={() =>
											this.setShowLanguageDropdown()
										}
									/>
								</DropdownContainer>
							</Conditional>
						</HeaderElementSection>
						<HeaderElementSection
							onClick={() => this.setShowCurrencyDropdown()}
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
							<Conditional if={showCurrencyDropdown}>
								<DropdownContainer className={'scrollable'}>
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
						<Link
							href={`${paramLang ? `/[lang]` : ''}/help`}
							as={`${paramLang ? `/${paramLang}` : ''}/help`}
						>
							<HeaderElementSection>
								<HelpIcon className='helpIcon' />
								<span className='elementText'>
									{strings.CMN_CONTACT.help}
								</span>
							</HeaderElementSection>
						</Link>
						<HeaderLoginBox showWishlist={true} />
						<Loader fetchingStatus={fetchingStatus} />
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
			</div>
		);
	}
}

HeaderElements.propTypes = {
	paramLang: PropTypes.string,
	currentPage: PropTypes.string.isRequired,
	currentCityCode: PropTypes.string,
	currencyCode: PropTypes.string,
	languageCode: PropTypes.string,
	landingUrl: PropTypes.string,
	currentCityPhoneNumber: PropTypes.string,
	onMountDispatch: PropTypes.func.isRequired,
	onCitySelected: PropTypes.func.isRequired,
	dispatchFromNonCities: PropTypes.func,
	booking: PropTypes.object,
	fetchingStatus: PropTypes.number.isRequired,
	onCityChange: PropTypes.func.isRequired,
	categoriesList: PropTypes.object,
	location: PropTypes.object,
	superCategories: PropTypes.object,
	languageMap: PropTypes.array,
	citiesMap: PropTypes.object,
	host: PropTypes.string.isRequired,
	showDownloadHeadoutApp: PropTypes.bool.isRequired,
	showSearch: PropTypes.bool.isRequired,
	handleSearchBarDropdown: PropTypes.func.isRequired,
	searchBarDropdownStatus: PropTypes.string.isRequired,
};

const mapStateToProps = (state, ownProps) => {
	const currentCityCode = getCurrentCityCode(state);
	const { location } = ownProps;
	const { query } = location;
	const { lang: paramLang } = query;
	// fallback to default number on non-cities page
	let categories;
	let superCategories;
	let categoryIds;
	let superCategoryIds;
	if (currentCityCode) {
		superCategoryIds =
			getSuperCategoryIdsByCityCode(state, currentCityCode) || new List();
		categoryIds =
			getCategoryIdsByCityCode(state, currentCityCode) || new List();
		superCategories = superCategoryIds
			.map(x => getCategory(state, x) || null)
			.filter(x => x !== null)
			.slice(0, 11);
		categories = categoryIds
			.map(x => getCategory(state, x) || null)
			.filter(x => x !== null);
	} else {
		categoryIds = getAllCategoryIds(state) || new List();
		categories = categoryIds
			.map(x => getCategory(state, x) || null)
			.filter(x => x !== null);
	}
	// limit categories to 16 max
	categories = categories.slice(0, 16);
	const user = getUser(state);
	return {
		currentCityCode,
		user,
		query,
		superCategories,
		paramLang,
		location,
		currentPage: getCurrentPage(state),
		languageCode: getCurrentLanguageCode(state),
		currencyCode: getCurrentCurrency(state),
		currentCityPhoneNumber: getCurrentCity(state)
			? getCurrentCity(state).get('phoneNumber')
			: HEADOUT_SUPPORT_LINE,
		fetchingStatus: getFetchingStatus(state),
		categoriesList: categories,
		languageMap: getLanguages(state),
		citiesMap: getCitiesMap(state),
		host: getHost(state),
		landingUrl: getUserLandingUrl(state),
		currenciesMap: getCurrenciesMap(state),
		isBot: isBot(state),
		showDownloadHeadoutApp: getDomainConfig(state, [
			'showDownloadHeadoutApp',
		]),
		showSearch: getDomainConfig(state, ['showSearch']),
	};
};

const mapDispatchToProps = (dispatch, ownProps) => ({
	onMountDispatch(cityCode) {
		if (cityCode) {
			dispatch(
				fetchCategoriesByCityCodeWithDepth({
					cityCode,
					depth: 3,
					lang: ownProps.paramLang,
				}),
			);
		} else {
			dispatch(fetchSuperCategoriesAll({ lang: ownProps.paramLang }));
		}
	},
	onCitySelected: ({ cityCode }) => {
		dispatch(changeCity({ cityCode }));
	},
	onCityChange({ cityCode }) {
		dispatch(changeCity({ cityCode }));
		dispatch(
			fetchCategoriesByCityCodeWithDepth({
				cityCode,
				depth: 3,
				lang: ownProps.paramLang,
			}),
		);
		dispatch(
			fetchProductList({
				cityCode,
				params: `sort-type=${SORT_TYPE.TRENDING}`,
				lang: ownProps.paramLang,
			}),
		);
		dispatch(
			fetchProductList({
				cityCode,
				params: `sort-type=${SORT_TYPE.POPULARITY}`,
				lang: ownProps.paramLang,
			}),
		);
	},
	dispatchFromNonCities(cityCode) {
		dispatch(
			fetchCategoriesByCityCodeWithDepth({
				cityCode,
				depth: 3,
				lang: ownProps.paramLang,
			}),
		);
	},
});

const reducers = {
	user: userStore,
	subCategories,
	categoryStore,
	wishlistStore,
};

const Header = withReducers(
	connect(mapStateToProps, mapDispatchToProps)(HeaderElements),
	reducers,
);

export default Header;
