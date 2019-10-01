import React from 'react';
import PropTypes from 'prop-types';
import {  withRouter } from 'react-router';
import Link from 'next/link';
import { connect } from 'react-redux';
import { List } from 'immutable';
import { Cookies, withCookies } from 'react-cookie';
import CitySelectorSearchStrip from 'Components/common/citySelectorSearchStrip';
import { fetchProductList } from 'Thunks/productList';
import { changeCity } from 'Actions/city';
import Conditional from 'Components/core/common/conditional';
import {
	CUSTOM_DIMENSIONS_KEYS,
	HEADOUT_SUPPORT_LINE,
	PAGE_TYPES,
	SEARCH_LOCATION,
} from 'Constants/constants';
import {
	getWhitelistedCategoryIds,
	isWhitelabel,
	showCategories,
} from 'Utils/hostUtils';
import LogUtils from 'Utils/logUtils';
import UrlUtils from 'Utils/urlUtils';
import StateUtils from 'Utils/stateUtils';
import Loader from 'Components/common/loader';
import HoverLink from 'Components/desktop/hoverLink';
import LinksDropdown from 'Components/desktop/linksDropdown';
import BrowseByCategories from 'Components/desktop/browseByCategories';
import {
	fetchCategoriesByCityCodeWithDepth,
	fetchSuperCategoriesAll,
} from 'Thunks/category';
import EmbedSVG from 'Components/core/common/embedSVG';
import CurrencySelector from 'Components/core/common/currencySelector';
import LanguageSelector from 'Components/core/common/languageSelector';
import Logo from './logo';
import Analytics from 'Utils/analytics';
import CategoryUtils from 'Utils/categoryUtils';
import HeaderLoginBoxWrapper from '../desktop/headerLoginBoxWrapper';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import noSSR from 'Components/core/common/noSSR';
import { isBookingFlowPage } from 'Utils/bookingFlowUtils';

class HeaderElements extends React.PureComponent {
	state = {
		headerClass: '',
	};

	componentDidMount() {
		const { onMountDispatch, currentCityCode } = this.props;
		onMountDispatch(currentCityCode);
	}

	componentDidUpdate(prevProps) {
		const { dispatchFromNonCities, currentCityCode } = this.props;
		if (
			typeof prevProps.currentCityCode === 'undefined' &&
			currentCityCode
		) {
			dispatchFromNonCities(currentCityCode);
		}
	}

	componentWillUnmount() {
		this.removeListeners();
	}

	getCollectionsClickUrl = () => {
		const { paramLang, currentCityCode } = this.props;
		const langPrefix = paramLang ? `/${paramLang}` : '';
		return `${langPrefix}/categories/${UrlUtils.getWebPathString(
			currentCityCode || 'NEW_YORK',
		)}`;
	};

	getProductClickUrl = () => {
		const { paramLang, currentCityCode } = this.props;
		const langPrefix = paramLang ? `/${paramLang}` : '';
		return `${langPrefix}/tours/${UrlUtils.getWebPathString(
			currentCityCode || 'NEW_YORK',
		)}?sort-type=POPULARITY`;
	};

	getFeedClickUrl = () => {
		const { currentCityCode, paramLang } = this.props;
		if (currentCityCode) {
			const langPrefix = paramLang ? `/${paramLang}` : '';
			return `${UrlUtils.getBaseUrl()}${langPrefix}/cities/${UrlUtils.getWebPathString(
				currentCityCode,
			)}`;
		}
		return UrlUtils.getBaseUrl();
	};

	getCurrencyLanguageText = () => {
		const {
			currencyCode,
			languageCode,
			citiesMap,
			currentCityCode,
			languageMap,
		} = this.props;
		const currencyText =
			currencyCode ||
			citiesMap.getIn([currentCityCode, 'country', 'currency', 'code']) ||
			'USD';
		const languageText =
			languageMap.getIn([languageCode, 'displayName']) || 'Language';
		Analytics.sendVariableToDataLayer({
			name: CUSTOM_DIMENSIONS_KEYS.CURRENCY,
			value: currencyText,
		});
		return (
			<div className='currency-dropdown'>
				<span>
					{languageText} / {currencyText}
				</span>
				<EmbedSVG
					path={this.tourListPageSVG}
					symbolID='down-no-tail-arrow'
				/>
			</div>
		);
	};

