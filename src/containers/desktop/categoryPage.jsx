import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { List } from 'immutable';
import { withRouter } from 'react-router';
import { Cookies, withCookies } from 'react-cookie';
import exitIntentDetector from 'ouibounce';
import { changeCity } from 'Actions/city';
import { fetchProductList } from 'Thunks/productList';
import {
	fetchCategoriesByCityCodeWithDepth,
	fetchCategoriesByIdWithDepth,
} from 'Thunks/category';
import CategoryUtils from 'Utils/categoryUtils';
import UrlUtils from 'Utils/urlUtils';
import StateUtils from 'Utils/stateUtils';
import { changePage } from 'Actions/page';
import Filters from 'Components/desktop/filters';
import { SortOrders } from 'Components/desktop/sortOrders';
import ProductCardGrid from 'Components/common/productCardGrid';
import CategoryTopCard from 'Components/common/categoryTopCard';
import DangerousHTML from 'Components/core/common/dangerousHTML';
import { PAGE_TYPES } from 'Constants/constants';
import Analytics from 'Utils/analytics';
import asDesktopServerPage from 'Server/desktop/asDesktopServerPage';
import ProductsNotFound from 'Components/desktop/productsNotFound';
import WishlistModal from 'Components/desktop/wishlistModal';
import AnalyticsUtils from 'Utils/analyticsUtils';

class CategoryPageElements extends Component {
	static propTypes = {
		params: PropTypes.object.isRequired,
		location: PropTypes.object.isRequired,
		city: PropTypes.object.isRequired,
		queryParams: PropTypes.string.isRequired,
		offset: PropTypes.number,
		limit: PropTypes.number,
		categoryId: PropTypes.string.isRequired,
		onMountDispatch: PropTypes.func.isRequired,
		productIds: PropTypes.instanceOf(List).isRequired,
		showMorePressed: PropTypes.func.isRequired,
		onUrlChange: PropTypes.func.isRequired,
		filters: PropTypes.object.isRequired,
		nextPageUrl: PropTypes.string,
		prevPageUrl: PropTypes.string,
		nextOffset: PropTypes.number,
		prevOffset: PropTypes.number,
		currentPageUrl: PropTypes.string,
		isLoading: PropTypes.bool.isRequired,
		category: PropTypes.object,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
	};

	componentDidMount() {
		const {
			city,
			queryParams,
			nextPageUrl,
			offset,
			category,
			cookies,
		} = this.props;
		const cityCode = city.get('cityCode');
		this.setLastVisitedCategory(category);
		this.props.onMountDispatch({
			cityCode,
			queryParams,
			offset,
			nextPageUrl,
			category,
			cookies,
		});
		this.updateDocumentTitle();
		// Analytics Desktop Events # Category Viewed
		Analytics.sendPageView({
			pageType: Analytics.PageTypes.TOUR_LIST_SCREEN,
		});
		this.sendAnalyticsEvent();
	}

	componentDidUpdate(prevProps) {
		const {
			category,
			city,
			onUrlChange,
			offset,
			filters,
			queryParams,
			productIds,
		} = this.props;
		this.updateDocumentTitle();
		if (
			offset !== prevProps.offset ||
			filters !== prevProps.filters ||
			queryParams !== prevProps.queryParams
		) {
			window.scrollTo(0, 0);
		}
		if (
			prevProps.category &&
			category &&
			prevProps.category.get('id') !== category.get('id')
		) {
			this.setLastVisitedCategory(category);
		}
		if (
			prevProps.city !== city ||
			prevProps.queryParams !== queryParams ||
			prevProps.category !== category
		) {
			const {
				city: nextCity,
				queryParams: nextQueryParams,
				category: nextCategory,
			} = this.props;
			onUrlChange({
				nextCityCode: nextCity.get('cityCode'),
				nextQueryParams,
				nextCategory,
			});
		}
		if (prevProps.productIds !== productIds) {
			this.sendAnalyticsEvent();
		}
	}

