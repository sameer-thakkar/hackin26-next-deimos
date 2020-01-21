import React from 'react';
import PropTypes from 'prop-types';
import ProductCard from './components/productCard';
import { fetchProductList } from './utils/fetch';
import UrlUtils from 'Utils/urlUtils';

class ProductCardGrid extends React.Component {
	static propTypes = {
		productIdList: PropTypes.array.isRequired,
		affiliateId: PropTypes.string.isRequired,
		offerId: PropTypes.string.isRequired,
	};

	state = {
		loading: false,
		products: [],
		api: {
			tourGroups: [],
			currencies: {},
			cities: {},
		},
	};

	componentDidMount() {
		this.fetchProducts(this.props.productIdList);
		this.productCardSvg = require('../../static/svg/feed-page.svg');
	}

	fetchProducts(productList) {
		this.setState({ loading: true });
		fetchProductList(productList)
			.then(response => response.json())
			.then(json => {
				const api = {
					tourGroups: json.tourGroups,
					cities: json.cities.reduce((acc, c) => {
						const newAcc = acc;
						newAcc[c.cityCode] = c;
						return newAcc;
					}, {}),
					currencies: json.currencies.reduce((acc, c) => {
						const newAcc = acc;
						newAcc[c.code] = c;
						return newAcc;
					}, {}),
				};
				this.setState({ loading: false, api });
			})
			.catch(err => {
				this.setState({ err });
			});
	}

	renderLoading() {
		return (
			<div className='loader-container'>
				<div className='core-loader' />
			</div>
		);
	}

	render() {
		if (this.state.loading) {
			return this.renderLoading();
		}

		const { tourGroups, cities, currencies } = this.state.api;
		const { affiliateId, offerId } = this.props;

		return (
			<div className='grid-container'>
				{tourGroups.map((tourGroup, i) => {
					const { tourGroupUrl } = tourGroup;
					/* eslint-disable max-len */
					const targetLink = `${UrlUtils.getBaseUrl()}${tourGroupUrl}?utm_source=hasoffers&utm_medium=affiliates&utm_campaign={affiliate_id}&transaction_id={transaction_id}&offer_id={offer_id}`;
					const finalLink = `https://headout.go2cloud.org/aff_c?offer_id=${offerId}&aff_id=${affiliateId}&url=${window.encodeURIComponent(
						targetLink,
					)}`;
					/* eslint-disable max-len */
					return (
						<div key={i} className='grid-element'>
							<ProductCard
								linkTo={finalLink}
								tourGroup={tourGroup}
								city={cities[tourGroup.cityCode]}
								currency={
									tourGroup.listingPrice
										? currencies[
												tourGroup.listingPrice
													.currencyCode
										  ]
										: null
								}
								svg={this.productCardSvg}
							/>
						</div>
					);
				})}
			</div>
		);
	}
}

export default ProductCardGrid;
