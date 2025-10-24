import React, { useState } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import { usePerformanceMonitoring } from 'hooks/usePerformanceMonitoring';
import PropTypes from 'prop-types';

import SeatmapTour from 'Components/desktop/seatmapTour';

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
			hasSeatmapIframeLoadedOnce={hasSeatmapIframeLoadedOnce}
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
			seatMap: PropTypes.object,
		};

		onDateChange = (date: any) => {
			// @ts-expect-error TS(2339): Property 'onDateChange' does not exist on type 'Re... Remove this comment to see the full error message
			const { onDateChange, product } = this.props;
			const { id } = product;
			onDateChange({ id, date });
		};

		onTimeChange = ({ id, time, defaultSelection }: any) => {
			// @ts-expect-error TS(2339): Property 'onTimeChange' does not exist on type 'Re... Remove this comment to see the full error message
			const { onTimeChange } = this.props;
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
			// @ts-expect-error TS(2339): Property 'onSeatMapChange' does not exist on type ... Remove this comment to see the full error message
			const { onSeatMapChange, product } = this.props;
			const { id } = product;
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
				booking={(this.props as any).booking}
				pricing={(this.props as any).pricing}
				product={(this.props as any).product}
				location={(this.props as any).location}
				currentCity={(this.props as any).currentCity}
				onDateChange={this.onDateChange}
				onTimeChange={this.onTimeChange}
				onSlotChange={this.onSlotChange}
				onSeatMapChange={this.onSeatMapChange}
				seatSVG={(this.props as any).seatSVG}
				onStageChange={this.onTourStageChange}
				availableSeatsMap={(this.props as any).seatMap}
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
				host={(this.props as any).host}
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
