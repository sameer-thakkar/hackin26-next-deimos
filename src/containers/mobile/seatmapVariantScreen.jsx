import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import { BOOKING_FLOW_STAGE } from 'Constants/constants';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';
import SeatmapVariant from 'Components/mobile/seatmapVariant';
import { bookingFlowPush } from 'Utils/bookingFlowUtils';

function propsGetterWrapper(WrappedComponent) {
	class PropsGetterComponent extends React.Component {
		static propTypes = {
			id: PropTypes.string.isRequired,
			params: PropTypes.object.isRequired,
			pricing: PropTypes.object.isRequired,
			booking: PropTypes.object.isRequired,
			product: PropTypes.object.isRequired,
			location: PropTypes.object.isRequired,
			onDateChange: PropTypes.func.isRequired,
			onTimeChange: PropTypes.func.isRequired,
			onSlotChange: PropTypes.func.isRequired,
			onSeatMapChange: PropTypes.func.isRequired,
			onFetchSelectedSeatsValidationDetails: PropTypes.func.isRequired,
			onDeleteSeatFromSelectedSeatsValidationDetails:
				PropTypes.func.isRequired,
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

		onTimeChange = ({ time }) => {
			const {
				onTimeChange,
				product: { id },
			} = this.props;
			onTimeChange({ id, time });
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

		onVariantStageChange = () => {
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
				onStageChange={this.onVariantStageChange}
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

const SeatmapVariantScreen = propsGetterWrapper(SeatmapVariant);

export default SeatmapVariantScreen;