	getTopCategoryCard = () => {
		const { city, category } = this.props;

		// FIXME: This whole CategoryTopCard thing is wrong. There are 3 diff less files for each for Desktop, mobile and amp.
		// Each of them work differently. Why even have a common component, if things are so different.
		// Although right now the design is similar, but should we use a common component if the component
		// is nothing but html/css with potentially different content in the future and different design specs?
		// For now I'm just following the current flow.
		return category ? (
			<div className='top-category-card-wrapper'>
				<CategoryTopCard
					heading={category.get('displayName')}
					cityName={city.get('displayName')}
					imageURL={category.get('cardImageUrl')}
					imageWidth={850}
					imageHeight={110}
				/>
			</div>
		) : null;
	};

	getMetaDataContent = () => {
		const { category } = this.props;
		return (category && category.get('longFormDescription')) || '';
	};

	setLastVisitedCategory = category => {
		if (category) {
			AnalyticsUtils.storeLastVisitedCategory(category);
		}
	};

	sendAnalyticsEvent = () => {
		const { categoryId, productIds } = this.props;
		const top10Products = AnalyticsUtils.getTopProductIds(productIds);
		exitIntentDetector(false, Analytics.getExitIntentConfiguration({}));
		// Analytics Desktop Events # Category Viewed
		if (Array.isArray(top10Products) && top10Products.length) {
			Analytics.trackEvent({
				eventName: 'Category Viewed',
				pageType: 'Category',
				categoryId,
				top10Products,
			});
		}
	};

	updateDocumentTitle = () => {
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
	};

	render() {
		const {
			location,
			city,
			queryParams,
			limit,
			offset,
			nextOffset,
			prevOffset,
			nextPageUrl,
			productIds,
			isLoading,
			showMorePressed,
		} = this.props;
		const { cityCode } = city;
		const metaDataContent = this.getMetaDataContent();
		const productsNotFound = !isLoading && productIds.size === 0;
		return (
			<div className='tourlist-wrapper'>
				<div className='pane-wrapper'>
					<Filters pageParams={queryParams} />
					<div className='main-content-wrapper'>
						{this.getTopCategoryCard()}
						<SortOrders productIds={productIds} />
						<div className='products-wrapper'>
							{productsNotFound ? (
								<ProductsNotFound />
							) : (
								<ProductCardGrid
									location={location}
									productIds={productIds}
									limit={limit}
									offset={offset}
									nextOffset={nextOffset}
									prevOffset={prevOffset}
									isLoading={isLoading}
									showCityName={false}
									showMoreText='Show More'
									showShowMore={!!nextOffset} // dont simply return nextPageUrl
									showMoreClickCallback={() => {
										showMorePressed({
											cityCode,
											queryParams,
											nextPageUrl,
										});
									}}
									className='category-page'
								/>
							)}
						</div>
					</div>
				</div>
				<div className='bottom-wrapper'>
					{metaDataContent ? (
						<div className='collection-content-wrapper'>
							<DangerousHTML
								html={metaDataContent}
								className='collection-content'
							/>
						</div>
					) : null}
				</div>
				<WishlistModal />
			</div>
		);
	}
}

