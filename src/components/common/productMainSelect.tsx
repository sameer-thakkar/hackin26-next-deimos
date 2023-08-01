import React from 'react';

import { trackPageLoaded } from 'Utils/analytics';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import { triggerSelectPageEvents } from 'Utils/bookingUtils';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { PAGE_TYPE } from 'Constants/constants';

type Props = {
	id?: string;
	product?: any;
	pricing?: any;
	booking?: any;
	location?: any;
	currentCity?: any;
	onDateChange?: (...args: any[]) => any;
	onTimeChange?: (...args: any[]) => any;
	host?: string;
	seatSVG?: string;
	availableSeatsMap?: any;
	bookingFlowStage?: string;
	domainConfig?: any;
};

type State = any;

export default class ProductMainSelect extends React.Component<Props, State> {
	state = {
		pageLoadTracked: false,
	};

	componentDidMount() {
		// @ts-expect-error TS(2339): Property 'router' does not exist on type 'Readonly... Remove this comment to see the full error message
		const { id, product, onTimeChange, pricing, domainConfig, router } =
			this.props;
		const { listingPrice, livePricingSupported } = product;
		const { finalPrice, currencyCode } = listingPrice;
		const flowType = getAnalyticsFlowType(pricing, product);
		const mbName =
			domainConfig.name === 'Headout' ? null : domainConfig.name;
		const { tours } = pricing;
		const toursCount = tours?.length;

		const isLivePricingEnabled = checkIsLivePricingEnabled(
			PAGE_TYPE.BOOKING,
			livePricingSupported,
		);

		triggerSelectPageEvents({
			flowType,
			price: finalPrice,
			currencyCode,
			hasCurrencyParam: router.query?.currencyCode,
			toursCount,
			id,
			mbName,
			isLivePricingEnabled,
		});
		if (product) {
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			onTimeChange(null);
		}
		if (product && pricing) {
			if (!pricing || !product) return; // pageLoader condition.
			this.setState({ pageLoadTracked: true });
			if (!this.state.pageLoadTracked) {
				trackPageLoaded({
					[ANALYTICS_PROPERTIES.TGID]: Number(id),
					[ANALYTICS_PROPERTIES.FLOW_TYPE]:
						getAnalyticsFlowType(pricing),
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
			// @ts-expect-error TS(2339): Property 'onTourChange' does not exist on type 'Re... Remove this comment to see the full error message
			onTourChange,
			// @ts-expect-error TS(2339): Property 'onVariantChange' does not exist on type ... Remove this comment to see the full error message
			onVariantChange,
		} = this.props;
		if (selectedTourId && selectedVariantId) return;
		const { tourMap, availabilities, sortedInventoryDates } = pricing;
		// For page to function, need to set tourId if single tour product
		if (availabilities.length > 0) {
			const firstDate = sortedInventoryDates?.[0];
			const { tourId } =
				availabilities.filter(
					(inv: any) => inv?.startDate === firstDate,
				)?.[0] ?? {};
			const tour = tourMap?.[String(tourId)]?.[0];
			const variantId = tour?.variantId;
			onTourChange({ id, tourId, defaultSelection: true });
			onVariantChange({ id, variantId, defaultSelection: true });
		}
	};

	onDateChange = (date: any) => {
		const { onDateChange } = this.props;
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onDateChange(date);
	};
}
