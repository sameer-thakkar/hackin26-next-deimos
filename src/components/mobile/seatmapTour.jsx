import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import SeatmapTimeSelection from './seatmapTimeSelection';
import SeatmapTourBase from '../common/seatmapTour';
import { setBookingVariantId } from 'Actions/booking';
import { getDomainConfig } from 'Utils/stateUtils';

class SeatmapTour extends SeatmapTourBase {
	static propTypes = {
		product: PropTypes.object,
		pricing: PropTypes.object,
		booking: PropTypes.object,
		currentCity: PropTypes.object,
		onDateChange: PropTypes.func,
		onTimeChange: PropTypes.func,
		onSlotChange: PropTypes.func,
		seatSVG: PropTypes.string,
		onStageChange: PropTypes.func,
		availableSeatsMap: PropTypes.object,
		bookingFlowStage: PropTypes.string,
	};

	render() {
		const {
			booking,
			seatSVG,
			pricing,
			product,
			onTimeChange,
			availableSeatsMap,
			onFetchSelectedSeatsValidationDetails,
			selectedSeatsValidationDetails,
			onDeleteSeatFromSelectedSeatsValidationDetails,
		} = this.props;
		const { selectedDate, selectedTime } = booking;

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
						onStageChange={this.onStageChange}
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
					/>
				</div>
			</div>
		);
	}
}

const mapStateToProps = state => {
	const { name } = getDomainConfig(state);
	return { mbName: name };
};

const mapDispatchToProps = {
	onVariantChange: setBookingVariantId,
};

export default connect(mapStateToProps, mapDispatchToProps)(SeatmapTour);
