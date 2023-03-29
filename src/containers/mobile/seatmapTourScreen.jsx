import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import PropTypes from 'prop-types';

import SeatmapTour from 'Components/mobile/seatmapTour';

import { bookingFlowPush } from 'Utils/bookingFlowUtils';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';

import { BOOKING_FLOW_STAGE } from 'Constants/constants';

function propsGetterWrapper(WrappedComponent) {
	class PropsGetterComponent extends React.Component {
		static propTypes = {
			id: PropTypes.string,
			params: PropTypes.object,
			pricing: PropTypes.object,
			booking: PropTypes.object,
			product: PropTypes.object,
			location: PropTypes.object,
			onDateChange: PropTypes.func,
			onTimeChange: PropTypes.func,
			onSlotChange: PropTypes.func,
			onSeatMapChange: PropTypes.func,
			onFetchSelectedSeatsValidationDetails: PropTypes.func,
			onDeleteSeatFromSelectedSeatsValidationDetails: PropTypes.func,
			selectedSeatsValidationDetails: PropTypes.object,
			currentCity: PropTypes.object,
			seatSVG: PropTypes.string,
		};

		onDateChange = date => {
			const {
				onDateChange,
				product: { id },
			} = this.props;
			onDateChange({ id, date });
		};

		onTimeChange = ({ time, defaultSelection }) => {
			const {
				onTimeChange,
				product: { id },
			} = this.props;
			onTimeChange({ id, time, defaultSelection });
		};

		onSlotChange = ({ time, tourId }) => {
			const {
				onSlotChange,
				product: { id },
				pricing,
			} = this.props;
			onSlotChange({ id, pricing, time, tourId });
		};

		onSeatMapChange = ({ seatMapInfo }) => {
			const {
				onSeatMapChange,
				product: { id },
			} = this.props;
			onSeatMapChange({ id, seatMapInfo });
		};

		onTourStageChange = () => {
			const {
				product: { id },
				booking: { selectedDate, selectedTime },
				params: { lang },
			} = this.props;
			const stage = BOOKING_FLOW_STAGE.SEATMAP_CHECKOUT;
			bookingFlowPush({
				id,
				lang,
				stage,
				date: selectedDate,
				time: selectedTime,
			});
		};

		getWrappedComponent = () => (
			<WrappedComponent
				booking={this.props.booking}
				pricing={this.props.pricing}
				product={this.props.product}
				currentCity={this.props.currentCity}
				onTimeChange={this.onTimeChange}
				onDateChange={this.onDateChange}
				onSlotChange={this.onSlotChange}
				onSeatMapChange={this.onSeatMapChange}
				seatSVG={this.props.seatSVG}
				onStageChange={this.onTourStageChange}
				location={this.props.location}
				onFetchSelectedSeatsValidationDetails={
					this.props.onFetchSelectedSeatsValidationDetails
				}
				selectedSeatsValidationDetails={
					this.props.selectedSeatsValidationDetails
				}
				onDeleteSeatFromSelectedSeatsValidationDetails={
					this.props.onDeleteSeatFromSelectedSeatsValidationDetails
				}
				bookingFlowMountTime={this.props.bookingFlowMountTime}
			/>
		);
		render() {
			return this.getWrappedComponent();
		}
	}
	return withRouter(
		connect(mapStateToProps, mapDispatchToProps)(PropsGetterComponent),
	);
}

const SeatmapTourScreen = propsGetterWrapper(SeatmapTour);

export default SeatmapTourScreen;
