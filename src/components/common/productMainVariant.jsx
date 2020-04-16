import React from 'react';
import PropTypes from 'prop-types';
import Analytics from 'Utils/analytics';
import ProductUtils from 'Utils/productUtils';
import PricingUtils from 'Utils/pricingUtils';
import ImageUtils from 'Utils/imageUtils';

export default class ProductMainVariant extends React.Component {
	static propTypes = {
		product: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		location: PropTypes.object,
		currentCity: PropTypes.object.isRequired,
		onDateChange: PropTypes.func.isRequired,
		onTimeChange: PropTypes.func,
		onSlotChange: PropTypes.func.isRequired,
		seatSVG: PropTypes.string,
		onStageChange: PropTypes.func.isRequired,
		availableSeatsMap: PropTypes.object,
	};

	componentDidMount() {
		this.tryAutoSelect();
		this.sendAnalyticEvents();
	}

	onDateChange = date => {
		const { onDateChange, onTimeChange } = this.props;
		onDateChange(date);
		onTimeChange(null);
	};

	onTimeChange = time => {
		this.props.onTimeChange(time);
	};

	onSlotChange = ({ time, tourId }, auto = false) => {
		const {
			onSlotChange,
			pricing,
			product: { id },
		} = this.props;
		onSlotChange({ id, pricing, time, tourId });
		this.onStageChange(tourId, auto);
	};

	onStageChange = (tourId, auto = false) => {
		this.props.onStageChange(tourId, auto);
	};

	getProductImage() {
		const { product } = this.props;
		const imageUrl = ProductUtils.getPrimaryImageUrl(product);
		return ImageUtils.getImgixImageUrlFixed(imageUrl, 400, 300, 30);
	}

	tryAutoSelect = () => {
		const { pricing, booking } = this.props;
		const { selectedDate } = booking;

		const { tours, inventoryList } = pricing;
		const inventoriesForDate = PricingUtils.filterInventoriesByDate(
			inventoryList,
			selectedDate,
		);
		if (tours.size > 1 || inventoriesForDate.size > 1) {
			return;
		}
		const { tourId, startTime: time } = inventoriesForDate.first();
		this.onSlotChange({ time, tourId }, true);
	};

	componentName = 'product-select-page';

	sendAnalyticEvents() {
		const productProperties = ProductUtils.getProductPropertiesForAnalytics(
			this.props.product,
		);
		Analytics.sendPageView({
			pageType: Analytics.PageTypes.VARIANT_SCREEN,
			properties: productProperties,
		});
	}
}
