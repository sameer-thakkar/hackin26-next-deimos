import React from 'react';
import DatePickerBig from './datePickerBig';
import ProductMainBookingBase from 'Components/common/productMainSelect';
import { scrollTo } from 'Utils/scrollUtils';
import Analytics from 'Utils/analytics';
import { BOOKING_FLOW_STAGE, BOOKING_FLOW_TYPE } from 'Constants/constants';
import { getBookingFlowUrl } from 'Utils/bookingFlowUtils';
import { browserHistory } from 'react-router';

class ProductMainSelect extends ProductMainBookingBase {
	componentDidMount() {
		super.componentDidMount();
		this.sendAnalyticsEvent();
	}

	sendAnalyticsEvent = () => {
		const { id } = this.props;
		Analytics.trackEvent({
			eventName: 'Calendar Viewed',
			tourGroupId: id,
			calendarType: 'flow',
			flowType: BOOKING_FLOW_TYPE.SVG,
		});
	};

	goToNextStage = date => {
		const {
			product: { id },
			params,
		} = this.props;
		const langPrefix = params.lang ? `/${params.lang}` : '';
		const nextUrl = getBookingFlowUrl({
			productId: id,
			lang: langPrefix,
			stage: BOOKING_FLOW_STAGE.SVG_VARIANT,
			date,
		});
		browserHistory.push(nextUrl);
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
