import React from 'react';
import { connect } from 'react-redux';

import PaymentFailureModal from 'Components/common/paymentFailureModal';

import { trackEvent } from 'Utils/analytics';
import { getDomainConfig } from 'Utils/stateUtils';

import { setBookingVariantId } from 'Actions/booking';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

import SeatmapTourBase from '../common/seatmapTour';

import SeatmapTimeSelection from './seatmapTimeSelection';

class SeatmapTour extends SeatmapTourBase {
	componentDidMount() {
		// @ts-expect-error TS(2339): Property 'bookingFlowMountTime' does not exist on ... Remove this comment to see the full error message
		const { bookingFlowMountTime } = this.props;
		trackEvent({
			eventName: ANALYTICS_EVENTS.SEATMAP.PAGE_LOADED,
			[ANALYTICS_PROPERTIES.LOAD_TIME]: Date.now() - bookingFlowMountTime,
		});
	}

	render() {
		const {
			booking,
			seatSVG,
			pricing,
			product,
			onTimeChange,
			availableSeatsMap,
			// @ts-expect-error TS(2339): Property 'onFetchSelectedSeatsValidationDetails' d... Remove this comment to see the full error message
			onFetchSelectedSeatsValidationDetails,
			// @ts-expect-error TS(2339): Property 'selectedSeatsValidationDetails' does not... Remove this comment to see the full error message
			selectedSeatsValidationDetails,
			// @ts-expect-error TS(2339): Property 'onDeleteSeatFromSelectedSeatsValidationD... Remove this comment to see the full error message
			onDeleteSeatFromSelectedSeatsValidationDetails,
			mbName,
			setPaymentError,
		} = this.props;
		const { selectedDate, selectedTime } = booking;
		// @ts-expect-error TS(2339): Property 'seatmapLoadStartedTimestamp' does not ex... Remove this comment to see the full error message
		const { seatmapLoadStartedTimestamp } = this.state;

		return (
			<div className='product-page-wrapper product-booking-wrapper'>
				<div className='seatmap-all-elements-wrapper'>
					<SeatmapTimeSelection
						seatSVG={seatSVG}
						pricing={pricing}
						product={product}
						booking={booking}
						date={selectedDate}
						filteredTime={selectedTime}
						onTimeChange={onTimeChange}
						onSlotChange={this.onSlotChange}
						onVariantChange={this.onVariantChange}
						onSeatMapChange={this.onSeatMapChange}
						availableSeatsMap={availableSeatsMap}
						onDeleteSeatFromSelectedSeatsValidationDetails={
							onDeleteSeatFromSelectedSeatsValidationDetails
						}
						onFetchSelectedSeatsValidationDetails={
							onFetchSelectedSeatsValidationDetails
						}
						selectedSeatsValidationDetails={
							selectedSeatsValidationDetails
						}
						seatmapLoadStartedTimestamp={
							seatmapLoadStartedTimestamp
						}
						mbName={mbName}
					/>
					<PaymentFailureModal
						booking={booking}
						setPaymentError={setPaymentError}
						bookingStatus={this.getBookingStatus()}
						isMobile
					/>
				</div>
			</div>
		);
	}
}

const mapStateToProps = (state: any) => {
	const { name } = getDomainConfig(state);
	return { mbName: name };
};

const mapDispatchToProps = {
	onVariantChange: setBookingVariantId,
};

export default connect(mapStateToProps, mapDispatchToProps)(SeatmapTour);
