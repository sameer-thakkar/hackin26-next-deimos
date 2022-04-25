import React from 'react';

/* Utils */
import { trackEvent } from 'Utils/analytics';
import { bookingFlowPush } from 'Utils/bookingFlowUtils';

/* Components */
import ProductMainBookingBase from 'Components/common/productMainSelect';
import Calendar from 'Containers/common/calendar';

/* Constants */
import { BOOKING_FLOW_STAGE, BOOKING_FLOW_TYPE } from 'Constants/constants';

class ProductMainSelect extends ProductMainBookingBase {
	state = {
		pageLoadTracked: false,
	};

	componentDidMount() {
		super.componentDidMount();
		this.sendAnalyticsEvent();
	}

	sendAnalyticsEvent = () => {
		const { id } = this.props;
		trackEvent({
			eventName: 'Calendar Viewed',
			'Tour Group ID': id,
			'Calendar Type': 'flow',
			'Flow Type': BOOKING_FLOW_TYPE.SVG,
		});
	};

	goToNextStage = date => {
		const {
			product: { id },
			params: { lang },
			booking: { selectedTourId, selectedVariantId },
		} = this.props;
		const stage = BOOKING_FLOW_STAGE.SVG_VARIANT;
		bookingFlowPush({
			id,
			lang,
			stage,
			date,
			tourId: selectedTourId,
			variantId: selectedVariantId,
		});
	};

	render() {
		const { id } = this.props;
		return (
			<div className='product-page-wrapper product-booking-wrapper'>
				<Calendar
					id={id}
					isSvg
					onClose={() => {}} // empty function, as the calendar takes the complete viewport
					useGetTicketsClicked
					isGetTicketsClicked
				/>
			</div>
		);
	}
}

export default ProductMainSelect;
