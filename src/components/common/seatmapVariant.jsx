import React from 'react';
import PropTypes from 'prop-types';
import ProductUtils from 'Utils/productUtils';
import Analytics from 'Utils/analytics';
import ImageUtils from 'Utils/imageUtils';

export default class SeatmapVariant extends React.Component {
	static propTypes = {
		product: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		currentCity: PropTypes.object.isRequired,
		onDateChange: PropTypes.func.isRequired,
		onTimeChange: PropTypes.func.isRequired,
		onSlotChange: PropTypes.func.isRequired,
		onSeatMapChange: PropTypes.func.isRequired,
		seatSVG: PropTypes.string,
		onStageChange: PropTypes.func.isRequired,
		availableSeatsMap: PropTypes.object,
	};

	componentDidMount() {
		this.sendPageView();
	}

	onDateChange = date => {
		const {
			onDateChange,
			onTimeChange,
			product: { id },
		} = this.props;
		onDateChange(date);
		onTimeChange({ id, time: null });
	};

	onSlotChange = slot => {
		this.props.onSlotChange(slot);
	};

	onSeatMapChange = seatMapInfo => {
		this.props.onSeatMapChange(seatMapInfo);
		this.onStageChange();
	};

	onStageChange = () => {
		this.props.onStageChange();
	};

	getCurrentSelectedVariantId() {
		return this.props.booking.get('selectedTourId');
	}

	getProductImage() {
		const { product } = this.props;
		const imageUrl = ProductUtils.getPrimaryImageUrl(product);
		return ImageUtils.getImgixImageUrlFixed(imageUrl, 400, 300, 30);
	}

	componentName = 'product-select-page';

	sendPageView() {
		const { id, name } = this.props.product;
		Analytics.sendPageView({
			pageType: Analytics.PageTypes.VARIANT_SCREEN,
			properties: {
				productId: id,
				productName: name,
			},
		});
	}
}
