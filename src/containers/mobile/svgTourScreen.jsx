import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import TourTimeSelection from 'Components/mobile/tourTimeSelection';
import TimeSlotSelection from 'Components/mobile/timeSlotSelection';
import { requestFullScreen } from 'Utils/addressBarCollapseUtils';
import { trackPageView } from 'Utils/analytics';
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	PAGE_TYPE,
} from 'Constants/constants';
import { filterInventoriesByDate } from 'Utils/pricingUtils';
import { bookingFlowPush, bookingFlowReplace } from 'Utils/bookingFlowUtils';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';

class SvgTourScreen extends React.Component {
	static propTypes = {
		id: PropTypes.string.isRequired,
		product: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		currentCity: PropTypes.object.isRequired,
		seatSVG: PropTypes.string,
		onStageChange: PropTypes.func.isRequired,
		availableSeatsMap: PropTypes.object,
		bookingFlowStage: PropTypes.string,
		children: PropTypes.node,
		location: PropTypes.object,
		onFetchPricing: PropTypes.func.isRequired,
		params: PropTypes.object.isRequired,
	};

	componentDidMount() {
		const { id, onFetchPricing } = this.props;
		onFetchPricing(id);
		trackPageView({
			pageType: PAGE_TYPE.TOURS,
		});
		requestFullScreen();
	}

	onDateChange = date => {
		const {
			product: { id },
			onDateChange,
		} = this.props;
		onDateChange({ id, date });
		this.onTimeChange(null);
	};

	onTimeChange = time => {
		const {
			product: { id },
			onTimeChange,
		} = this.props;
		onTimeChange({ id, time });
	};

	onSlotChange = ({ time, tourId, variantId }, auto = false) => {
		const {
			product: { id },
			onSlotChange,
			onVariantChange,
			pricing,
		} = this.props;
		onSlotChange({ id, pricing, time, tourId });
		onVariantChange({ id, variantId });
		this.onStageChange(tourId, variantId, auto);
	};

	onSeatMapChange = ({ seatMapInfo }) => {
		const {
			product: { id },
			onSeatMapChange,
		} = this.props;
		onSeatMapChange({ id, seatMapInfo });
	};

	onStageChange = (tourId, variantId, auto = false) => {
		const {
			product: { id },
			params: { lang },
			booking: { selectedDate, selectedTime },
		} = this.props;
		const stage = BOOKING_FLOW_STAGE.SVG_VARIANT;
		const subStage = BOOKING_FLOW_SUBSTAGE.PAX;
		const flowParams = {
			id,
			lang,
			stage,
			subStage,
			date: selectedDate,
			time: selectedTime,
			tourId,
			variantId,
		};
		if (auto) {
			bookingFlowReplace(flowParams);
		} else {
			bookingFlowPush(flowParams);
		}
	};

	tryAutoSelect = () => {
		const { pricing, booking } = this.props;
		const { selectedDate } = booking;

		const { tours, inventoryList } = pricing;
		const inventoriesForDate = filterInventoriesByDate(
			inventoryList,
			selectedDate,
		);
		if (tours.size > 1 || inventoriesForDate.size > 1) {
			return;
		}
		const { tourId, startTime: time } = inventoriesForDate.first();
		this.onSlotChange({ time, tourId }, true);
	};

	hasSingleTour = () => this.props.pricing.get('tours').size === 1;

	render() {
		const {
			id,
			seatSVG,
			pricing,
			booking,
			availableSeatsMap,
			children,
		} = this.props;
		const { selectedDate, selectedTime } = booking;
		const { seatingChartUpload } = pricing;
		return (
			<div className='product-page-wrapper product-booking-wrapper'>
				<div className='after-date-wrapper'>
					{this.hasSingleTour() ? (
						<TimeSlotSelection onStageChange={this.onStageChange} />
					) : (
						<TourTimeSelection
							id={id}
							booking={booking}
							seatSVG={seatingChartUpload ? seatSVG : null}
							pricing={pricing}
							date={selectedDate}
							filteredTime={selectedTime}
							onTimeChange={this.onTimeChange}
							onStageChange={this.onStageChange}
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

const SvgTourPage = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(SvgTourScreen),
);

export default SvgTourPage;
