import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { List } from 'immutable';
import { withRouter } from 'next/router';
import withCookies from 'HOC/withCookies';
import exitIntentDetector from 'ouibounce';
import { changeCity } from 'Actions/city';
import { fetchProductList } from 'Thunks/productList';
import {
	fetchCategoriesByCityCodeWithDepth,
	fetchCategoriesByIdWithDepth,
} from 'Thunks/category';
import { getApiQuery, getCityAndCategoryId } from 'Utils/categoryUtils';
import { getFilters } from 'Utils/urlUtils';
import {
	getCategory,
	getCity,
	getMockStore,
	getSafeCategoryIds,
} from 'Utils/stateUtils';
import { changePage } from 'Actions/page';
import Filters from 'Components/desktop/filters';
import { SortOrders } from 'Components/desktop/sortOrders';
import ProductCardGrid from 'Components/common/productCardGrid';
import CategoryTopCard from 'Components/common/categoryTopCard';
import DangerousHTML from 'Components/common/dangerousHTML';
import {
	COLLECTION_TYPE,
	PAGE_TYPE,
	SAFETY_BANNERS_TYPE,
} from 'Constants/constants';
import {
	getExitIntentConfiguration,
	getTopProductIds,
	storeLastVisitedCategory,
	trackPageView,
} from 'Utils/analytics';
import ProductsNotFound from 'Components/desktop/productsNotFound';
import WishlistModal from 'Components/desktop/wishlistModal';
import HelmetUtilities from 'Utils/helmetUtils';
import Conditional from 'Components/common/conditional';
import SafeBanner from 'Components/common/safeBanner';
import { strings } from 'Constants/strings';
import CategoryLongForm from 'Components/common/categoryLongForm';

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
		cookies: PropTypes.object,
	};

	state = {
		sentPageViewEvent: false,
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
		this.sendPageViewEvent();
	}

	componentDidUpdate(prevProps) {
		const {
			category,
			categoryId,
			city,
			onUrlChange,
			offset,
			filters,
			queryParams,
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
			prevProps.city?.get('cityCode') !== city?.get('cityCode') ||
			prevProps.queryParams !== queryParams ||
			prevProps.categoryId !== categoryId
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
			storeLastVisitedCategory(category);
		}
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
		exitIntentDetector(false, getExitIntentConfiguration({}));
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
			helmetFunctions,
			categoryId,
			safeCategoryIds,
			prismicCategoryContent,
		} = this.props;
		const { cityCode } = city;
		const { slices } = prismicCategoryContent || {};
		const metaDataContent = this.getMetaDataContent();
		const productsNotFound = !isLoading && productIds.size === 0;
		return (
			<>
				<div className='tourlist-wrapper'>
					<HelmetUtilities {...helmetFunctions} />

					<div className='pane-wrapper'>
						<Filters pageParams={queryParams} location={location} />

						<div className='main-content-wrapper'>
							{this.getTopCategoryCard()}
							<Conditional
								if={safeCategoryIds.includes(categoryId)}
							>
								<div className='safe-banner-wrapper'>
									<SafeBanner
										type={SAFETY_BANNERS_TYPE.CATEGORY_PAGE}
										heading={
											strings.SAFE_EXPERIENCE
												.SHORT_HEADING
										}
									/>
								</div>
							</Conditional>
							<SortOrders
								productIds={productIds}
								location={location}
							/>
							<div className='products-wrapper'>
								{productsNotFound ? (
									<ProductsNotFound location={location} />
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
					<Conditional if={!slices}>
						<div className='bottom-wrapper'>
							<Conditional if={metaDataContent}>
								<div className='collection-content-wrapper'>
									<DangerousHTML
										html={metaDataContent}
										className='collection-content'
									/>
								</div>
							</Conditional>
						</div>
					</Conditional>
					<WishlistModal />
				</div>
				<Conditional if={slices}>
					<CategoryLongForm slices={slices} />
				</Conditional>
			</>
		);
	}
}

export const mapStateToProps = (state, ownProps) => {
	const { location } = ownProps;
	const { query } = location;
	const params = query;
	const { offset, limit } = query;
	const { cityCode, categoryId } = getCityAndCategoryId({
		store: getMockStore(state),
		location,
		params,
	});
	const category = categoryId ? getCategory(state, categoryId) : null;
	const filters = getFilters(location);
	const queryParams = getApiQuery({
		store: getMockStore(state),
		location,
		params,
	});
	const city = getCity(state, cityCode);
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
	const currentPageUrl = location.href + location.search;
	const isFetching = state.getIn([
		'productList',
		cityCode,
		queryParams,
		'isFetching',
	]);
	const isLoading = isFetching === undefined ? true : isFetching;
	const safeCategoryIds = getSafeCategoryIds(state);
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
		location,
		safeCategoryIds,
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
		dispatch(changePage(PAGE_TYPE.COLLECTION));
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

const connectCategoryPage = connect(mapStateToProps, mapDispatchToProps);

const CategoryPage = withRouter(
	connectCategoryPage(withCookies(CategoryPageElements)),
);

export default CategoryPage;
