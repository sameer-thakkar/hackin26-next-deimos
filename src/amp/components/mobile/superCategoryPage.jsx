import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { fromJS, List } from 'immutable';
import { withRouter } from 'react-router';
import CategoryCard from './categoryCard';
import ProductCardGrid from './productCardGrid';
import { fetchProductList } from 'Thunks/productList';
import { fetchCities } from 'Thunks/city';
import { fetchCurrencies } from 'Thunks/currency';
import {
	fetchCategoriesByCityCodeWithDepth,
	fetchCategoriesByIdWithDepth,
	fetchCategoryAndCategoriesByCityCodeWithDepth,
} from 'Thunks/category';
import StateUtils from 'Utils/stateUtils';
import CategoryUtils from 'Utils/categoryUtils';
import ProductCardInfiniteScroll from './productCardInfiniteScroll';
import Heading from './heading';
import CategoryTopCard from './categoryTopCard';
import asMobileServerPage from './asMobileServerPage';
import {
	getCanonicalUrl,
	getMetaDescription,
	getTitle,
} from 'Containers/common/categoryPage';
import { getMetaTags, mapDispatchToProps } from '../common/superCategoryPage';
import { getStyling } from '../../style/js/mobile/super-category-page';
import LogUtils from 'Utils/logUtils';
import UrlUtils from 'Utils/urlUtils';
import { notFound, redirect } from 'Server/errors';

export class SuperCategoryPageElements extends React.Component {
	static propTypes = {
		cityCode: PropTypes.string,
		categoryId: PropTypes.string,
		productIds: PropTypes.instanceOf(List).isRequired,
		nextPageUrl: PropTypes.string,
		citiesMap: PropTypes.object,
		fetchSuperCategory: PropTypes.func.isRequired,
		onSuperCategoryChange: PropTypes.func.isRequired,
		showMorePressed: PropTypes.func.isRequired,
		superCategory: PropTypes.object,
		subCategories: PropTypes.object,
		location: PropTypes.object,
	};

	getSubCategories() {
		return this.props.subCategories || new List();
	}

	getSquareCategories = () => {
		const categories = this.getSubCategories().sortBy(category =>
			category.get('name'),
		);
		return (
			<div className='categories-card-wrapper clearfix'>
				{categories
					.map(category => {
						const clickUrl = CategoryUtils.getCategoryUrl({
							category,
						});
						return (
							<CategoryCard
								key={category.get('id')}
								title={category.get('displayName')}
								imageURL={category.get('cardImageUrl')}
								clickUrl={clickUrl}
							/>
						);
					})
					.toArray()}
			</div>
		);
	};

	getTopCategoryCard = () => {
		const { heading, cityCode, heroImageUrl } = this.props.superCategory;
		const cityName =
			cityCode !== ''
				? this.props.citiesMap.getIn([cityCode, 'displayName'])
				: '';
		return (
			<CategoryTopCard
				heading={heading}
				cityName={cityName}
				imageURL={heroImageUrl}
				imageWidth={480}
				imageHeight={150}
			/>
		);
	};