	getAppText = () => (
		<div className='app-dropdown'>
			<LSpan>{strings.CMN_DOWNLOAD_APP}</LSpan>
			<EmbedSVG path={this.headerSVG} symbolID='app-icon' />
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
				<Link
					to={CategoryUtils.getCategoryUrl({
						category: item,
						paramLang,
					})}
					className={'header-element-wrapper block'}
					key={item.get('id')}
				>
					<div className='header-element'>
						<span>{item.get('displayName')}</span>
					</div>
				</Link>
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
				<div className='categories-dropdown-small-text'>
					{strings.HD_BROWSE_BY}
				</div>
				<div className='categories-dropdown-large-text'>
					{strings.CATEGORIES}
					<EmbedSVG
						path={this.tourListPageSVG}
						symbolID='down-no-tail-arrow'
					/>
				</div>
			</div>
		) : (
			strings.HD_HEADOUT_PICKS
		);

		const headoutPicks = (
			<HoverLink
				to={this.getCollectionsClickUrl()}
				className={`header-element-wrapper block headout-picks-popup-div${
					currentCityCode ? ' browse-by-categories-popup' : ''
				} ${currentPage === PAGE_TYPES.COLLECTIONS ? 'selected' : ''}`}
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
					<LinksDropdown categoriesList={superCategories} />
				)}
			</HoverLink>
		);

		const bestSellers = (
			<Link
				to={this.getProductClickUrl()}
				className={`header-element-wrapper block ${
					currentPage === PAGE_TYPES.TOUR_LIST ? 'selected' : ''
				}`}
				key='best-sellers'
			>
				<div className='header-element'>
					<LSpan>{strings.HD_BEST_SELLERS}</LSpan>
				</div>
			</Link>
		);

		const topThreeCategories = this.getTopCategoriesLink(3);

		return new List([headoutPicks, bestSellers, ...topThreeCategories]);
	};

	cityChange = ({ cityCode: nextCityCode, cookies }) => {
		const {
			currentCityCode: prevCityCode,
			onCitySelected,
			onCityChange,
		} = this.props;
		const isSearchPage = this.checkIfSearchPage(this.props);
		if (isSearchPage && prevCityCode !== nextCityCode) {
			onCitySelected({ cityCode: nextCityCode, cookies });
		} else {
			onCityChange({ cityCode: nextCityCode, cookies });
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

	checkIfSearchPage = props => props.currentPage === PAGE_TYPES.SEARCH_LIST;

	componentName = 'header';

	scrollPos = 0;

	isScrollIncreasing = false;

	tourListPageSVG = require('Static/svg/tour-list-page.svg');

	headerSVG = require('Static/svg/header.svg');

	componentDidCatch(err, errInfo) {
		LogUtils.error(err, errInfo);
	}

	render() {
		const {
			landingUrl,
			fetchingStatus,
			currentPage,
			location,
			query,
			host,
			lang
		} = this.props;
		if (isBookingFlowPage({ currentPage, location })) {
			return null;
		}
		const { headerClass } = this.state;
		return (
			<div>
				<div className='header-wrapper'>
					<div className={`header ${headerClass}`.trim()}>
						<div className='header-first-row'>
							<div className='left'>
								<Logo clickUrl={landingUrl || '/'}  host={host} location={location}/>
								<div className='city-search-box-wrapper'>
									<CitySelectorSearchStrip
										searchLocation={SEARCH_LOCATION.TOP}
										onCityChange={this.cityChange}
										host={host}
										location={location}
										query={query}
										lang={lang}
									/>
								</div>
							</div>
							<div className='right'>
								<HeaderLoginBoxWrapper showWishlist={true} />
							</div>
							<Loader fetchingStatus={fetchingStatus} />
						</div>
						<div className='header-second-row'>
							<div className='left'>
								{this.getHeaderLeftItems()}
							</div>
							<div className='right'>
								<a
									href={'/help'}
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
										<LanguageSelector  	host={host}  location={location} query={query}/>
										<div className='spacing' />
										<CurrencySelector />
									</div>
								</HoverLink>
								<Conditional if={!isWhitelabel({ host })}>
									<HoverLink
										className={
											'header-element-wrapper block app-div extra-settings-popup-div app-popup-div'
										}
										text={this.getAppText()}
										isLink={true}
										to='/app'
									/>
								</Conditional>
							</div>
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
	cookies: PropTypes.instanceOf(Cookies).isRequired,
	host: PropTypes.string.isRequired,
};

const mapStateToProps = (state, ownProps) => {
	const currentCityCode = StateUtils.getCurrentCityCode(state);
	const paramLang = ownProps.lang;
	const location = {
		pathname: ownProps.pathname
	};
	// fallback to default number on non-cities page
	let categories;
	let superCategories;
	let categoryIds;
	let superCategoryIds;
	if (currentCityCode) {
		superCategoryIds =
			StateUtils.getSuperCategoryIdsByCityCode(state, currentCityCode) ||
			new List();
		categoryIds =
			StateUtils.getCategoryIdsByCityCode(state, currentCityCode) ||
			new List();
		superCategories = superCategoryIds
			.map(x => StateUtils.getCategory(state, x) || null)
			.filter(x => x !== null)
			.slice(0, 11);
		categories = categoryIds
			.map(x => StateUtils.getCategory(state, x) || null)
			.filter(x => x !== null);
	} else {
		categoryIds = StateUtils.getAllCategoryIds(state) || new List();
		categories = categoryIds
			.map(x => StateUtils.getCategory(state, x) || null)
			.filter(x => x !== null);
	}
	// limit categories to 16 max
	categories = categories.slice(0, 16);
	const user = StateUtils.getUser(state);
	return {
		currentPage: StateUtils.getCurrentPage(state),
		currentCityCode,
		languageCode: StateUtils.getCurrentLanguageCode(state),
		currencyCode: StateUtils.getCurrentCurrency(state),
		currentCityPhoneNumber: StateUtils.getCurrentCity(state)
			? StateUtils.getCurrentCity(state).get('phoneNumber')
			: HEADOUT_SUPPORT_LINE,
		fetchingStatus: StateUtils.getFetchingStatus(state),
		user,
		categoriesList: categories,
		superCategories,
		paramLang,
		location,
		languageMap: StateUtils.getLanguageMap(state),
		citiesMap: StateUtils.getCitiesMap(state),
		host: 'www.localhost.com',
		landingUrl: StateUtils.getUserLandingUrl(state),
		isBot: StateUtils.isBot(state),
	};
};
const mapDispatchToProps = (dispatch, ownProps) => ({
	onMountDispatch(cityCode) {
		if (cityCode) {
			dispatch(
				fetchCategoriesByCityCodeWithDepth({
					cityCode,
					depth: 3,
					lang: ownProps.lang,
				}),
			);
		} else {
			dispatch(fetchSuperCategoriesAll({ lang: ownProps.lang }));
		}
	},
	onCitySelected: ({ cityCode, cookies }) => {
		dispatch(changeCity({ cityCode, cookies }));
	},
	onCityChange({ cityCode, cookies }) {
		dispatch(changeCity({ cityCode, cookies }));
		dispatch(
			fetchCategoriesByCityCodeWithDepth({
				cityCode,
				depth: 3,
				lang: ownProps.lang,
			}),
		);
		dispatch(
			fetchProductList({
				cityCode,
				params: 'sort-type=TRENDING',
				lang: ownProps.lang,
			}),
		);
		dispatch(
			fetchProductList({
				cityCode,
				params: 'sort-type=POPULARITY',
				lang: ownProps.lang,
			}),
		);
	},
	dispatchFromNonCities(cityCode) {
		dispatch(
			fetchCategoriesByCityCodeWithDepth({
				cityCode,
				depth: 3,
				lang: ownProps.lang,
			}),
		);
	},
});

const Header = noSSR(
	withCookies(
		withRouter(
			connect(
				mapStateToProps,
				mapDispatchToProps,
			)(HeaderElements),
		),
	),
);

export default Header;
