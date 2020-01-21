import React from 'react';
import { withRouter } from 'react-router';
import ProductCardPageBase, {
	connectProductCardPage,
	serverFunctions,
} from '../common/productCardPage';
import asMobileServerPage from './asMobileServerPage';
import ProductCardComponent from './productCardComponent';

class ProductCardPageElements extends ProductCardPageBase {
	render() {
		return (
			<div>
				<ProductCardComponent
					clickTarget='_blank'
					id={this.props.id}
					showCityName={false}
					location={this.props.location}
					product={this.props.product}
					currentCity={this.props.currentCity}
					citiesMap={this.props.citiesMap}
				/>
			</div>
		);
	}
}

const asMobileProductCardPage = asMobileServerPage(serverFunctions);
const ProductCardPage = asMobileProductCardPage(
	withRouter(connectProductCardPage(ProductCardPageElements)),
);

export default ProductCardPage;
