import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import withCookies from 'HOC/withCookies';
import { List, Map } from 'immutable';
import { changeCity } from 'Actions/city';
import { fetchCategoryFeed } from 'Thunks/feed';
import FeedSectionHeader from 'Components/core/common/feedSectionHeader';
import Category from 'Components/common/category';
import HtmlSection from 'Components/common/htmlSection';
import ProductCardGrid from 'Components/common/productCardGrid';
import ViewAllProducts from 'Components/common/viewAllProducts';
import { PAGE_TYPES, SAFETY_BANNERS_TYPE } from 'Constants/constants';
import { fetchProductList } from 'Thunks/productList';
import { fetchCities } from 'Thunks/city';
import { changePage } from 'Actions/page';
import Analytics from 'Utils/analytics';
import StateUtils from 'Utils/stateUtils';
import CategoryUtils from 'Utils/categoryUtils';
import ExpandedSubCategory from 'Components/desktop/expandedSubCategory';
import Conditional from 'Components/core/common/conditional';
import WishlistModal from 'Components/desktop/wishlistModal';
import PageLoader from 'Components/core/common/pageLoader';
import Image from 'Components/core/common/image';
import AnalyticsUtils from 'Utils/analyticsUtils';
import HelmetUtilities from 'Utils/helmetUtils';
import SafeBanner from 'Components/common/safeBanner';
import { strings } from 'Constants/strings';
import CategoryLongForm from 'Components/common/categoryLongForm';

class SuperCategoryPageElements extends React.PureComponent {
	static propTypes = {
		citiesMap: PropTypes.object.isRequired,
		bestSellersProductIds: PropTypes.instanceOf(List).isRequired,
		categoriesProductIds: PropTypes.object,
		fetchSuperCategory: PropTypes.func.isRequired,
		onSuperCategoryChange: PropTypes.func.isRequired,
		superCategory: PropTypes.object,
		categoryMap: PropTypes.instanceOf(Map),
		cityCode: PropTypes.string.isRequired,
		categoryId: PropTypes.string.isRequired,
		location: PropTypes.object.isRequired,
		params: PropTypes.object,
		cookies: PropTypes.object,
	};

	componentDidMount() {
		const {
			cookies,
			categoryId,
			superCategory,
			fetchSuperCategory,
			onSuperCategoryChange,
		} = this.props;
		this.sendPageView();
		if (this.shouldFetchSuperCategory()) fetchSuperCategory(categoryId);
		else onSuperCategoryChange({ superCategory, cookies });
		this.setLastVisitedCategory(superCategory);
		// Analytics Desktop Events # Category Viewed
		this.sendAnalyticsEvent();
	}

	componentDidUpdate(prevProps) {
		const {
			cookies,
			categoryId,
			superCategory,
			fetchSuperCategory,
			onSuperCategoryChange,
			bestSellersProductIds,
		} = this.props;
		if (categoryId !== prevProps.categoryId) {
			fetchSuperCategory(categoryId);
		}
		if (prevProps.superCategory !== superCategory) {
			fetchSuperCategory(categoryId);
			this.updateDocumentTitle();
			this.setLastVisitedCategory(superCategory);
			onSuperCategoryChange({ superCategory, cookies });
		}
		if (prevProps.bestSellersProductIds !== bestSellersProductIds) {
			this.sendAnalyticsEvent();
		}
	}

	getCircularCategories = () => {
		const subCategoryIds = this.getSubCategoryIds();
		return subCategoryIds
			.slice(0, 7)
			.map((categoryId) => (
				<Category
					categoryId={categoryId}
					key={categoryId}
					imageWidth={75}
					imageHeight={75}
					openInNewTab={false}
					className='circular-category-wrapper'
					renderImageInServer={true}
				/>
			));
	};

	getSubCategoryIds() {
		const { superCategory, categoryMap } = this.props;
		const subCategoryIds = superCategory
			? superCategory.get('childrenIds') || new List()
			: new List();
		return subCategoryIds
			.filter((categoryId) => categoryMap.has(categoryId))
			.map((categoryId) => categoryMap.get(categoryId))
			.sortBy((category) => category.get('name'))
			.map((category) => category.get('id'));
	}

	getSquareCategories = () => {
		const subCategoryIds = this.getSubCategoryIds();
		return subCategoryIds.map((categoryId) => (
			<Category
				categoryId={categoryId}
				key={categoryId}
				imageWidth={320}
				imageHeight={320}
				openInNewTab={false}
				className='square-category-wrapper'
			/>
		));
	};

	getExpandedCategories = () =>
		this.getSubCategoryIds().map((categoryId) => (
			<ExpandedSubCategory
				location={this.props.location}
				subCategoryId={categoryId}
				key={categoryId}
			/>
		));

	setLastVisitedCategory = (category) => {
		if (category) {
			AnalyticsUtils.storeLastVisitedCategory(category);
		}
	};

	sendAnalyticsEvent = () => {
		const { categoryId, bestSellersProductIds } = this.props;
		const top10Products = AnalyticsUtils.getTopProductIds(
			bestSellersProductIds,
		);
		// Analytics Desktop Events # Category Viewed
		if (Array.isArray(top10Products) && top10Products.length) {
			Analytics.trackEvent({
				eventName: 'Category Viewed',
				pageType: 'superCategory',
				categoryId,
				top10Products,
			});
		}
	};

	sendPageView = () => {
		Analytics.sendPageView({
			pageType: Analytics.PageTypes.SUPER_CATEGORY_SCREEN,
		});
	};