export const mapStateToProps = (state, ownProps) => {
	const { location, params } = ownProps;
	const { offset, limit } = location.query;
	const { cityCode, categoryId } = CategoryUtils.getCityAndCategoryId({
		store: StateUtils.getMockStore(state),
		location,
		params,
	});
	const category = categoryId
		? StateUtils.getCategory(state, categoryId)
		: null;
	const filters = UrlUtils.getFilters(location);
	const queryParams = CategoryUtils.getApiQuery({
		store: StateUtils.getMockStore(state),
		location,
		params,
	});
	const city = StateUtils.getCity(state, cityCode);
	const productIds =
		state.getIn(['productList', cityCode, queryParams, 'productIdList']) ||
		new List();
	const nextPageUrl = state.getIn([
		'productList',
		cityCode,
		queryParams,
		'lastUpdatedPageInfo',
		'nextUrl',
	]);
	const prevPageUrl = state.getIn([
		'productList',
		cityCode,
		queryParams,
		'lastUpdatedPageInfo',
		'prevUrl',
	]);
	const nextOffset = state.getIn([
		'productList',
		cityCode,
		queryParams,
		'lastUpdatedPageInfo',
		'nextOffset',
	]);
	const prevOffset = state.getIn([
		'productList',
		cityCode,
		queryParams,
		'lastUpdatedPageInfo',
		'prevOffset',
	]);
	const currentPageUrl = location.pathname + location.search;
	const isFetching = state.getIn([
		'productList',
		cityCode,
		queryParams,
		'isFetching',
	]);
	const isLoading = isFetching === undefined ? true : isFetching;

	return {
		params,
		queryParams,
		offset: offset ? parseInt(offset, 10) : null,
		limit: limit ? parseInt(limit, 10) : null,
		productIds,
		city,
		isLoading,
		nextPageUrl,
		prevPageUrl,
		nextOffset,
		prevOffset,
		currentPageUrl,
		filters,
		category,
		categoryId,
	};
};

export const mapDispatchToProps = (dispatch, ownProps) => ({
	onMountDispatch({ cityCode, queryParams, nextPageUrl, category, cookies }) {
		dispatch(
			fetchCategoriesByCityCodeWithDepth({
				cityCode,
				depth: 3,
				lang: ownProps.params.lang,
			}),
		);
		dispatch(changePage(PAGE_TYPES.TOUR_LIST));
		if (!nextPageUrl) {
			dispatch(
				fetchProductList({
					cityCode,
					params: queryParams,
					nextPageUrl,
					limit: 24,
					lang: ownProps.params.lang,
				}),
			);
		}
		dispatch(changeCity({ cityCode, cookies }));
		if (category) {
			dispatch(
				fetchCategoriesByIdWithDepth({
					categoryId: category.get('id'),
					depth: 1,
					lang: ownProps.params.lang,
				}),
			);
		}
	},
	showMorePressed({ cityCode, queryParams, nextPageUrl }) {
		dispatch(
			fetchProductList({
				cityCode,
				params: queryParams,
				nextPageUrl,
				limit: 24,
				lang: ownProps.params.lang,
			}),
		);
	},
	onUrlChange({
		nextCityCode: cityCode,
		nextQueryParams: queryParams,
		nextCategory: category,
	}) {
		dispatch(
			fetchCategoriesByCityCodeWithDepth({
				cityCode,
				depth: 3,
				lang: ownProps.params.lang,
			}),
		);
		if (category) {
			dispatch(
				fetchCategoriesByIdWithDepth({
					categoryId: category.get('id'),
					depth: 1,
					lang: ownProps.params.lang,
				}),
			);
		}
		dispatch(
			fetchProductList({
				cityCode,
				params: queryParams,
				limit: 24,
				lang: ownProps.params.lang,
			}),
		);
	},
});

export const fetchData = ({ store, location, params, cookies, req }) => {
	const currentCityCode = CategoryUtils.getCityCode({
		store,
		location,
		params,
	});
	const queryParams = CategoryUtils.getApiQuery({ store, location, params });
	// cities are fetched in pre render, so no need to fetch cities
	return Promise.all([
		store.dispatch(changePage(PAGE_TYPES.TOUR_LIST)),
		store.dispatch(changeCity({ cityCode: currentCityCode, cookies })),
		store.dispatch(
			fetchCategoriesByCityCodeWithDepth({
				cityCode: currentCityCode,
				depth: 3,
				lang: params.lang,
			}),
		),
		store.dispatch(
			fetchProductList({
				cityCode: currentCityCode,
				params: queryParams,
				limit: 24,
				lang: params.lang,
				req,
			}),
		),
	]);
};

const asCategoryServerPage = asDesktopServerPage({ preRender: fetchData });
const connectCategoryPage = connect(
	mapStateToProps,
	mapDispatchToProps,
);
const CategoryPage = asCategoryServerPage(
	withRouter(connectCategoryPage(withCookies(CategoryPageElements))),
);

export default CategoryPage;
