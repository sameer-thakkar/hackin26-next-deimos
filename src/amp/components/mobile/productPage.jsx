import React from 'react';
import PropTypes from 'prop-types';
import ProductMainContent from './productMainContent';
import { connectProductPage, serverFunctions } from '../common/productPage';
import asMobileServerPage from './asMobileServerPage';

class ProductPageElements extends React.PureComponent {
	static propTypes = {
		citiesMap: PropTypes.object.isRequired,
		currentCity: PropTypes.object,
		currentCityCode: PropTypes.string,
		product: PropTypes.object.isRequired,
		pricing: PropTypes.object,
		topReviews: PropTypes.object,
		id: PropTypes.string.isRequired,
		location: PropTypes.object,
		user: PropTypes.object,
		similarProductIds: PropTypes.object,
		onMountDispatch: PropTypes.func.isRequired,
		onUrlChange: PropTypes.func.isRequired,
		onStageChange: PropTypes.func.isRequired,
	};
	render() {
		return (
			<div>
				<ProductMainContent
					location={this.props.location}
					product={this.props.product}
					pricing={this.props.pricing}
					topReviews={this.props.topReviews}
					currentCity={this.props.currentCity}
					citiesMap={this.props.citiesMap}
					similarProductIds={this.props.similarProductIds}
				/>
			</div>
		);
	}
}

const asMobileProductPage = asMobileServerPage(serverFunctions);
const ProductPage = asMobileProductPage(
	connectProductPage(ProductPageElements),
);

export default ProductPage;
