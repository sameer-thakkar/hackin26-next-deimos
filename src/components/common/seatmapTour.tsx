import React from 'react';

import { trackPageView } from 'Utils/analytics';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import { getImgixImageUrlFixed } from 'Utils/imageUtils';
import { getPrimaryImageUrl } from 'Utils/productUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { PAGE_TYPE } from 'Constants/constants';

type Props = {
	product: any;
	pricing: any;
	booking: any;
	currentCity: any;
	onDateChange: (...args: any[]) => any;
	onTimeChange: (...args: any[]) => any;
	onSlotChange: (...args: any[]) => any;
	onVariantChange: (...args: any[]) => any;
	onSeatMapChange: (...args: any[]) => any;
	seatSVG?: string;
	onStageChange?: (...args: any[]) => any;
	availableSeatsMap?: any;
};

type State = any;

export default class SeatmapTour extends React.Component<Props, State> {
	state = {
		isPageViewTracked: false,
	};

	componentDidUpdate() {
		const { isPageViewTracked } = this.state;

		const {
			pricing,
			// @ts-expect-error TS(2339): Property 'mbName' does not exist on type 'Readonly... Remove this comment to see the full error message
			mbName,
			product: { id },
		} = this.props;
		// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
		const analyticsFlowType = getAnalyticsFlowType(pricing);
		if (!isPageViewTracked) {
			trackPageView({
				pageType: PAGE_TYPE.SEATS,
				[ANALYTICS_PROPERTIES.TGID]: id,
				[ANALYTICS_PROPERTIES.FLOW_TYPE]: analyticsFlowType,
				[ANALYTICS_PROPERTIES.MB_NAME]:
					mbName === 'Headout' ? null : mbName,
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
