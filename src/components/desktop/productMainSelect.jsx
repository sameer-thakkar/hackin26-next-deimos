import React from 'react';
import Router from 'next/router';
import withCookies from 'HOC/withCookies';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import ProductMainSelectBase from '../common/productMainSelect';
import DatePickerBig from './datePickerBig';
import BookingCardBooking from '../common/bookingCardBooking';
import SupportCard from './supportCard';
import HeadoutPitch from '../common/headoutPitch';
import {
	getAddressAsString,
	getBookPageInstructions,
} from 'Utils/productUtils';
import {
	bookingFlowPush,
	getCurrentBookingStage,
	skipDateSelection,
} from 'Utils/bookingFlowUtils';
import { trackEvent } from 'Utils/analytics';
import BookingFlowHeader from 'Containers/desktop/bookingFlowHeader';
import BookPageBanner from 'Components/common/bookPageBanner';
import { BOOKING_FLOW_TYPE } from 'Constants/constants';
import LSpan from '../common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';
import PageLoader from 'Components/common/pageLoader';

const ProductBookingWrapper = styled.div`
	.instructions-banner {
		margin-top: 1.2rem;
		margin-bottom: 4rem;

		.markdown-container {
			width: 70rem;
		}
	}
`;

class ProductMainSelect extends ProductMainSelectBase {
	static propTypes = {
		cookies: PropTypes.object,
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
			booking: { selectedTourId, selectedVariantId },
		} = this.props;
		const { query, pathname, asPath } = router;
		const location = getLocationObjectFromRouter(query, pathname, asPath);
		const currentStage = getCurrentBookingStage(location);
		const stage = skipDateSelection(currentStage);
		bookingFlowPush({
			id,
			stage,
			date,
			tourId: selectedTourId,
			variantId: selectedVariantId,
		});
	};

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
		const {
			booking,
			product,
			currentCity,
			pricing,
			isPriceFetchInProgress,
			isSvg,
		} = this.props;
		if (isPriceFetchInProgress) return <PageLoader />;

		if (booking && product && pricing) {
			const { selectedDate, selectedTime } = booking;
			const { name, averageRating } = product;
			const address = getAddressAsString(product);
			const bookPageInstructions = getBookPageInstructions(product);
			const hasBookPageInstructions = !!bookPageInstructions;

			return (
				<ProductBookingWrapper className='product-booking-wrapper'>
					<BookingFlowHeader />
					<div className='product-page-wrapper product-select-wrapper'>
						<div className='product-page-pane-wrapper'>
							<div className='product-page-center'>
								{hasBookPageInstructions && !isSvg && (
									<BookPageBanner
										markdown={bookPageInstructions}
									/>
								)}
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
								<HeadoutPitch />
							</div>
						</div>
					</div>
				</ProductBookingWrapper>
			);
		}
		return null;
	}
}

export default withCookies(ProductMainSelect);
