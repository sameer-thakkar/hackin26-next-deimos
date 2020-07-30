import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { List } from 'immutable';
import withCookies from 'HOC/withCookies';
import { changeCity } from 'Actions/city';
import { fetchProductList } from 'Thunks/productList';
import CategoryUtils from 'Utils/categoryUtils';
import { getFilters, removeFilterKeys, replacePageQuery } from 'Utils/urlUtils';
import StateUtils from 'Utils/stateUtils';
import { changePage } from 'Actions/page';
import ProductCardInfiniteScrollWithTrust from 'Components/mobile/productCardInfiniteScrollWithTrust';
import CategoryTopCard from 'Components/common/categoryTopCard';
import DangerousHTML from 'Components/core/common/dangerousHTML';
import EmbedSvg from 'Components/core/common/embedSVG';
import {
	PAGE_TYPES,
	SAFETY_BANNERS_TYPE,
	SORT_ORDER,
	SORT_TYPE,
} from 'Constants/constants';
import Analytics from 'Utils/analytics';
import Filters from 'Components/mobile/filters';
import FAB from 'Components/core/common/fAB';
import FilterTags from '../common/filterTags';
import PopUpSlide from 'Components/core/mobile/popUpSlide';
import PopUpSmall from 'Components/core/mobile/popUpSmall';
import SortOrders from 'Components/mobile/sortOrders';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import AnalyticsUtils from 'Utils/analyticsUtils';
import HelmetUtilities from 'Utils/helmetUtils';
import SafeBanner from 'Components/common/safeBanner';
import Conditional from 'Components/core/common/conditional';
import CategoryLongForm from 'Components/common/categoryLongForm';

const { POPULARITY, PRICE } = SORT_TYPE;
const { ASC, DESC } = SORT_ORDER;

class CategoryPageElements extends React.PureComponent {
	static propTypes = {
		params: PropTypes.object,
		queryParams: PropTypes.object,
		apiQueryParams: PropTypes.string,
		citiesMap: PropTypes.object,
		city: PropTypes.object,
		productIds: PropTypes.object,
		nextPageUrl: PropTypes.string,
		totalItems: PropTypes.number,
		category: PropTypes.object,
		categoryId: PropTypes.string.isRequired,
		categoriesMap: PropTypes.object,
		onMountDispatch: PropTypes.func.isRequired,
		showMorePressed: PropTypes.func.isRequired,
		onUrlChange: PropTypes.func.isRequired,
		totalExperiencesWithoutFilters: PropTypes.number,
		filters: PropTypes.object,
		isFetching: PropTypes.bool,
		cookies: PropTypes.object,
		prismicCategoryContent: PropTypes.object,
	};

	constructor(props) {
		super(props);
		this.state = {
			filterShow: false,
			sortShow: false,
		};

		this.tourListPageSVG = require('Static/svg/tour-list-page.svg');
		this.notFoundSVG = require('Static/svg/alert.svg');
	}

	componentDidMount() {
		const {
			city,
			apiQueryParams,
			nextPageUrl,
			cookies,
			category,
			onMountDispatch,
		} = this.props;
		if (city) {
			onMountDispatch({
				cityCode: city.get('cityCode'),
				params: apiQueryParams,
				nextPageUrl,
				cookies,
			});
		}
		this.sendPageView();
		this.setLastVisitedCategory(category);
		this.updateDocumentTitle();
		// Analytics Mobile Events # Category Viewed
		this.sendAnalyticsEvent();
	}

	componentWillReceiveProps(nextProps) {
		if (
			nextProps.city.get('cityCode') !==
				this.props.city.get('cityCode') ||
			nextProps.apiQueryParams !== this.props.apiQueryParams
		) {
			const { city: nextCity, apiQueryParams: nextParams } = nextProps;
			this.props.onUrlChange({
				nextCityCode: nextCity.get('cityCode'),
				nextParams,
			});
		}
	}

	componentDidUpdate(prevProps) {
		const { category, productIds } = this.props;
		this.updateDocumentTitle();
		if (prevProps.category !== category) {
			this.setLastVisitedCategory(category);
		}
		if (prevProps.productIds !== productIds) {
			this.sendAnalyticsEvent();
		}
	}

	onShowMorePressed = () => {
		const {
			showMorePressed,
			apiQueryParams,
			city,
			nextPageUrl,
		} = this.props;
		showMorePressed({
			cityCode: city.get('cityCode'),
			params: apiQueryParams,
			nextPageUrl,
		});
	};

	onSortFiltersChanged = (sortType, sortOrder) => {
		const { filters, queryParams, location } = this.props;
		const { asPath, pathname } = location;
		let newFilters = filters;
		if (!sortType || !sortOrder) {
			newFilters = newFilters.delete('sort-type').delete('sort-order');
		}
		newFilters = newFilters
			.set('sort-type', sortType)
			.set('sort-order', sortOrder);
		const queryWithoutFilters = removeFilterKeys(queryParams);
		const newQuery = { ...queryWithoutFilters, ...newFilters.toJS() };
		this.hideSort();
		replacePageQuery(pathname, asPath, newQuery);
	};

