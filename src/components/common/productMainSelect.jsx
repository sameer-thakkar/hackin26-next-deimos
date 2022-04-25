import React from 'react';
import PropTypes from 'prop-types';
import { trackPageLoaded } from 'Utils/analytics';
import { PAGE_TYPE } from 'Constants/constants';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { triggerSelectPageEvents } from 'Utils/bookingUtils';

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
		domainConfig: PropTypes.object,
	};

	state = {
		pageLoadTracked: false,
	};

	componentDidMount() {
		const {
			id,
			product,
			onTimeChange,
			pricing,
			domainConfig,
			router,
		} = this.props;
		const { listingPrice } = product;
		const { finalPrice, currencyCode } = listingPrice;
		const flowType = getAnalyticsFlowType(pricing);
		const mbName =
			domainConfig.name === 'Headout' ? null : domainConfig.name;
		const { tours } = pricing;
		const toursCount = tours?.length;
		triggerSelectPageEvents({
			flowType,
			price: finalPrice,
			currencyCode,
			hasCurrencyParam: router.query?.currencyCode,
			toursCount,
			id,
			mbName,
		});
		if (product) {
			onTimeChange(null);
		}
		if (product && pricing) {
			if (!pricing || !product) return; // pageLoader condition.
			this.setState({ pageLoadTracked: true });
			if (!this.state.pageLoadTracked) {
				trackPageLoaded({
					[ANALYTICS_PROPERTIES.TGID]: Number(id),
					[ANALYTICS_PROPERTIES.FLOW_TYPE]: getAnalyticsFlowType(
						pricing,
					),
					[ANALYTICS_PROPERTIES.MB_NAME]:
						domainConfig.name === 'Headout'
							? null
							: domainConfig.name,
					pageType: PAGE_TYPE.SELECT,
				});
			}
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
			onTourChange({ id, tourId, defaultSelection: true });
			onVariantChange({ id, variantId, defaultSelection: true });
		}
	};

	onDateChange = date => {
		const { onDateChange } = this.props;
		onDateChange(date);
	};
}
