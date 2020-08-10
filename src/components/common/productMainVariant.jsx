import React from 'react';
import PropTypes from 'prop-types';
import { getPrimaryImageUrl } from 'Utils/productUtils';
import { filterInventoriesByDate } from 'Utils/pricingUtils';
import { getImgixImageUrlFixed } from 'Utils/imageUtils';
import { trackPageView } from 'Utils/analytics';
import { PAGE_TYPE } from 'Constants/constants';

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
		trackPageView({
			pageType: PAGE_TYPE.VARIANT,
		});
		this.tryAutoSelect();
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
		const imageUrl = getPrimaryImageUrl(product);
		return getImgixImageUrlFixed(imageUrl, 400, 300, 30);
	}

	tryAutoSelect = () => {
		const { pricing, booking } = this.props;
		const { selectedDate } = booking;

		const { tours, inventoryList } = pricing;
		const inventoriesForDate = filterInventoriesByDate(
			inventoryList,
			selectedDate,
		);
		if (tours.size > 1 || inventoriesForDate.size > 1) {
			return;
		}
		const { tourId, startTime: time } = inventoriesForDate.first();
		this.onSlotChange({ time, tourId }, true);
	};
}