	getTopCategoryCard() {
		const { city, totalExperiencesWithoutFilters, category } = this.props;
		const cityDisplayName = strings.formatString(
			strings.CP_TOP_CARD_DESC,
			totalExperiencesWithoutFilters || '',
			city.get('displayName'),
		);

		return category ? (
			<CategoryTopCard
				heading={category.get('displayName')}
				cityName={cityDisplayName}
				imageURL={category.get('cardImageUrl')}
				imageWidth={480}
				imageHeight={100}
			/>
		) : null;
	}

	getMetaDataContent() {
		const { category } = this.props;
		return (category && category.get('longFormDescription')) || '';
	}

	getResultsText = () => {
		const { totalItems, filters, isFetching, category } = this.props;
		const newFilters = filters.delete('sort-type').delete('sort-order'); // remove sorting
		if (category && newFilters.size === 0) {
			return <span className='results-text' />;
		}
		return !isFetching || totalItems ? (
			<span className='results-text'>
				<strong>{totalItems}</strong> experience(s)
			</span>
		) : (
			<span className='results-text' />
		);
	};

	getSortType = () => {
		const sortType = this.props.filters.get('sort-type');
		const sortOrder = this.props.filters.get('sort-order');
		let sortText = null;
		let sortSvg = null;
		switch (sortType) {
			case POPULARITY: {
				sortText = strings.CP_SORT_POPULARITY;
				sortSvg = 'down-no-tail-arrow';
				break;
			}
			case PRICE: {
				if (sortOrder === ASC) {
					sortText = strings.CP_PRICE_LOW_HIGH;
					sortSvg = 'up-no-tail-arrow';
				} else if (sortOrder === DESC) {
					sortText = strings.CP_PRICE_HIGH_LOW;
					sortSvg = 'down-no-tail-arrow';
				}
				break;
			}
			default: {
				sortText = strings.CPF_SORT_BY;
				sortSvg = 'down-no-tail-arrow';
				break;
			}
		}
		return (
			<div className='results-sort' onClick={this.showSort}>
				{sortText ? <LSpan>{sortText}</LSpan> : null}
				{sortSvg ? (
					<EmbedSvg path={this.tourListPageSVG} symbolID={sortSvg} />
				) : null}
			</div>
		);
	};

	setLastVisitedCategory = (category) => {
		if (category) {
			AnalyticsUtils.storeLastVisitedCategory(category);
		}
	};

	hideSort = () => {
		this.setState({ sortShow: false });
	};

	sendPageView = () => {
		Analytics.sendPageView({
			pageType: Analytics.PageTypes.TOUR_LIST_SCREEN,
		});
	};

	sendAnalyticsEvent = () => {
		const { categoryId, productIds } = this.props;
		const top10Products = AnalyticsUtils.getTopProductIds(productIds);
		// Analytics Mobile Events # Category Viewed
		if (Array.isArray(top10Products) && top10Products.length) {
			Analytics.trackEvent({
				eventName: 'Category Viewed',
				pageType: 'Category',
				categoryId,
				top10Products,
			});
		}
	};

	showFilter = () => {
		this.setState({ filterShow: true });
	};

	showSort = () => {
		this.setState({ sortShow: true });
	};

	hideFilter = () => {
		this.setState({ filterShow: false });
	};

	updateDocumentTitle() {
		const { category, params } = this.props;
		const { lang = 'en' } = params;
		if (!category) {
			return;
		}
		const { language: categoryLang, title: categoryTitle } = category;
		if (
			categoryLang.toUpperCase() === lang.toUpperCase() &&
			categoryTitle
		) {
			document.title = categoryTitle;
		}
	}

