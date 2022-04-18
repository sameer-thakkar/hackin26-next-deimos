import React from 'react';
import PropTypes from 'prop-types';
import { trackPageView } from 'Utils/analytics';
import { PAGE_TYPE } from 'Constants/constants';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';

export default class ProductMainSelect extends React.Component {
	static propTypes = {
		id: PropTypes.string,
		product: PropTypes.object,
		pricing: PropTypes.object,
		booking: PropTypes.object,
		location: PropTypes.object,
		currentCity: PropTypes.object,
		onDateChange: PropTypes.func,
		onTimeChange: PropTypes.func,
		host: PropTypes.string,
		seatSVG: PropTypes.string,
		availableSeatsMap: PropTypes.object,
		bookingFlowStage: PropTypes.string,
	};

	componentDidMount() {
		const { product, onTimeChange, pricing } = this.props;
		const flowType = getAnalyticsFlowType(pricing);
		trackPageView({
			pageType: PAGE_TYPE.SELECT,
			'Flow Type': flowType,
		});
		if (product) {
			onTimeChange(null);
		}
	}

	setDefaultTour = () => {
		const {
			id,
			pricing,
			booking: { selectedTourId, selectedVariantId },
			onTourChange,
			onVariantChange,
		} = this.props;
		if (selectedTourId && selectedVariantId) return;
		const { tourMap, availabilities, sortedInventoryDates } = pricing;
		// For page to function, need to set tourId if single tour product
		if (availabilities.length > 0) {
			const firstDate = sortedInventoryDates?.[0];
			const { tourId } = availabilities.filter(
				inv => inv?.startDate === firstDate,
			)?.[0];
			const tour = tourMap?.[String(tourId)]?.[0];
			const variantId = tour?.variantId;
			onTourChange({ id, tourId });
			onVariantChange({ id, variantId });
		}
	};

	onDateChange = date => {
		const { onDateChange } = this.props;
		onDateChange(date);
	};
}
