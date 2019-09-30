import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { List, Map } from 'immutable';
import { withRouter } from 'react-router';
import { Cookies, withCookies } from 'react-cookie';
import { changeCity } from 'Actions/city';
import { fetchCategoryFeed } from 'Thunks/feed';
import CategoryCard from 'Components/mobile/categoryCard';
import ProductCardGrid from 'Components/mobile/productCardGrid';
import { PAGE_TYPES } from 'Constants/constants';
import { fetchCities } from 'Thunks/city';
import { fetchProductList } from 'Thunks/productList';
import { changePage } from 'Actions/page';
import Analytics from 'Utils/analytics';
import StateUtils from 'Utils/stateUtils';
import CategoryUtils from 'Utils/categoryUtils';
import { scrollTo } from 'Utils/scrollUtils';
import Heading from 'Components/common/heading';
import CategoryTopCard from 'Components/common/categoryTopCard';
import PageLoader from 'Components/core/common/pageLoader';
import asMobileServerPage from 'Server/mobile/asMobileServerPage';
import {
	getAmpUrl,
	getCanonicalUrl,
	getMetaDescription,
	getMetaTags,
	getTitle,
} from '../common/categoryPage';
import { isNoIndex } from '../common/superCategoryPage';
import ExpandedCategory from 'Components/mobile/expandedCategory';
import UserStoriesList from './userStories';
import AnalyticsUtils from 'Utils/analyticsUtils';
import noSSR from 'Components/core/common/noSSR';

export class SuperCategoryPageElements extends React.Component {
	static propTypes = {
		params: PropTypes.object,
		paramLang: PropTypes.string,
		cityCode: PropTypes.string,
		categoryId: PropTypes.string,
		productIds: PropTypes.instanceOf(List).isRequired,
		nextPageUrl: PropTypes.string,
		citiesMap: PropTypes.object,
		categoryMap: PropTypes.instanceOf(Map).isRequired,
		fetchSuperCategory: PropTypes.func.isRequired,
		onSuperCategoryChange: PropTypes.func.isRequired,
		showMorePressed: PropTypes.func.isRequired,
		superCategory: PropTypes.object,
		subCategories: PropTypes.object,
		location: PropTypes.object,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
	};

	componentDidMount() {
		const {
			cookies,
			categoryId,
			superCategory,
			fetchSuperCategory,
			onSuperCategoryChange,
			productIds,
		} = this.props;
		this.sendPageView();
		if (categoryId) fetchSuperCategory(categoryId);
		if (superCategory) onSuperCategoryChange({ superCategory, cookies });

		const { name } = superCategory;
		this.setLastVisitedCategory(superCategory);
		this.sendAnalyticsEvents(productIds, name);
		// Analytics Mobile Events # Category Viewed
		this.sendAnalyticsEvent(categoryId);
		AnalyticsUtils.setTopProductIds(productIds);
	}

	componentDidUpdate(prevProps) {
		const {
			cookies,
			categoryId,
			superCategory,
			fetchSuperCategory,
			onSuperCategoryChange,
		} = this.props;
		if (prevProps.categoryId !== categoryId && categoryId)
			fetchSuperCategory(categoryId);
		if (prevProps.superCategory !== superCategory && superCategory) {
			this.updateDocumentTitle();
			this.setLastVisitedCategory(superCategory);
			// Analytics Mobile Events # Category Viewed
			this.sendAnalyticsEvent(categoryId);
			onSuperCategoryChange({ superCategory, cookies });
			scrollTo();
		}
	}

	onShowMorePressed = () => {
		const { showMorePressed, superCategory, nextPageUrl } = this.props;
		showMorePressed(superCategory, nextPageUrl);
	};

	getSubCategories() {
		return this.props.subCategories || new List();
	}

	getSubCategoryIds() {
		const { superCategory, categoryMap } = this.props;
		const subCategoryIds = superCategory
			? superCategory.get('childrenIds') || new List()
			: new List();
		return subCategoryIds
			.filter(categoryId => categoryMap.has(categoryId))
			.map(categoryId => categoryMap.get(categoryId))
			.sortBy(category => category.get('name'))
			.map(category => category.get('id'));
	}

	getSquareCategories = () => {
		const categories = this.getSubCategories().sortBy(category =>
			category.get('name'),
		);
		return (
			<div className='categories-card-wrapper clearfix'>
				{categories.map(category => {
					const clickUrl = CategoryUtils.getCategoryUrl({
						category,
						withBase: true,
					});
					return (
						<CategoryCard
							key={category.get('id')}
							title={category.get('displayName')}
							imageURL={category.get('cardImageUrl')}
							clickUrl={clickUrl}
						/>
					);
				})}
			</div>
		);
	};

	getExpandedCategories = () =>
		this.getSubCategoryIds().map(categoryId => (
			<ExpandedCategory
				paramLang={this.props.paramLang}
				categoryId={categoryId}
				key={categoryId}
				className='feed-container'
				gridClassName={this.componentName}
			/>
		));

	getTopCategoryCard = () => {
		const { superCategory, citiesMap } = this.props;
		const { displayName, cityCode, heroImageUrl } = superCategory;
		const cityName =
			cityCode !== '' ? citiesMap.getIn([cityCode, 'displayName']) : '';
		return (
			<CategoryTopCard
				heading={displayName}
				cityName={cityName}
				imageURL={heroImageUrl}
				imageWidth={480}
				imageHeight={100}
			/>
		);
	};

	setLastVisitedCategory = category => {
		if (category) {
			AnalyticsUtils.storeLastVisitedCategory(category);
		}
	};