	render() {
		const { nextPageUrl, productIds } = this.props;

		return (
			<div className='tourlist-wrapper'>
				{this.getTopCategoryCard()}
				<div className='feed-container'>
					<Heading
						heading='Bestsellers'
						headingDesc='Browse our most popular experiences now'
						className='feed-elements-heading'
					/>
					<ProductCardGrid
						productIds={productIds}
						showCityName={false}
						showMoreText=''
						showShowMore={false}
						className='super-category-page'
						horizontal={true}
					/>
				</div>
				{this.props.subCategories.size ? (
					<div className='feed-container'>
						<Heading
							heading='Collections'
							headingDesc='Browse by Categories'
							className='feed-elements-heading'
						/>
						{this.getSquareCategories()}
					</div>
				) : null}
				<div className='feed-container'>
					<Heading
						heading='All Experiences'
						headingDesc={'Check out all our experiences'}
						className='feed-elements-heading'
					/>
					<ProductCardInfiniteScroll
						productIds={productIds}
						showCityName={false}
						nextPageUrl={nextPageUrl}
					/>
				</div>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const { params, location } = ownProps;
	const { cityCode, categoryId } = CategoryUtils.getCityAndCategoryId({
		store: StateUtils.getMockStore(state),
		params,
		location,
	});
	const superCategory = StateUtils.getCategory(state, categoryId);
	const subCategories = superCategory
		? StateUtils.getCategoryChildren(state, categoryId)
		: new List();
	const queryParams = CategoryUtils.getApiQuery({
		store: StateUtils.getMockStore(state),
		location,
		params,
	});
	const productIds = superCategory
		? state.getIn([
				'productList',
				cityCode,
				queryParams,
				'productIdList',
		  ]) || new List()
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
		cityCode,
		categoryId,
		citiesMap: StateUtils.getCitiesMap(state),
		productIds,
		nextPageUrl,
		superCategory,
		subCategories,
		location: ownProps.location,
	};
};

const prePush = ({ store, params, location }) => {
	const categoryId = CategoryUtils.getCategoryId({ store, location, params });
	const { dispatch } = store;
	const categoryDispatch = categoryId
		? dispatch(
				fetchCategoriesByIdWithDepth({
					categoryId,
					depth: 1,
					lang: params.lang,
				}),
		  )
		: Promise.resolve();

	return categoryDispatch.then(() => {
		const cityCode = CategoryUtils.getCityCode({ store, location, params });
		const currentBaseUrl = `/amp${location.pathname}`;
		const currentQuery = fromJS(UrlUtils.getQueryObject(location));

		const category = CategoryUtils.getCategory({ store, location, params });
		if (!category) {
			LogUtils.log('category', category);
			return Promise.reject(
				notFound(`category not found: ${categoryId}`),
			);
		}
		const categoryTags = category.get('tags').toJS();
		const filteredTags = fromJS((currentQuery.get('tags') || '').split(','))
			.filter(item => categoryTags.indexOf(item) === -1)
			.toJS()
			.join(',');
		const correctQuery =
			filteredTags.length > 0
				? currentQuery.delete('categoryId').set('tags', filteredTags)
				: currentQuery.delete('categoryId').delete('tags');
		const correctQueryString = UrlUtils.getStringifiedQueryFromObject(
			correctQuery.toJS(),
		);
		const correctBaseUrl = CategoryUtils.getCategoryUrl({
			category,
			paramLang: params.lang,
			isAmp: true,
		});
		const correctUrl = `${correctBaseUrl}${
			correctQueryString.length > 0 ? '?' : ''
		}${correctQueryString}`;

		if (
			currentBaseUrl !== correctBaseUrl ||
			correctQuery !== currentQuery
		) {
			return Promise.reject(redirect(correctUrl, true));
		}

		return Promise.all([
			store.dispatch(fetchCities()),
			store.dispatch(
				fetchCategoriesByCityCodeWithDepth({
					cityCode,
					lang: params.lang,
				}),
			),
		]).then(() => {
			const state = store.getState();
			const citiesMap = StateUtils.getCitiesMap(state);
			if (!citiesMap.get(cityCode))
				return Promise.reject(
					notFound(`Couldn't find the City: ${cityCode}`),
				);
			return Promise.resolve();
		});
	});
};

const fetchData = ({ store, location, params }) => {
	const dispatch = store.dispatch;
	const categoryId = params.id;

	return Promise.all([
		dispatch(fetchCities()),
		dispatch(fetchCurrencies()),
		dispatch(
			fetchCategoriesByIdWithDepth({
				categoryId,
				depth: 1,
				lang: params.lang,
			}),
		),
		dispatch(
			fetchCategoryAndCategoriesByCityCodeWithDepth({
				categoryId,
				depth: 0,
				lang: params.lang,
			}),
		),
	]).then(() => {
		const { cityCode } = CategoryUtils.getCityAndCategoryId({
			store,
			location,
			params,
		});
		return Promise.all([
			dispatch(
				fetchProductList({
					cityCode,
					params: CategoryUtils.getParams(
						StateUtils.getCategory(store.getState(), categoryId),
					),
					limit: 24,
					lang: params.lang,
				}),
			),
			dispatch(
				fetchCategoriesByCityCodeWithDepth({
					cityCode,
					lang: params.lang,
				}),
			),
		]);
	});
};

const asSuperCategoryServerPage = asMobileServerPage({
	prePush,
	getTitle,
	getStyling,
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
	withRouter(connectSuperCategoryPage(SuperCategoryPageElements)),
);

export default SuperCategoryPage;
