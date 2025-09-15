import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';

import PaymentFailureModal from 'Components/common/paymentFailureModal';

import { trackEvent } from 'Utils/analytics';
import { getDomainConfig, getSeatMapExperimentBucket } from 'Utils/stateUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';

import { setBookingTourId, setBookingVariantId } from 'Actions/booking';
import { clearValidationSeatSelection } from 'Actions/seatSelectionValidation';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { VFS_ENABLED_TOUR_IDS } from 'Constants/experiments';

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
			onClearSeatSelectionValidation,
			onTourChange,
			location,
			setSeatmapIframeLoaded,
			// @ts-expect-error TS(2339): Property 'hasVfs' does not exist on type 'Readonly<Props>'.
			hasVfs,
		} = this.props;
		const { selectedDate, selectedTime } = booking;
		// @ts-expect-error TS(2339): Property 'seatmapLoadStartedTimestamp' does not ex... Remove this comment to see the full error message
		const { seatmapLoadStartedTimestamp } = this.state;

		return (
			<>
				<SeatmapTimeSelection
					seatSVG={seatSVG}
					pricing={pricing}
					product={product}
					booking={booking}
					date={selectedDate}
					filteredTime={selectedTime}
					onTimeChange={onTimeChange}
					onTourChange={onTourChange}
					onSlotChange={this.onSlotChange}
					onVariantChange={this.onVariantChange}
					onSeatMapChange={this.onSeatMapChange}
					availableSeatsMap={availableSeatsMap}
					onClearSeatSelectionValidation={
						onClearSeatSelectionValidation
					}
					onDeleteSeatFromSelectedSeatsValidationDetails={
						onDeleteSeatFromSelectedSeatsValidationDetails
					}
					onFetchSelectedSeatsValidationDetails={
						onFetchSelectedSeatsValidationDetails
					}
					selectedSeatsValidationDetails={
						selectedSeatsValidationDetails
					}
					seatmapLoadStartedTimestamp={seatmapLoadStartedTimestamp}
					mbName={mbName}
					setSeatmapIframeLoaded={setSeatmapIframeLoaded}
					hasVfs={hasVfs}
				/>
				<PaymentFailureModal
					booking={booking}
					setPaymentError={setPaymentError}
					bookingStatus={this.getBookingStatus()}
					location={location}
					isMobile
				/>
			</>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => {
	const { name } = getDomainConfig(state);
	const location = getLocationObjectFromRouter(
		ownProps.router.query,
		ownProps.router.pathname,
		ownProps.router.asPath,
	);
	const hasVfs =
		getSeatMapExperimentBucket(state) === 'TREATMENT' &&
		VFS_ENABLED_TOUR_IDS.includes(String(ownProps.router?.query?.id));

	return { mbName: name, location, hasVfs };
};

const mapDispatchToProps = {
	onVariantChange: setBookingVariantId,
	onClearSeatSelectionValidation: clearValidationSeatSelection,
	onTourChange: setBookingTourId,
};

export default withRouter(
	connect(mapStateToProps, mapDispatchToProps)(SeatmapTour),
);
