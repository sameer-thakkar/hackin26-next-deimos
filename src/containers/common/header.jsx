import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import { connect } from 'react-redux';
import { List } from 'immutable';
import CitySelectorSearchStrip from 'Components/common/citySelectorSearchStrip';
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
	getCurrentCity,
	getCurrentCityCode,
	getCurrentCurrency,
	getCurrentLanguageCode,
	getCurrentPage,
	getDomainConfig,
	getFetchingStatus,
	getHost,
	getLanguageMap,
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
import CurrencySelector from '../desktop/currencySelector';
import LanguageSelector from '../desktop/languageSelector';
import Logo from './logo';
import { getCategoryUrl, showCategories } from 'Utils/categoryUtils';
import HeaderLoginBoxWrapper from '../desktop/headerLoginBoxWrapper';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import { isBookingFlowPage } from 'Utils/bookingFlowUtils';
import {
	checkIfClassNameExistsInList,
	getHeightForContainerInPixels,
	getNodeFromClassName,
} from 'Utils/gen';
import { isServer } from 'Utils/envUtils';
import { withReducers } from 'Store/injectReducers';
import { categoryStore, subCategories } from 'Reducers/category';
import { userStore } from 'Reducers/user';
import { productStore } from 'Reducers/product';
import { wishlistStore } from 'Reducers/wishlist';
import { DownNoTailArrowSvg } from 'Assets/svg/tourListPage';
import { ChevronDown } from 'Assets/svg/tourListPage';
import { AppIconSvg } from 'Assets/svg/header';

class HeaderElements extends React.Component {
	state = {
		headerClass: '',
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

	getCurrencyLanguageText = () => {
		const {
			currencyCode,
			languageCode,
			citiesMap,
			currentCityCode,
			languageMap,
		} = this.props;
		if (!citiesMap || !languageMap) return null;
		const currencyText =
			currencyCode ||
			citiesMap.getIn([currentCityCode, 'country', 'currency', 'code']) ||
			'USD';
		const languageText =
			languageMap.getIn([languageCode, 'displayName']) || 'Language';
		return (
			<div className='currency-dropdown'>
				<span>
					{languageText} / {currencyText}
				</span>
				<ChevronDown />
			</div>
		);
	};

	getAppText = () => (
		<div className='app-dropdown'>
			<LSpan>{strings.CMN_DOWNLOAD_APP}</LSpan>
			<AppIconSvg />
		</div>
	);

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
					className={'header-element-wrapper block'}
				>
					<div>
						<div className='header-element'>
							<span>{item.get('displayName')}</span>
						</div>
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
					{strings.CATEGORIES}
					<ChevronDown />
				</div>
			</div>
		) : (
			strings.HD_HEADOUT_PICKS
		);

		const headoutPicks = (
			<HoverLink
				href={this.getCollectionsClickHref()}
				to={this.getCollectionsClickUrl()}
				className={`header-element-wrapper block headout-picks-popup-div${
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
					className={`header-element-wrapper block ${
						currentPage === PAGE_TYPE.COLLECTION ? 'selected' : ''
					}`}
				>
					<div className='header-element'>
						<LSpan>{strings.HD_BEST_SELLERS}</LSpan>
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

	checkIfSearchPage = props => props.currentPage === PAGE_TYPE.SEARCH;

	shouldHideHeader = () => {
		const { currentPage, location } = this.props;
		return (
			isBookingFlowPage({ currentPage, location }) ||
			doesCurrentRouteIncludeString('/help', location) ||
			doesCurrentRouteIncludeString('/book/', location) ||
			doesCurrentRouteIncludeString('buy-gift-credits', location) ||
			doesCurrentRouteIncludeString('post-covid', location) ||
			doesCurrentRouteIncludeString(
				'global-travel-reopening-tracker',
				location,
			) ||
			doesCurrentRouteIncludeString('supply-partner', location) ||
			doesCurrentRouteIncludeString('/cities', location) ||
			doesCurrentRouteIncludeString('/bilink-generator', location)
		);
	};

	componentName = 'header';

	scrollPos = 0;

	isScrollIncreasing = false;

	selfRef = React.createRef();

	render() {
		if (this.shouldHideHeader()) return null;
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
		} = this.props;
		const { headerClass } = this.state;
		return (
			<div className='header-wrapper' ref={this.selfRef}>
				<div className={`header ${headerClass}`.trim()}>
					<div className='header-first-row'>
						<div className='left'>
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
							<Conditional if={showSearch}>
								<div className='city-search-box-wrapper'>
									<CitySelectorSearchStrip
										searchLocation={SEARCH_LOCATION.TOP}
										onCityChange={this.cityChange}
										host={host}
										location={location}
										query={query}
										lang={paramLang}
									/>
								</div>
							</Conditional>
						</div>
						<div className='right'>
							<HeaderLoginBoxWrapper showWishlist={true} />
						</div>
						<Loader fetchingStatus={fetchingStatus} />
					</div>
					<div className='header-second-row'>
						<div className='left'>{this.getHeaderLeftItems()}</div>
						<div className='right'>
							<a
								href={`${
									paramLang ? `/${paramLang}` : ''
								}/help`}
								className={
									'header-element-wrapper help-section block'
								}
								key={'help'}
							>
								<div className='header-element'>
									<span>{strings.HELP_PAGE.HELP}</span>
								</div>
							</a>
							<HoverLink
								className={
									'header-element-wrapper block currency-div extra-settings-popup-div currency-popup-div'
								}
								text={this.getCurrencyLanguageText()}
								isLink={false}
							>
								<div className='content-wrapper display-flex'>
									<LanguageSelector
										location={location}
										query={query}
										paramLang={paramLang}
									/>
									<div className='spacing' />
									<CurrencySelector
										location={location}
										query={query}
										paramLang={paramLang}
									/>
								</div>
							</HoverLink>
							<Conditional if={showDownloadHeadoutApp}>
								<HoverLink
									className={
										'header-element-wrapper block app-div extra-settings-popup-div app-popup-div'
									}
									text={this.getAppText()}
									isLink={true}
									to={`${
										paramLang ? `/${paramLang}` : ''
									}/app`}
									href={`${paramLang ? `/[lang]` : ''}/app`}
								/>
							</Conditional>
						</div>
					</div>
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
	languageMap: PropTypes.object,
	citiesMap: PropTypes.object,
	host: PropTypes.string.isRequired,
	showDownloadHeadoutApp: PropTypes.bool.isRequired,
	showSearch: PropTypes.bool.isRequired,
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
		languageMap: getLanguageMap(state),
		citiesMap: getCitiesMap(state),
		host: getHost(state),
		landingUrl: getUserLandingUrl(state),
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
