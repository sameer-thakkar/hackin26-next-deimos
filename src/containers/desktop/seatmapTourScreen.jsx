import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import PropTypes from 'prop-types';

import SeatmapTour from 'Components/desktop/seatmapTour';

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
			seatMap: PropTypes.object,
		};

		onDateChange = date => {
			const { onDateChange, product } = this.props;
			const { id } = product;
			onDateChange({ id, date });
		};

		onTimeChange = ({ id, time, defaultSelection }) => {
			const { onTimeChange } = this.props;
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
			const { onSeatMapChange, product } = this.props;
			const { id } = product;
			onSeatMapChange({ id, seatMapInfo });
		};

		onTourStageChange = () => {
			const {
				product: { id },
				booking: { selectedDate, selectedTime },
				params: { lang },
			} = this.props;
			const stage = BOOKING_FLOW_STAGE.CHECKOUT;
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
				location={this.props.location}
				currentCity={this.props.currentCity}
				onDateChange={this.onDateChange}
				onTimeChange={this.onTimeChange}
				onSlotChange={this.onSlotChange}
				onSeatMapChange={this.onSeatMapChange}
				seatSVG={this.props.seatSVG}
				onStageChange={this.onTourStageChange}
				availableSeatsMap={this.props.seatMap}
				onFetchSelectedSeatsValidationDetails={
					this.props.onFetchSelectedSeatsValidationDetails
				}
				selectedSeatsValidationDetails={
					this.props.selectedSeatsValidationDetails
				}
				onDeleteSeatFromSelectedSeatsValidationDetails={
					this.props.onDeleteSeatFromSelectedSeatsValidationDetails
				}
				host={this.props.host}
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
