import React from 'react';
import Router from 'next/router';
import withCookies from 'HOC/withCookies';
import PropTypes from 'prop-types';
import ProductMainSelectBase from '../common/productMainSelect';
import DatePickerBig from './datePickerBig';
import BookingCardBooking from '../common/bookingCardBooking';
import SupportCard from './supportCard';
import HeadoutPitch from '../common/headoutPitch';
import { getPrimaryImageUrl, getAddressAsString } from 'Utils/productUtils';
import { getImgixImageUrlFixed } from 'Utils/imageUtils';
import {
	bookingFlowPush,
	getCurrentBookingStage,
	skipDateSelection,
} from 'Utils/bookingFlowUtils';
import { trackEvent } from 'Utils/analytics';
import CheckoutHeader from 'Containers/desktop/headerBookingFlow';
import { BOOKING_FLOW_TYPE } from 'Constants/constants';
import LSpan from '../common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';

class ProductMainSelect extends ProductMainSelectBase {
	static propTypes = {
		cookies: PropTypes.object.isRequired,
	};

	svg = require('Static/svg/booking-page.svg');

	componentDidMount() {
		super.componentDidMount();
		this.sendAnalyticsEvent();
	}

	onGoBackClicked = () => {
		Router.back();
	};

	goToNextStage = date => {
		const {
			product: { id },
			router,
		} = this.props;
		const { query, pathname, asPath } = router;
		const location = getLocationObjectFromRouter(query, pathname, asPath);
		const currentStage = getCurrentBookingStage(location);
		const stage = skipDateSelection(currentStage);
		bookingFlowPush({
			id,
			stage,
			date,
		});
	};

	getProductImage() {
		const { product } = this.props;
		const imageUrl = getPrimaryImageUrl(product);
		return getImgixImageUrlFixed(imageUrl, 400, 300, 30);
	}

	sendAnalyticsEvent = () => {
		if (this.props.booking) {
			const {
				booking: { id },
			} = this.props;
			// Analytics Mobile Events # Calendar Viewed: SVG FLOW
			trackEvent({
				eventName: 'Calendar Viewed',
				'Tour Group ID': id,
				'Calendar Type': 'flow',
				'Flow Type': BOOKING_FLOW_TYPE.SVG,
			});
		}
	};

	render() {
		const { booking, product, currentCity, host, pricing } = this.props;
		if (booking && product && pricing) {
			const { selectedDate, selectedTime } = booking;
			const { name, averageRating } = product;
			const address = getAddressAsString(product);
			return (
				<div className='product-booking-wrapper'>
					<CheckoutHeader />
					<div className='product-page-wrapper product-select-wrapper'>
						<div className='product-page-pane-wrapper'>
							<div className='product-page-center'>
								<div className='before-date-wrapper'>
									<div className='product-booking-header'>
										<LSpan>
											{strings.BBC_CTA_PICK_DATE}
										</LSpan>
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
		return null;
	}
}

export default withCookies(ProductMainSelect);