	updateDocumentTitle = () => {
		const { superCategory: category, params } = this.props;
		const { lang = 'en' } = params;
		const { language: categoryLang, title: categoryTitle } = category;
		if (
			categoryLang.toUpperCase() === lang.toUpperCase() &&
			categoryTitle
		) {
			document.title = categoryTitle;
		}
	};

	sendPageView = () => {
		Analytics.sendPageView({
			pageType: Analytics.PageTypes.SUPER_CATEGORY_SCREEN,
		});
	};

	sendAnalyticsEvents = (productIds, displayName) => {
		Analytics.trackCategoryView({
			category_name: displayName,
			product_ids: productIds ? productIds.take(10).toArray() : [],
		});
	};

	sendAnalyticsEvent = categoryId => {
		// Analytics Mobile Events # Category Viewed
		Analytics.trackEvent({
			eventName: 'Category Viewed',
			pageType: 'superCategory',
			categoryId,
		});
	};

	componentName = 'super-category-page';

	render() {
		const { citiesMap, superCategory, productIds, categoryId } = this.props;
		if (!(citiesMap && superCategory)) return <PageLoader />;

		return (
			<div className='tourlist-wrapper'>
				{this.getTopCategoryCard()}
				<div className='feed-container'>
					<Heading
						headingDesc='Browse our most popular experiences now'
						className='feed-elements-heading'
					>
						<span className='section-heading-text'>
							{'Bestsellers'}
						</span>
					</Heading>
					<ProductCardGrid
						productIds={productIds.slice(0, 12)}
						showCityName={false}
						showMoreText=''
						showShowMore={false}
						className='super-category-page'
						horizontal={true}
					/>
				</div>
				<UserStoriesList categoryId={categoryId} mode='CATEGORY_PAGE' />
				<div className='feed-container'>
					<Heading
						headingDesc='Browse by Categories'
						className='feed-elements-heading'
					>
						<span className='section-heading-text'>
							{'Collections'}
						</span>
					</Heading>
					{this.getSquareCategories()}
				</div>
				{this.getExpandedCategories()}
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const { params, location } = ownProps;
	const mockStore = StateUtils.getMockStore(state);
	const { cityCode, categoryId } = CategoryUtils.getCityAndCategoryId({
		store: mockStore,
		params,
		location,
	});
	const superCategory = StateUtils.getCategory(state, categoryId);
	const subCategories = superCategory
		? StateUtils.getCategoryChildren(state, categoryId)
		: new List();
	const queryParams = CategoryUtils.getApiQuery({
		store: mockStore,
		location,
		params,
	});
	const apiParams = CategoryUtils.getParams(
		CategoryUtils.getCategory({ store: mockStore, location, params }),
	);
	const productIds = superCategory
		? state.getIn(['productList', cityCode, apiParams, 'productIdList']) ||
		  new List()
		: new List();
	const nextPageUrl = superCategory
		? state.getIn([
				'productList',
				cityCode,
				queryParams,
				'lastUpdatedPageInfo',
				'nextUrl',
		  ]) || null
		: null;

	return {
		params,
		paramLang: params.lang,
		cityCode,
		categoryId,
		categoryMap: StateUtils.getCategoryMap(state) || new Map({}),
		citiesMap: StateUtils.getCitiesMap(state),
		productIds,
		nextPageUrl,
		superCategory,
		subCategories,
		location: ownProps.location,
	};
};

const mapDispatchToProps = (dispatch, ownProps) => ({
	fetchSuperCategory(categoryId) {
		dispatch(
			fetchCategoryFeed({
				categoryId,
				depth: 1,
				lang: ownProps.params.lang,
			}),
		);
	},
	onSuperCategoryChange({ superCategory, cookies }) {
		const { cityCode } = superCategory;
		dispatch(changeCity({ cityCode, cookies }));
		dispatch(changePage(PAGE_TYPES.TOUR_LIST));
		dispatch(
			fetchCategoryFeed({
				categoryId: superCategory.get('id'),
				depth: 1,
				lang: ownProps.params.lang,
			}),
		);
		dispatch(
			fetchProductList({
				cityCode,
				params: CategoryUtils.getParams(superCategory),
				lang: ownProps.params.lang,
			}),
		);
	},
	showMorePressed(superCategory, nextPageUrl) {
		const { cityCode } = superCategory;
		const categoryParams = CategoryUtils.getParams(superCategory);
		dispatch(
			fetchProductList({
				cityCode,
				params: categoryParams,
				nextPageUrl,
				lang: ownProps.params.lang,
			}),
		);
	},
});

const fetchData = ({ store, location, params, cookies, req }) => {
	const { cityCode, categoryId } = CategoryUtils.getCityAndCategoryId({
		store,
		location,
		params,
	});
	const dispatch = store.dispatch;

	return Promise.all([
		dispatch(changeCity({ cityCode, cookies })),
		dispatch(fetchCities()),
		dispatch(
			fetchCategoryFeed({ categoryId, depth: 1, lang: params.lang }),
		),
	]).then(() =>
		dispatch(
			fetchProductList({
				cityCode,
				params: CategoryUtils.getParams(
					StateUtils.getCategory(store.getState(), categoryId),
				),
				lang: params.lang,
				req,
			}),
		),
	);
};

const asSuperCategoryServerPage = asMobileServerPage({
	getTitle,
	getAmpUrl,
	isNoIndex,
	getMetaDescription,
	getMetaTags,
	getCanonicalUrl,
	preRender: fetchData,
});
const connectSuperCategoryPage = connect(
	mapStateToProps,
	mapDispatchToProps,
);
const SuperCategoryPage = asSuperCategoryServerPage(
	withRouter(
		noSSR(connectSuperCategoryPage(withCookies(SuperCategoryPageElements))),
	),
);

export { SuperCategoryPage, fetchData };
