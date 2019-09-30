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
import EmbedSvg from '../core/common/embedSVG';
import ImageUtils from 'Utils/imageUtils';
import {
	getBookingFlowUrl,
	getCurrentBookingStage,
	skipDateSelection,
} from 'Utils/bookingFlowUtils';
import Analytics from 'Utils/analytics';
import Logo from 'Containers/common/logo';
import { BOOKING_FLOW_TYPE } from 'Constants/constants';

class ProductMainSelect extends ProductMainSelectBase {
	static propTypes = {
		cookies: PropTypes.instanceOf(Cookies).isRequired,
	};

	svg = require('Static/svg/booking-page.svg');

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
		return ImageUtils.getImgixImageUrlFixed(imageUrl, 1200, 400);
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
				<div className='booking-page-header'>
					<img
						className='product-image-top-banner'
						role='presentation'
						src={this.getProductImage()}
					/>
					<div className='booking-slot'>
						<div className='booking-slot-left'>
							<Logo clickUrl='/' />
							<div
								className='product-name-wrapper'
								onClick={this.onGoBackClicked}
							>
								<EmbedSvg
									className='go-back'
									path={this.svg}
									symbolID='long-right-arrow'
								/>
								<h1 className='product-name'>{name}</h1>
							</div>
						</div>
					</div>
				</div>
				<div className='product-page-wrapper product-select-wrapper'>
					<div className='product-page-pane-wrapper'>
						<div className='product-page-center'>
							<div className='before-date-wrapper'>
								<div className='product-booking-header'>
									<span>PICK A DATE</span>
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
