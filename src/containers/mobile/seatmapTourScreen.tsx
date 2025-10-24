import React, { useState } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import { usePerformanceMonitoring } from 'hooks/usePerformanceMonitoring';
import PropTypes from 'prop-types';

import SeatmapTour from 'Components/mobile/seatmapTour';

import { bookingFlowPush } from 'Utils/bookingFlowUtils';
import { mapDispatchToProps, mapStateToProps } from 'Utils/mappedProps';

import { BOOKING_FLOW_STAGE } from 'Constants/constants';

const SeatMapTourScreenWrapper = (props: any) => {
	const [hasSeatmapIframeLoadedOnce, setHasSeatmapIframeLoadedOnce] =
		useState(false);

	const setSeatmapIframeLoaded = () => setHasSeatmapIframeLoadedOnce(true);

	usePerformanceMonitoring({
		task: 'longtask',
		startObserving: hasSeatmapIframeLoadedOnce,
		triggeredBy: 'seatmap-select-page',
	});

	return (
		<SeatmapTour
			{...props}
			setSeatmapIframeLoaded={setSeatmapIframeLoaded}
		/>
	);
};

function propsGetterWrapper(WrappedComponent: any) {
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

		onDateChange = (date: any) => {
			const {
				// @ts-expect-error TS(2339): Property 'onDateChange' does not exist on type 'Re... Remove this comment to see the full error message
				onDateChange,
				// @ts-expect-error TS(2339): Property 'product' does not exist on type 'Readonl... Remove this comment to see the full error message
				product: { id },
			} = this.props;
			onDateChange({ id, date });
		};

		onTimeChange = ({ time, defaultSelection }: any) => {
			const {
				// @ts-expect-error TS(2339): Property 'onTimeChange' does not exist on type 'Re... Remove this comment to see the full error message
				onTimeChange,
				// @ts-expect-error TS(2339): Property 'product' does not exist on type 'Readonl... Remove this comment to see the full error message
				product: { id },
			} = this.props;
			onTimeChange({ id, time, defaultSelection });
		};

		onSlotChange = ({ time, tourId }: any) => {
			const {
				// @ts-expect-error TS(2339): Property 'onSlotChange' does not exist on type 'Re... Remove this comment to see the full error message
				onSlotChange,
				// @ts-expect-error TS(2339): Property 'product' does not exist on type 'Readonl... Remove this comment to see the full error message
				product: { id },
				// @ts-expect-error TS(2339): Property 'pricing' does not exist on type 'Readonl... Remove this comment to see the full error message
				pricing,
			} = this.props;
			onSlotChange({ id, pricing, time, tourId });
		};

		onSeatMapChange = ({ seatMapInfo }: any) => {
			const {
				// @ts-expect-error TS(2339): Property 'onSeatMapChange' does not exist on type ... Remove this comment to see the full error message
				onSeatMapChange,
				// @ts-expect-error TS(2339): Property 'product' does not exist on type 'Readonl... Remove this comment to see the full error message
				product: { id },
			} = this.props;
			onSeatMapChange({ id, seatMapInfo });
		};

		onTourStageChange = () => {
			const {
				// @ts-expect-error TS(2339): Property 'product' does not exist on type 'Readonl... Remove this comment to see the full error message
				product: { id },
				// @ts-expect-error TS(2339): Property 'booking' does not exist on type 'Readonl... Remove this comment to see the full error message
				booking: { selectedDate, selectedTime },
				// @ts-expect-error TS(2339): Property 'params' does not exist on type 'Readonly... Remove this comment to see the full error message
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
				booking={(this.props as any).booking}
				pricing={(this.props as any).pricing}
				product={(this.props as any).product}
				currentCity={(this.props as any).currentCity}
				onTimeChange={this.onTimeChange}
				onDateChange={this.onDateChange}
				onSlotChange={this.onSlotChange}
				onSeatMapChange={this.onSeatMapChange}
				seatSVG={(this.props as any).seatSVG}
				onStageChange={this.onTourStageChange}
				location={(this.props as any).location}
				onFetchSelectedSeatsValidationDetails={
					(this.props as any).onFetchSelectedSeatsValidationDetails
				}
				selectedSeatsValidationDetails={
					(this.props as any).selectedSeatsValidationDetails
				}
				onDeleteSeatFromSelectedSeatsValidationDetails={
					(this.props as any)
						.onDeleteSeatFromSelectedSeatsValidationDetails
				}
				bookingFlowMountTime={(this.props as any).bookingFlowMountTime}
				setPaymentError={(this.props as any).setPaymentError}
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

const SeatmapTourScreen = propsGetterWrapper(SeatMapTourScreenWrapper);

export default SeatmapTourScreen;
