import React from 'react';
import DatePickerBig from './datePickerBig';
import ProductMainBookingBase from '../common/productMainSelect';
import { scrollTo } from 'Utils/scrollUtils';
import { trackEvent } from 'Utils/analytics';
import { BOOKING_FLOW_STAGE, BOOKING_FLOW_TYPE } from 'Constants/constants';
import { bookingFlowPush } from 'Utils/bookingFlowUtils';

class ProductMainSelect extends ProductMainBookingBase {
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
		const { id, product } = this.props;
		return (
			<div className='product-page-wrapper product-booking-wrapper'>
				<DatePickerBig
					id={id}
					product={product}
					onDateChange={date =>
						scrollTo(() => this.onDateChange(date))
					}
					goToNextStage={this.goToNextStage}
				/>
			</div>
		);
	}
}

export default ProductMainSelect;