	render() {
		const {
			city,
			apiQueryParams,
			nextPageUrl,
			filters,
			isFetching,
			productIds,
			categoryId,
			helmetFunctions,
			location,
			safeCategoryIds,
			prismicCategoryContent,
			category,
		} = this.props;
		if (!city) return null;
		const metaDataContent = this.getMetaDataContent();
		const { slices } = prismicCategoryContent || {};

		return (
			<>
				<div className='tourlist-wrapper'>
					<HelmetUtilities {...helmetFunctions} />
					<div className='top-category-card-wrapper'>
						{this.getTopCategoryCard()}
					</div>
					<Conditional if={safeCategoryIds.includes(categoryId)}>
						<div className='safe-banner-wrapper'>
							<SafeBanner
								isMobile
								type={SAFETY_BANNERS_TYPE.CATEGORY_PAGE}
								heading={strings.SAFE_EXPERIENCE.MOBILE_HEADING}
							/>
						</div>
					</Conditional>
					<FilterTags location={location} />
					<div className='results-head'>
						{this.getResultsText()}
						{this.getSortType()}
					</div>
					<div className='sort-filter-popup'>
						<PopUpSmall
							visible={this.state.sortShow}
							onClose={this.hideSort}
						>
							<h3 className='sort-filter-head'>Sort By</h3>
							<SortOrders
								onChange={this.onSortFiltersChanged}
								filters={filters}
								productIds={productIds}
							/>
						</PopUpSmall>
					</div>
					<div className='feed-container'>
						{productIds.size === 0 && !isFetching ? (
							<center>
								<EmbedSvg
									path={this.notFoundSVG}
									symbolID='notfound'
								/>
								;<p>No results found</p>
							</center>
						) : (
							<ProductCardInfiniteScrollWithTrust
								productIds={productIds}
								loadMore={this.onShowMorePressed}
								showCityName={false}
								nextPageUrl={nextPageUrl}
								imagesInView={2}
								category={category}
								cityName={city.get('displayName')}
							/>
						)}
					</div>
					<div className='bottom-wrapper hidden-div'>
						{metaDataContent ? (
							<div className='collection-content-wrapper'>
								<DangerousHTML
									html={metaDataContent}
									className='collection-content'
								/>
							</div>
						) : null}
					</div>
					<FAB clickCallback={this.showFilter}>
						<EmbedSvg
							path={this.tourListPageSVG}
							symbolID='filter-icon-2'
						/>
						<LSpan>
							<strong>{strings.CPF_TITLE}</strong>
						</LSpan>
					</FAB>
					<PopUpSlide
						visible={this.state.filterShow}
						heading={strings.CPF_TITLE}
						onClose={this.hideFilter}
					>
						<Filters
							location={location}
							pageParams={apiQueryParams}
							onApply={this.hideFilter}
							productIds={productIds}
							categoryId={categoryId}
						/>
					</PopUpSlide>
				</div>
				<Conditional if={slices}>
					<CategoryLongForm slices={slices} />
				</Conditional>
			</>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const { location } = ownProps;
	const { query } = ownProps.location;
	const params = query;
	const { cityCode, categoryId } = CategoryUtils.getCityAndCategoryId({
		store: StateUtils.getMockStore(state),
		location,
		params,
	});
	const queryParams = location.query;
	const apiQueryParams = CategoryUtils.getApiQuery({
		store: StateUtils.getMockStore(state),
		location,
		params,
	});
	const citiesMap = StateUtils.getCitiesMap(state);
	const city = citiesMap.get(cityCode);
	const filters = getFilters(location);
	const productIds =
		state.getIn([
			'productList',
			cityCode,
			apiQueryParams,
			'productIdList',
		]) || new List();
	const nextPageUrl =
		state.getIn([
			'productList',
			cityCode,
			apiQueryParams,
			'lastUpdatedPageInfo',
			'nextUrl',
		]) || null;
	const totalItems =
		state.getIn([
			'productList',
			cityCode,
			apiQueryParams,
			'lastUpdatedPageInfo',
			'total',
		]) || null;
	const categoryIds =
		state.getIn(['categories', cityCode, 'categoryIdList']) || null;
	const category = categoryId
		? StateUtils.getCategory(state, categoryId)
		: null;
	const totalExperiencesWithoutFilters = state.getIn([
		'productList',
		cityCode,
		apiQueryParams,
		'metaData',
		'unFilteredMetaData',
		'totalCount',
	]);
	const isFetching =
		state.getIn(['productList', cityCode, apiQueryParams, 'isFetching']) ||
		false;
	const safeCategoryIds = StateUtils.getSafeCategoryIds(state);
	return {
		location,
		params,
		queryParams,
		apiQueryParams,
		citiesMap,
		city,
		productIds,
		nextPageUrl,
		totalItems,
		categoryIds,
		category,
		totalExperiencesWithoutFilters,
		filters,
		isFetching,
		categoryId,
		safeCategoryIds,
	};
};

const mapDispatchToProps = (dispatch, ownProps) => ({
	onMountDispatch({ cityCode, params, nextPageUrl, cookies }) {
		dispatch(changeCity({ cityCode, cookies }));
		dispatch(changePage(PAGE_TYPES.TOUR_LIST));
		dispatch(
			fetchProductList({
				cityCode,
				params,
				nextPageUrl,
				lang: ownProps.params.lang,
			}),
		);
	},
	showMorePressed({ cityCode, params, nextPageUrl }) {
		dispatch(
			fetchProductList({
				cityCode,
				params,
				nextPageUrl,
				lang: ownProps.params.lang,
			}),
		);
	},
	onUrlChange({ nextCityCode: cityCode, nextParams: params }) {
		dispatch(
			fetchProductList({ cityCode, params, lang: ownProps.params.lang }),
		);
	},
});

const connectCategoryPage = connect(mapStateToProps, mapDispatchToProps);

const CategoryPage = connectCategoryPage(withCookies(CategoryPageElements));

export { CategoryPage };
