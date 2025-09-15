import React from 'react';
import { connect } from 'react-redux';
import Router, { withRouter } from 'next/router';
import PropTypes from 'prop-types';

import withCookies from 'HOC/withCookies';

import BookingFlowHeader from 'Containers/desktop/bookingFlowHeader';

import Conditional from 'Components/common/conditional';
import PaymentFailureModal from 'Components/common/paymentFailureModal';
import {
	SeatmapSelectPageContainer,
	TourPageWrapper,
} from 'Components/desktop/seatmapTour/styles';

import { trackEvent } from 'Utils/analytics';
import { getDomainConfig, getSeatMapExperimentBucket } from 'Utils/stateUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';

import { setBookingVariantId } from 'Actions/booking';
import { clearValidationSeatSelection } from 'Actions/seatSelectionValidation';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { VFS_ENABLED_TOUR_IDS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import { notify } from '../../common/notify';
import SeatmapTourBase from '../../common/seatmapTour';
import SeatmapTimeSelection from '../seatmapTimeSelection';

import { VfsBanner } from './banner';

class SeatmapTour extends SeatmapTourBase {
	static propTypes = {
		cookies: PropTypes.object,
	};

	componentDidMount() {
		if (window && window?.localStorage?.getItem('@UrgencyBanner'))
			this.setState({ hasPromotionBanner: true });
		// @ts-expect-error TS(2339): Property 'bookingFlowMountTime' does not exist on ... Remove this comment to see the full error message
		const { bookingFlowMountTime } = this.props;
		trackEvent({
			eventName: ANALYTICS_EVENTS.SEATMAP.PAGE_LOADED,
			[ANALYTICS_PROPERTIES.LOAD_TIME]: Date.now() - bookingFlowMountTime,
		});
	}

	onGoBackClicked = () => {
		Router.back();
	};

	removedSeatWithId = (id: any) => {
		notify.show({
			text: strings.VPSM_SEAT_REMOVED,
			type: 'success',
			timeout: 2000,
		});
		// @ts-expect-error TS(2339): Property 'currentSelectedSeats' does not exist on ... Remove this comment to see the full error message
		const { currentSelectedSeats } = this.state || {};
		if (
			(this as any).seatmapIframe &&
			(this as any).seatmapIframe.contentWindow &&
			currentSelectedSeats
		) {
			(this as any).seatmapIframe.contentWindow.removeSeat(id);
		}
	};

	submittingSeatsUsingColumn = () => {
		// @ts-expect-error TS(2339): Property 'currentSelectedSeats' does not exist on ... Remove this comment to see the full error message
		const { currentSelectedSeats } = this.state || {};
		if (
			(this as any).seatmapIframe &&
			(this as any).seatmapIframe.contentWindow &&
			currentSelectedSeats &&
			currentSelectedSeats.length > 0
		) {
			this.props.onSeatMapChange({
				seatMapInfo: currentSelectedSeats,
			});
		}
	};

	getFeedClickUrl = () => {
		// @ts-expect-error TS(2339): Property 'host' does not exist on type 'Readonly<P... Remove this comment to see the full error message
		const { host } = this.props;

		if (host.startsWith('book.')) {
			return `https://${host.replace('book.', 'www.')}`;
		}
		return '/';
	};

	render() {
		const {
			product,
			pricing,
			onTimeChange,
			seatSVG,
			booking,
			availableSeatsMap,
			// @ts-expect-error TS(2339): Property 'onFetchSelectedSeatsValidationDetails' d... Remove this comment to see the full error message
			onFetchSelectedSeatsValidationDetails,
			// @ts-expect-error TS(2339): Property 'selectedSeatsValidationDetails' does not... Remove this comment to see the full error message
			selectedSeatsValidationDetails,
			// @ts-expect-error TS(2339): Property 'onDeleteSeatFromSelectedSeatsValidationD... Remove this comment to see the full error message
			onDeleteSeatFromSelectedSeatsValidationDetails,
			mbName,
			setPaymentError,
			onClearSeatSelectionValidation,
			location,
			setSeatmapIframeLoaded,
			// @ts-expect-error TS(2339): Property 'hasSeatmapIframeLoadedOnce' does not exi... Remove this comment to see the full error message
			hasSeatmapIframeLoadedOnce,
			// @ts-expect-error TS(2339): Property 'hasSeatmapIframeLoadedOnce' does not exi... Remove this comment to see the full error message
			hasVfs,
		} = this.props;
		const { selectedDate, selectedTime } = booking;
		// @ts-expect-error TS(2339): Property 'seatmapLoadStartedTimestamp' does not ex... Remove this comment to see the full error message
		const { seatmapLoadStartedTimestamp, hasPromotionBanner } = this.state;

		return (
			<SeatmapSelectPageContainer hasPromotionBanner={hasPromotionBanner}>
				<BookingFlowHeader isSeatmap />
				<TourPageWrapper $hasVfs={hasVfs}>
					<Conditional if={hasVfs}>
						<VfsBanner
							hasSeatmapIframeLoadedOnce={
								hasSeatmapIframeLoadedOnce
							}
						/>
					</Conditional>

					<SeatmapTimeSelection
						seatSVG={seatSVG}
						pricing={pricing}
						product={product}
						date={selectedDate}
						booking={booking}
						filteredTime={selectedTime}
						onTimeChange={onTimeChange}
						onSlotChange={this.onSlotChange}
						onVariantChange={this.onVariantChange}
						onSeatMapChange={this.onSeatMapChange}
						availableSeatsMap={availableSeatsMap}
						onClearSeatSelectionValidation={
							onClearSeatSelectionValidation
						}
						onDeleteSeatFromSelectedSeatsValidationDetails={
							onDeleteSeatFromSelectedSeatsValidationDetails
						}
						onFetchSelectedSeatsValidationDetails={
							onFetchSelectedSeatsValidationDetails
						}
						selectedSeatsValidationDetails={
							selectedSeatsValidationDetails
						}
						seatmapLoadStartedTimestamp={
							seatmapLoadStartedTimestamp
						}
						mbName={mbName}
						setSeatmapIframeLoaded={setSeatmapIframeLoaded}
						hasVfs={hasVfs}
					/>
					<PaymentFailureModal
						booking={booking}
						setPaymentError={setPaymentError}
						bookingStatus={this.getBookingStatus()}
						location={location}
					/>
				</TourPageWrapper>
			</SeatmapSelectPageContainer>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => ({
	mbName: getDomainConfig(state),
	location: getLocationObjectFromRouter(
		ownProps.router.query,
		ownProps.router.pathname,
		ownProps.router.asPath,
	),
	hasVfs:
		getSeatMapExperimentBucket(state) === 'TREATMENT' &&
		VFS_ENABLED_TOUR_IDS.includes(String(ownProps.router?.query?.id)),
});

const mapDispatchToProps = {
	onVariantChange: setBookingVariantId,
	onClearSeatSelectionValidation: clearValidationSeatSelection,
};

export default withRouter(
	connect(mapStateToProps, mapDispatchToProps)(withCookies(SeatmapTour)),
);
