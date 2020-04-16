import React from 'react';
import PropTypes from 'prop-types';
import EnvUtils from 'Utils/envUtils';
import SeatmapTimeSelection from './seatmapTimeSelection';
import SeatmapVariantBase from 'Components/common/seatmapVariant';

if (!EnvUtils.isServer()) {
	require('Less/mobile/seatmap-time-selection.less');
}

class SeatmapVariant extends SeatmapVariantBase {
	static propTypes = {
		product: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		currentCity: PropTypes.object.isRequired,
		onDateChange: PropTypes.func.isRequired,
		onTimeChange: PropTypes.func.isRequired,
		onSlotChange: PropTypes.func.isRequired,
		seatSVG: PropTypes.string,
		onStageChange: PropTypes.func.isRequired,
		availableSeatsMap: PropTypes.object,
		bookingFlowStage: PropTypes.string,
	};

	isSingleVariant = () => this.props.pricing.get('tours').size === 1;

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

export default SeatmapVariant;
