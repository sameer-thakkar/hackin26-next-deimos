import React from 'react';
import PropTypes from 'prop-types';
import { getPrimaryImageUrl } from 'Utils/productUtils';
import { getImgixImageUrlFixed } from 'Utils/imageUtils';
import { trackPageView } from 'Utils/analytics';
import { PAGE_TYPE } from 'Constants/constants';

export default class SeatmapTour extends React.Component {
	static propTypes = {
		product: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		currentCity: PropTypes.object.isRequired,
		onDateChange: PropTypes.func.isRequired,
		onTimeChange: PropTypes.func.isRequired,
		onSlotChange: PropTypes.func.isRequired,
		onVariantChange: PropTypes.func.isRequired,
		onSeatMapChange: PropTypes.func.isRequired,
		seatSVG: PropTypes.string,
		onStageChange: PropTypes.func,
		availableSeatsMap: PropTypes.object,
	};

	componentDidMount() {
		trackPageView({
			pageType: PAGE_TYPE.TOURS,
		});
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

	onVariantChange = ({ id, variantId, defaultSelection }) => {
		this.props.onVariantChange({ id, variantId, defaultSelection });
	};

	onSeatMapChange = seatMapInfo => {
		this.props.onSeatMapChange(seatMapInfo);
		this.onStageChange();
	};

	onStageChange = () => {
		this.props.onStageChange();
	};

	getProductImage = () => {
		const { product } = this.props;
		const imageUrl = getPrimaryImageUrl(product);
		return getImgixImageUrlFixed({
			url: imageUrl,
			width: 400,
			height: 300,
			compression: 30,
		});
	};
}
