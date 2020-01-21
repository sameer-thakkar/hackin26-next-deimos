import React from 'react';
import PropTypes from 'prop-types';
import VariantTimeSelection from './variantTimeSelection';
import ProductMainVariantBase from 'Components/common/productMainVariant';
import TimeSlotSelection from './timeSlotSelection';
import { requestFullScreen } from 'Utils/addressBarCollapseUtils';
import ProductUtils from 'Utils/productUtils';
import Analytics from 'Utils/analytics';
import { BOOKING_FLOW_TYPE } from 'Constants/constants';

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

	componentDidUpdate(prevProps) {
		const { booking } = this.props;
		const { selectedTime, selectedDate } = booking;
		if (
			selectedTime !== prevProps.booking.get('selectedTime') ||
			selectedDate !== prevProps.booking.get('selectedDate')
		) {
			this.sendAnalyticsEvent();
		}
	}

	isSingleVariant = () => this.props.pricing.get('tours').size === 1;

	sendAnalyticEvents() {
		const productProperties = ProductUtils.getProductPropertiesForAnalytics(
			this.props.product,
		);
		Analytics.sendPageView({
			pageType: Analytics.PageTypes.VARIANT_SCREEN,
			properties: productProperties,
		});
	}

	sendAnalyticsEvent = () => {
		const { id, booking, pricing } = this.props;
		const { selectedDate, selectedTime } = booking;
		if (selectedDate && selectedTime) {
			const structuredVariantList = ProductUtils.getStructuredVariantList(
				selectedDate,
				selectedTime,
				pricing,
			);
			// Analytics Mobile Events # Experience Selected: SVG FLOW
			Analytics.trackEvent({
				eventName: 'Experience Selected',
				tourGroupID: id,
				date: selectedDate,
				time: selectedTime,
				variantList: structuredVariantList,
				flowType: BOOKING_FLOW_TYPE.SVG,
			});
		}
	};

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
