import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import withCookies from 'HOC/withCookies';
import { List } from 'immutable';
import { changeCity } from 'Actions/city';
import { fetchProductList } from 'Thunks/productList';
import {
	getCityAndCategoryId,
	getApiQuery,
	getCategoryUrl,
} from 'Utils/categoryUtils';
import { getFilters, removeFilterKeys, replacePageQuery } from 'Utils/urlUtils';
import {
	getMockStore,
	getCitiesMap,
	getCategory,
	getSafeCategoryIds,
} from 'Utils/stateUtils';
import { changePage } from 'Actions/page';
import ProductCardInfiniteScrollWithTrust from 'Components/mobile/productCardInfiniteScrollWithTrust';
import CategoryTopCard from 'Components/common/categoryTopCard';
import DangerousHTML from 'Components/common/dangerousHTML';
import EmbedSvg from 'Components/common/embedSVG';
import {
	COLLECTION_TYPE,
	PAGE_TYPE,
	SAFETY_BANNERS_TYPE,
	SORT_ORDER,
	SORT_TYPE,
} from 'Constants/constants';
import {
	getTopProductIds,
	storeLastVisitedCategory,
	trackPageView,
} from 'Utils/analytics';
import Filters from 'Components/mobile/filters';
import FAB from 'Components/common/fAB';
import FilterTags from '../common/filterTags';
import PopUpSlide from 'Components/mobile/popUpSlide';
import PopUpSmall from 'Components/mobile/popUpSmall';
import SortOrders from 'Components/mobile/sortOrders';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import HelmetUtilities from 'Utils/helmetUtils';
import withAmp from 'HOC/withAmp';
import TourListPageSVG from 'Static/svg/tour-list-page.svg';
import Conditional from 'Components/common/conditional';
import SafeBanner from 'Components/common/safeBanner';
import CategoryLongForm from 'Components/common/categoryLongForm';

class CategoryPageElements extends React.Component {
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
		amp: PropTypes.bool,
		prismicCategoryContent: PropTypes.object,
	};

	state = {
		filterShow: false,
		sortShow: false,
		sentPageViewEvent: false,
	};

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
		this.setLastVisitedCategory(category);
		this.updateDocumentTitle();
		this.sendPageViewEvent();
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
		const { category } = this.props;
		this.updateDocumentTitle();
		if (prevProps.category !== category) {
			this.setLastVisitedCategory(category);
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
		const { filters, queryParams } = this.props;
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
		replacePageQuery(newQuery);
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

	getSortType = categoryUrl => {
		const { amp, filters } = this.props;
		const sortType = filters.get('sort-type');
		const sortOrder = filters.get('sort-order');
		let sortText = null;
		let sortSvg = null;
		switch (sortType) {
			case SORT_TYPE.POPULARITY: {
				sortText = strings.CP_SORT_POPULARITY;
				sortSvg = 'down-no-tail-arrow';
				break;
			}
			case SORT_TYPE.PRICE: {
				if (sortOrder === SORT_ORDER.ASC) {
					sortText = strings.CP_PRICE_LOW_HIGH;
					sortSvg = 'up-no-tail-arrow';
				} else if (sortOrder === SORT_ORDER.DESC) {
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

		const sortTypeButton = (
			<div className='results-sort' onClick={this.showSort}>
				{sortText ? <LSpan>{sortText}</LSpan> : null}
				{sortSvg ? (
					<EmbedSvg path={TourListPageSVG} symbolID={sortSvg} />
				) : null}
			</div>
		);

		if (amp) {
			return (
				<a className='block' href={categoryUrl}>
					{sortTypeButton}
				</a>
			);
		}
		return sortTypeButton;
	};

	setLastVisitedCategory = category => {
		if (category) {
			storeLastVisitedCategory(category);
		}
	};

	hideSort = () => {
		this.setState({ sortShow: false });
	};

	sendPageViewEvent = () => {
		const { categoryId, productIds } = this.props;
		const top10Products = getTopProductIds(productIds);
		trackPageView({
			pageType: PAGE_TYPE.COLLECTION,
			'Collection Type': COLLECTION_TYPE.CATEGORY,
			'Category Id': categoryId,
			...(Array.isArray(top10Products) &&
				top10Products.length && { 'Top 10 Products': top10Products }),
		});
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
			paramLang,
			safeCategoryIds,
			prismicCategoryContent,
			category,
			amp,
		} = this.props;
		if (!city) return null;
		const metaDataContent = this.getMetaDataContent();
		const { slices } = prismicCategoryContent || {};

		const categoryUrl = category
			? getCategoryUrl({
					category,
					paramLang,
					withBase: false,
					isAmp: false,
			  })
			: '';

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
						{this.getSortType(categoryUrl)}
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
					<FAB
						clickCallback={this.showFilter}
						ampClickUrl={categoryUrl}
					>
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
					<CategoryLongForm slices={slices} isAmp={amp} />
				</Conditional>
			</>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const { location } = ownProps;
	const { query } = ownProps.location;
	const params = query;
	const { cityCode, categoryId } = getCityAndCategoryId({
		store: getMockStore(state),
		location,
		params,
	});
	const queryParams = location.query;
	const apiQueryParams = getApiQuery({
		store: getMockStore(state),
		location,
		params,
	});
	const citiesMap = getCitiesMap(state);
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
	const category = categoryId ? getCategory(state, categoryId) : null;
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
	const safeCategoryIds = getSafeCategoryIds(state);
	return {
		location,
		params,
		paramLang: params.lang,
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
		dispatch(changePage(PAGE_TYPE.COLLECTION));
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

const CategoryPage = connectCategoryPage(
	withCookies(withAmp(CategoryPageElements)),
);

export { CategoryPage };
