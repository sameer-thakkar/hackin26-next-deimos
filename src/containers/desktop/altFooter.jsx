import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Link from 'next/link';
import { withRouter } from 'next/router';
import { fetchSuperCategoriesAll } from 'Thunks/category';
import { fetchCities } from 'Thunks/city';
import { fetchProductList } from 'Thunks/productList';
import StateUtils from 'Utils/stateUtils';
import CategoryUtils from 'Utils/categoryUtils';
import CityUtils from 'Utils/cityUtils';
import { PAGE_TYPE, SORT_TYPE } from 'Constants/constants';

class AltFooterElements extends React.PureComponent {
	static propTypes = {
		cityStore: PropTypes.object,
		categoryStore: PropTypes.object,
		productListStore: PropTypes.object,
		productCardStore: PropTypes.object,
		currentPage: PropTypes.string,
		currentCityCode: PropTypes.string,
		params: PropTypes.object.isRequired,
		preMountDispatch: PropTypes.func.isRequired,
		onRequestCityProductList: PropTypes.func.isRequired,
		onRequestAllCategories: PropTypes.func.isRequired,
	};

	componentDidMount() {
		const {
			currentPage,
			currentCityCode,
			preMountDispatch,
			onRequestCityProductList,
			onRequestAllCategories,
		} = this.props;
		preMountDispatch();
		if (currentPage === PAGE_TYPE.EXPERIENCE) {
			onRequestCityProductList(currentCityCode);
		} else if (currentPage !== PAGE_TYPE.BOOKING) {
			onRequestAllCategories();
		}
	}

	renderCityCategories() {
		const { cityStore, categoryStore } = this.props;
		return (
			<div className='alt-footer'>
				<div className='city-grid'>
					{cityStore
						.get('cityByCode')
						.entrySeq()
						.map((entry, i) => {
							const key = entry[0];
							const city = entry[1];
							const { displayName } = city;

							if (categoryStore.hasIn(['byCityCode', key])) {
								const {
									superCategoryIds,
								} = categoryStore.getIn(['byCityCode', key]);
								const categories = superCategoryIds
									.filter(id =>
										categoryStore.hasIn(['byId', id]),
									)
									.map(id =>
										categoryStore.getIn(['byId', id]),
									);
								const cityUrl = CityUtils.getCityUrl({
									city,
									withBase: true,
								});
								return (
									<div key={i} className='city-grid-elements'>
										<div className='display-name-wrapper'>
											<Link
												href={cityUrl}
												className='display-name'
												target='_blank'
												rel='noopener noreferrer'
											>
												<a className='display-name'>
													{displayName}
												</a>
											</Link>
										</div>
										{categories &&
											categories
												.take(3)
												.map((category, j) => {
													const {
														displayName: categoryDisplayName,
													} = category;
													const categoryUrl = CategoryUtils.getCategoryUrl(
														{
															category,
															withBase: true,
														},
													);
													return (
														<div
															className='category-name-wrapper'
															key={j}
														>
															<Link
																key={j}
																className='category-name'
																href={
																	categoryUrl
																}
																target='_blank'
																rel='nofollow noopener noreferrer'
															>
																<a className='category-name'>
																	{
																		categoryDisplayName
																	}
																</a>
															</Link>
														</div>
													);
												})}
									</div>
								);
							}
							return null;
						})}
				</div>
			</div>
		);
	}

	renderCityProducts() {
		const { productListStore, productCardStore, cityStore } = this.props;
		const cityCode = this.props.currentCityCode;
		const productIdList = productListStore.getIn([
			cityCode,
			`sort-type=${SORT_TYPE.POPULARITY}`,
			'productIdList',
		]);
		const { displayName } = cityStore.getIn(['cityByCode', cityCode]) || {};
		return (
			<div className='alt-footer'>
				<div className='products-title-wrapper'>
					<p className='product-grid-title'>
						Explore more experiences{' '}
						{displayName ? `in ${displayName}` : ''}
					</p>
				</div>
				<div className='product-grid'>
					{productIdList &&
						productIdList
							.take(21)
							.filter(id => productCardStore.has(id.toString()))
							.map((id, i) => {
								const {
									tourGroupUrl,
									name,
								} = productCardStore.get(id.toString());
								return (
									<Link
										key={i}
										className='product-grid-elements'
										href={tourGroupUrl}
										target='_blank'
										rel='noopener noreferrer'
									>
										<a className='product-grid-elements'>
											{name}
										</a>
									</Link>
								);
							})}
				</div>
			</div>
		);
	}

	render() {
		const { currentPage } = this.props;
		if (currentPage === PAGE_TYPE.EXPERIENCE) {
			return this.renderCityProducts();
		} else if (currentPage !== PAGE_TYPE.BOOKING) {
			return this.renderCityCategories();
		}
		return null;
	}
}

const mapStateToProps = (state, _ownProps) => ({
	currentPage: StateUtils.getCurrentPage(state),
	productListStore: state.get('productList'),
	productCardStore: state.getIn(['productStore', 'byCardId']),
	cityStore: state.get('cityStore'),
	currentCityCode: StateUtils.getCurrentCityCode(state),
	categoryStore: state.get('categoryStore'),
});

const mapDispatchToProps = (dispatch, ownProps) => ({
	preMountDispatch() {
		dispatch(fetchCities());
	},
	onRequestCityProductList(
		cityCode,
		params = `sort-type=${SORT_TYPE.POPULARITY}`,
	) {
		dispatch(
			fetchProductList({
				cityCode,
				params,
				lang: ownProps.router.query.lang,
			}),
		);
	},
	onRequestAllCategories() {
		dispatch(fetchSuperCategoriesAll({ lang: ownProps.router.query.lang }));
	},
});

const AltFooter = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(AltFooterElements),
);

export default AltFooter;