	shouldFetchSuperCategory = () => {
		const { superCategory, categoryMap } = this.props;
		const subCategoryIds = superCategory.get('childrenIds') || new List();
		const fetchedSubCategoryIds = subCategoryIds.filter((id) =>
			categoryMap.get(id),
		);
		return !superCategory || fetchedSubCategoryIds.size === 0;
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

	render() {
		const {
			superCategory,
			citiesMap,
			bestSellersProductIds,
			location,
			helmetFunctions,
			safeCategoryIds,
			categoryId,
			prismicCategoryContent,
		} = this.props;
		const {
			query: { lang },
		} = location;
		if (!(superCategory && citiesMap)) return <PageLoader />;

		const {
			name,
			heroImageUrl,
			cityCode,
			heading: scorpioHeading,
			subtext: scorpioSubtext,
			longFormDescription,
		} = superCategory;
		const {
			slices,
			categoryHeadingOverride,
			categorySubtextOverride,
		} = prismicCategoryContent;
		const heading = categoryHeadingOverride || scorpioHeading;
		const subtext = categorySubtextOverride || scorpioSubtext;
		const bestSellerUrl = `${CategoryUtils.getCategoryUrl({
			category: superCategory,
			withBase: false,
		})}?filters=1`;
		const viewAllBestSellers = (
			<ViewAllProducts
				viewAllLink={bestSellerUrl}
				href={`${
					lang ? '/[lang]' : ''
				}/category/[id]/[...slug]?filters=1`}
			/>
		);

		return (
			<div className='broadway-page-wrapper'>
				<HelmetUtilities {...helmetFunctions} />
				<div className='broadway-banner-wrapper'>
					<Image
						className='banner-image'
						alt={`${name} - ${cityCode
							.toLowerCase()
							.replace('_', ' ')}`}
						url={heroImageUrl}
						height={240}
						render={true}
					/>
					<div className='banner-content'>
						<div className='banner-content-inner-wrapper'>
							<h1 className='banner-heading'>{heading}</h1>
							<p className='banner-description'>{subtext}</p>
						</div>
					</div>
				</div>
				<div className='broadway-content-wrapper'>
					<div className='related-categories-wrapper'>
						<div className='related-categories'>
							{this.getCircularCategories()}
						</div>
					</div>
					<Conditional if={safeCategoryIds.includes(categoryId)}>
						<div className='core-column-container safe-banner-container'>
							<SafeBanner
								type={SAFETY_BANNERS_TYPE.CATEGORY_PAGE}
								heading={strings.SAFE_EXPERIENCE.SHORT_HEADING}
							/>
						</div>
					</Conditional>
					<div className='core-column-container'>
						<div className='core-content-section-separator' />
						<FeedSectionHeader title='Bestsellers' />
					</div>
					<div className='products-wrapper' key='best-sellers'>
						<ProductCardGrid
							location={location}
							productIds={bestSellersProductIds}
							limit={7}
							showCityName={false}
							showShowMore={false}
							showMoreItem={viewAllBestSellers}
							isLoading={bestSellersProductIds.size === 0}
						/>
					</div>
					<div className='core-column-container'>
						<div className='core-content-section-separator' />
						<FeedSectionHeader title='Browse by categories' />
					</div>
					<div className='square-categories-wrapper'>
						{this.getSquareCategories()}
					</div>
					<div className='core-column-container'>
						{this.getExpandedCategories()}
					</div>
					<Conditional
						if={longFormDescription && heading && !slices}
					>
						<div className='core-column-container'>
							<div className='core-content-section-separator' />
							<FeedSectionHeader title={heading} />
							<HtmlSection htmlContent={longFormDescription} />
						</div>
					</Conditional>
					{/* <DownloadSection /> */}
					<Conditional if={slices}>
						<CategoryLongForm slices={slices} />
					</Conditional>
				</div>
				<WishlistModal />
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const { location } = ownProps;
	const { query } = location;
	const params = query;
	const { cityCode, categoryId } = CategoryUtils.getCityAndCategoryId({
		store: StateUtils.getMockStore(state),
		location,
		params,
	});
	const superCategory = StateUtils.getCategory(state, categoryId);
	const getProductIds = (queryParams) =>
		state.getIn(['productList', cityCode, queryParams, 'productIdList']) ||
		new List();
	const bestSellersParams = CategoryUtils.getParams(superCategory);
	const bestSellersProductIds = getProductIds(bestSellersParams);
	const categoryMap = StateUtils.getCategoryMap(state);
	const safeCategoryIds = StateUtils.getSafeCategoryIds(state);
	return {
		bestSellersProductIds,
		citiesMap: StateUtils.getCitiesMap(state),
		superCategory,
		categoryMap,
		cityCode,
		categoryId,
		location,
		params,
		safeCategoryIds,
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
		dispatch(fetchCities());
		dispatch(
			fetchCategoryFeed({
				categoryId: superCategory.get('id'),
				depth: 1,
				lang: ownProps.params.lang,
			}),
		);
		const categoryParams = CategoryUtils.getParams(superCategory);
		dispatch(
			fetchProductList({
				cityCode,
				params: categoryParams,
				lang: ownProps.params.lang,
			}),
		);
	},
});

const connectSuperCategoryPage = connect(mapStateToProps, mapDispatchToProps);
const SuperCategoryPage = connectSuperCategoryPage(
	withCookies(SuperCategoryPageElements),
);

export default SuperCategoryPage;
