import React from 'react';
import PropTypes from 'prop-types';
import VariantTimeSelection from './variantTimeSelection';
import ProductMainVariantBase from '../common/productMainVariant';
import TimeSlotSelection from './timeSlotSelection';
import { requestFullScreen } from 'Utils/addressBarCollapseUtils';
import {
	getExperiencePolicyInfo,
	getOperationalHours,
} from 'Utils/bookingFlowUtils';
import { formatTime } from 'Utils/dateUtils';
import SelectionAndCheckoutFaqs from 'Components/common/selectionAndCheckoutFaqs';
import { DESCRIPTORS } from 'Constants/constants';
import { strings } from 'Constants/strings';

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
			product,
			booking,
			onStageChange,
			availableSeatsMap,
			children,
		} = this.props;
		const { cancellation } = product;
		const isInstantlyConfirmable =
			product.getIn(['descriptors', 0, 'code']) ===
			DESCRIPTORS.INSTANT_CONFIRMATION;
		const { selectedDate, selectedTime } = booking;
		const { seatingChartUpload } = pricing;
		const {
			isStrictBookingPolicy,
			amendableUntil,
		} = getExperiencePolicyInfo(pricing, booking, product);
		const operationalHours = getOperationalHours(pricing, booking);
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
				<SelectionAndCheckoutFaqs
					id={id}
					selectionPageData={{
						cancellationPolicy: cancellation,
						operationalHours: operationalHours
							? strings.formatString(
									strings.FROM_TO_TIME,
									formatTime(operationalHours.startTime),
									formatTime(operationalHours.endTime),
							  )
							: null,
						isInstantlyConfirmable,
						isStrictBookingPolicy,
						amendableUntil,
					}}
				/>
			</div>
		);
	}
}

export default ProductMainVariant;
