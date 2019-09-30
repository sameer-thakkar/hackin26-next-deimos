import React from 'react';
import PropTypes from 'prop-types';
import ProductUtils from 'Utils/productUtils';
import Analytics from 'Utils/analytics';
import { updateUserAttributes } from 'Actions/user';

class ProductAnalytics extends React.PureComponent {
	static propTypes = {
		product: PropTypes.object.isRequired,
		currentCity: PropTypes.object.isRequired,
	};

	componentDidMount = () => this.sendAnalyticEvents();

	sendAnalyticEvents = () => {
		const {
			product,
			currentCity: { displayName: cityName },
		} = this.props;
		const { id } = product;
		const properties = ProductUtils.getProductPropertiesForAnalytics(
			product,
		);
		Analytics.trackProductPageView(properties);
		updateUserAttributes({
			lastCityViewed: cityName,
			lastProductViewed: id,
		});
	};

	render() {
		return null;
	}
}

export default ProductAnalytics;
