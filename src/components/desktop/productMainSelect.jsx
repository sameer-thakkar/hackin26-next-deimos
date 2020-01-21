import React from 'react';
import { browserHistory } from 'react-router';
import { Cookies, withCookies } from 'react-cookie';
import PropTypes from 'prop-types';
import ProductMainSelectBase from '../common/productMainSelect';
import DatePickerBig from './datePickerBig';
import BookingCardBooking from '../common/bookingCardBooking';
import SupportCard from './supportCard';
import HeadoutPitch from '../common/headoutPitch';
import ProductUtils from 'Utils/productUtils';
import ImageUtils from 'Utils/imageUtils';
import {
	getBookingFlowUrl,
	getCurrentBookingStage,
	skipDateSelection,
} from 'Utils/bookingFlowUtils';
import Analytics from 'Utils/analytics';
import CheckoutHeader from 'Containers/desktop/checkoutHeader';
import { BOOKING_FLOW_TYPE } from 'Constants/constants';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';

class ProductMainSelect extends ProductMainSelectBase {
	static propTypes = {
		cookies: PropTypes.instanceOf(Cookies).isRequired,
	};

	svg = require('../../../static/svg/booking-page.svg');

	componentDidMount() {
		super.componentDidMount();
		this.sendAnalyticsEvent();
	}

	onGoBackClicked = () => {
		browserHistory.goBack();
	};

	goToNextStage = date => {
		const {
			product: { id },
			location,
		} = this.props;
		const currentStage = getCurrentBookingStage(location);
		const nextUrl = getBookingFlowUrl({
			productId: id,
			stage: skipDateSelection(currentStage),
			date,
		});
		browserHistory.push(nextUrl);
	};

	getProductImage() {
		const { product } = this.props;
		const imageUrl = ProductUtils.getPrimaryImageUrl(product);
		return ImageUtils.getImgixImageUrlFixed(imageUrl, 400, 300, 30);
	}

	sendAnalyticsEvent = () => {
		const {
			booking: { id },
		} = this.props;
		// Analytics Mobile Events # Calendar Viewed: SVG FLOW
		Analytics.trackEvent({
			eventName: 'Calendar Viewed',
			tourGroupId: id,
			calendarType: 'flow',
			flowType: BOOKING_FLOW_TYPE.SVG,
		});
	};

	render() {
		const { booking, product, currentCity, host } = this.props;
		const { selectedDate, selectedTime } = booking;
		const { name, averageRating } = product;
		const address = ProductUtils.getAddressAsString(product);
		return (
			<div className='product-booking-wrapper'>
				<CheckoutHeader />
				<div className='product-page-wrapper product-select-wrapper'>
					<div className='product-page-pane-wrapper'>
						<div className='product-page-center'>
							<div className='before-date-wrapper'>
								<div className='product-booking-header'>
									<LSpan>{strings.BBC_CTA_PICK_DATE}</LSpan>
								</div>
								<DatePickerBig
									onDateChange={this.onDateChange}
									goToNextStage={this.goToNextStage}
								/>
							</div>
						</div>
						<div className='product-page-right'>
							<BookingCardBooking
								name={name}
								address={address}
								avgRating={averageRating}
								selectedDate={selectedDate}
								selectedTime={selectedTime}
							/>
							<SupportCard currentCity={currentCity} />
							<HeadoutPitch host={host} />
						</div>
					</div>
				</div>
			</div>
		);
	}
}

export default withCookies(ProductMainSelect);
