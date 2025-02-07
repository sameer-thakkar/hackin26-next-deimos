import React from 'react';

import { checkIsMicroband, trackPageView } from 'Utils/analytics';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import { isOnRequest } from 'Utils/bookingUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	BOOKING_FLOW_TYPE,
	BOOKING_STATUS,
	PAGE_TYPE,
} from 'Constants/constants';

type Props = {
	product: any;
	pricing: any;
	booking: any;
	currentCity: any;
	onDateChange: (...args: any[]) => any;
	onTimeChange: (...args: any[]) => any;
	onSlotChange: (...args: any[]) => any;
	onVariantChange: (...args: any[]) => any;
	onTourChange: (...args: any[]) => any;
	onSeatMapChange: (...args: any[]) => any;
	seatSVG?: string;
	onStageChange?: (...args: any[]) => any;
	availableSeatsMap?: any;
	mbName?: string;
	setPaymentError: (...args: any[]) => any;
	onClearSeatSelectionValidation: (...args: any[]) => any;
	supportedPaymentMethods: any;
	location: any;
	setSeatmapIframeLoaded?: () => void;
};

type State = any;

export default class SeatmapTour extends React.Component<Props, State> {
	state = {
		isPageViewTracked: false,
		hasPromotionBanner: false,
	};

	componentDidUpdate() {
		const { isPageViewTracked } = this.state;
		const { product, mbName } = this.props;
		const { id } = product;
		const analyticsFlowType = getAnalyticsFlowType(product);
		if (!isPageViewTracked) {
			trackPageView({
				pageType: PAGE_TYPE.SEATS,
				[ANALYTICS_PROPERTIES.TGID]: id,
				[ANALYTICS_PROPERTIES.FLOW_TYPE]: analyticsFlowType,
				[ANALYTICS_PROPERTIES.MB_NAME]: checkIsMicroband(mbName),
			});
			this.setState({
				isPageViewTracked: true,
			});
		}
	}

	onDateChange = (date: any) => {
		const {
			onDateChange,
			onTimeChange,
			product: { id },
		} = this.props;
		onDateChange(date);
		onTimeChange({ id, time: null });
	};

	onSlotChange = (slot: any) => {
		this.props.onSlotChange(slot);
	};

	onVariantChange = ({ id, variantId, defaultSelection }: any) => {
		this.props.onVariantChange({ id, variantId, defaultSelection });
	};

	onSeatMapChange = (seatMapInfo: any) => {
		this.props.onSeatMapChange(seatMapInfo);
		this.onStageChange();
	};

	onStageChange = () => {
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		this.props.onStageChange();
	};

	isBookingOnRequest = () => {
		const { pricing, booking } = this.props;

		return isOnRequest(pricing, booking);
	};

	getBookingStatus() {
		// @ts-expect-error TS(2339): Property 'flowType' does not exist on type 'Readon... Remove this comment to see the full error message
		const { flowType } = this.props;

		if (
			this.isBookingOnRequest() &&
			flowType !== BOOKING_FLOW_TYPE.SEATMAP
		) {
			return BOOKING_STATUS.ON_REQUEST;
		}

		return this.props.booking?.bookingResponse?.status;
	}
}
