import React from 'react';
import PropTypes from 'prop-types';
import VariantTimeSelection from './variantTimeSelection';
import ProductMainVariantBase from '../common/productMainVariant';
import TimeSlotSelection from './timeSlotSelection';
import { requestFullScreen } from 'Utils/addressBarCollapseUtils';

class ProductMainVariant extends ProductMainVariantBase {
	static propTypes = {
		id: PropTypes.string.isRequired,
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
		children: PropTypes.node,
	};

	componentDidMount() {
		requestFullScreen();
	}

	isSingleVariant = () => this.props.pricing.get('tours').size === 1;

	render() {
		const {
			id,
			seatSVG,
			pricing,
			booking,
			onStageChange,
			availableSeatsMap,
			children,
		} = this.props;
		const { selectedDate, selectedTime } = booking;
		const { seatingChartUpload } = pricing;
		return (
			<div className='product-page-wrapper product-booking-wrapper'>
				<div className='after-date-wrapper'>
					{this.isSingleVariant() ? (
						<TimeSlotSelection onStageChange={onStageChange} />
					) : (
						<VariantTimeSelection
							id={id}
							booking={booking}
							seatSVG={seatingChartUpload ? seatSVG : null}
							pricing={pricing}
							date={selectedDate}
							filteredTime={selectedTime}
							onTimeChange={this.onTimeChange}
							onStageChange={onStageChange}
							onSlotChange={this.onSlotChange}
							availableSeatsMap={availableSeatsMap}
						/>
					)}
				</div>
				{children}
			</div>
		);
	}
}

export default ProductMainVariant;
