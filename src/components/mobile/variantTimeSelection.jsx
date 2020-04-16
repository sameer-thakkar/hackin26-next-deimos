import React from 'react';
import PropTypes from 'prop-types';
import { withCookies } from 'react-cookie';
import PricingUtils from 'Utils/pricingUtils';
import SeatingChart from 'Components/common/seatingChart';
import VariantSlotsList from './variantSlotsList';
import VariantTimeSelectionBase from 'Components/common/variantTimeSelection';
import TimeSelector from './timeSelector';
import BookingUtils from 'Utils/bookingUtils';
import Analytics from 'Utils/analytics';
import { BOOKING_FLOW_TYPE } from 'Constants/constants';

class VariantTimeSelection extends VariantTimeSelectionBase {
	static propTypes = {
		id: PropTypes.string.isRequired,
		seatSVG: PropTypes.string,
		pricing: PropTypes.object.isRequired,
		date: PropTypes.string.isRequired,
		filteredTime: PropTypes.string,
		onTimeChange: PropTypes.func.isRequired,
		onSlotChange: PropTypes.func.isRequired,
		onStageChange: PropTypes.func.isRequired,
		availableSeatsMap: PropTypes.object,
	};

	componentDidMount() {
		this.sendAnalyticsEvent();
	}

	onVariantHover = (tourId, time) => {
		if (this.state.highlightedTourId !== Number(tourId)) {
			this.setState({
				highlightedTourId: Number(tourId),
				seatmapData: this.getCorrespondingSeatMapData(tourId, time),
			});
		}
	};

	onTimeSlotChange = time => {
		this.props.onTimeChange(time);
	};

	sendAnalyticsEvent = () => {
		const { id, booking, pricing } = this.props;
		const { selectedDate, selectedTourId } = booking;
		const { inventoryMapByDateTime } = pricing;
		if (selectedDate) {
			const allTimeSlots = inventoryMapByDateTime
				.get(selectedDate)
				.keySeq()
				.toArray();
			// Analytics Mobile Events # TimeSlots Viewed : SVG Flow
			Analytics.trackEvent({
				eventName: 'TimeSlots Viewed',
				tourGroupID: id,
				date: selectedDate,
				variantID: selectedTourId,
				timeSlots: allTimeSlots,
				flowType: BOOKING_FLOW_TYPE.SVG,
			});
		}
	};

	render() {
		const {
			id,
			pricing,
			date,
			seatSVG,
			onSlotChange,
			onStageChange,
			filteredTime,
		} = this.props;
		const { highlightedTourId, clickedTourId, seatmapData } = this.state;
		const { tours } = pricing;
		const scheduleInfoList = BookingUtils.getScheduleInfoList(
			pricing,
			date,
		);
		const uniqueScheduleInfos = scheduleInfoList.reduce((list, cur) => {
			if (list.indexOf(cur) === -1) {
				list.push(cur);
			}
			return list;
		}, []);
		const showScheduleInfo = uniqueScheduleInfos.length === 1;
		const allTimeSlots = PricingUtils.getDistinctTimes(
			pricing.get('inventoryList'),
			{ date },
		);

		const variantSlotsListProps = {
			pricing,
			date,
			highlightedTourId,
			clickedTourId,
			onSlotChange,
			filteredTime,
			showScheduleInfo: !showScheduleInfo,
			onVariantHover: this.onVariantHover,
			seatSelection: !!seatSVG,
		};

		const tourIds = tours.map(tour => tour.get('id')).toArray();

		return (
			<div
				className={`variant-time-selection-wrapper  time-list${
					seatSVG ? ' seat-list' : ''
				}`}
			>
				<div className='seat-time-selector-wrapper'>
					<TimeSelector
						onTimeSlotChange={this.onTimeSlotChange}
						timeSlots={allTimeSlots}
						filteredTime={filteredTime}
					/>
					{seatSVG ? (
						<SeatingChart
							svg={seatSVG}
							className='seat-svg'
							tourIds={tourIds}
							selectedTourId={highlightedTourId}
							seatmapData={seatmapData}
							onSvgClick={this.onSvgClick}
							onSvgHover={this.onSvgHover}
						/>
					) : null}
				</div>
				<div className='times-wrapper'>
					<VariantSlotsList
						id={id}
						onStageChange={onStageChange}
						{...variantSlotsListProps}
					/>
				</div>
			</div>
		);
	}
}

export default withCookies(VariantTimeSelection);
