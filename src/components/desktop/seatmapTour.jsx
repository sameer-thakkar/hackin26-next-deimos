import React from 'react';
import PropTypes from 'prop-types';
import Router from 'next/router';
import { connect } from 'react-redux';
import withCookies from 'HOC/withCookies';
import { fromJS } from 'immutable';
import SeatmapTourBase from '../common/seatmapTour';
import SeatmapTimeSelection from './seatmapTimeSelection';
import { notify } from '../common/notify';
import DatePickerSmall from '../common/datePickerSmall';
import { format, localDateToJsDate } from 'Utils/dateUtils';
import FilterTime from './filterTime';
import Logo from 'Containers/common/logo';
import { bookingFlowPush } from 'Utils/bookingFlowUtils';
import { BOOKING_FLOW_STAGE } from 'Constants/constants';
import { LongRightArrowSvg, PencilEditSvg } from 'Assets/svg/bookingPage';
import { setBookingVariantId } from 'Actions/booking';
import { strings } from 'Constants/strings';

class SeatmapTour extends SeatmapTourBase {
	static propTypes = {
		cookies: PropTypes.object.isRequired,
	};

	onGoBackClicked = () => {
		Router.back();
	};

	removedSeatWithId = id => {
		notify.show(strings.VPSM_SEAT_REMOVED, 'success', 2000);
		const { currentSelectedSeats } = this.state || {};
		if (
			this.seatmapIframe &&
			this.seatmapIframe.contentWindow &&
			currentSelectedSeats
		) {
			this.seatmapIframe.contentWindow.removeSeat(id);
		}
	};

	submittingSeatsUsingColumn = () => {
		const { currentSelectedSeats } = this.state || {};
		if (
			this.seatmapIframe &&
			this.seatmapIframe.contentWindow &&
			currentSelectedSeats &&
			currentSelectedSeats.length > 0
		) {
			this.props.onSeatMapChange({
				seatMapInfo: fromJS(currentSelectedSeats),
			});
		}
	};

	goToDateSelectionStage = () => {
		const {
			product: { id },
		} = this.props;
		const stage = BOOKING_FLOW_STAGE.SEATMAP_SELECT;
		bookingFlowPush({ id, stage });
	};

	render() {
		const {
			product,
			pricing,
			onTimeChange,
			seatSVG,
			booking,
			availableSeatsMap,
			onFetchSelectedSeatsValidationDetails,
			selectedSeatsValidationDetails,
			onDeleteSeatFromSelectedSeatsValidationDetails,
		} = this.props;
		const { name } = product;
		const { selectedDate, selectedTime } = booking;
		return (
			<div className='product-booking-wrapper'>
				<div className='booking-page-header'>
					<img
						alt='banner'
						className='product-image-top-banner'
						role='presentation'
						src={this.getProductImage()}
					/>
					<div className='booking-slot'>
						<div className='booking-slot-left'>
							<Logo forceFullyWhitewash clickUrl='/' />
							<div
								className='product-name-wrapper'
								onClick={this.onGoBackClicked}
							>
								<LongRightArrowSvg className='go-back' />
								<h1 className='product-name'>{name}</h1>
							</div>
							<div
								className='selected-date-wrapper'
								onClick={this.goToDateSelectionStage}
							>
								<span className='selected-date'>
									{format(
										localDateToJsDate(selectedDate),
										'dddd, mmmm d',
									)}
								</span>
								<PencilEditSvg className='booking-slot-date-edit' />
							</div>
						</div>
						<div className='booking-slot-right'>
							<div className='booking-slot-date'>
								<DatePickerSmall
									className='half'
									selectedDate={selectedDate}
									pricing={pricing}
									onDateChange={this.onDateChange}
								/>
							</div>
							<div className='booking-slot-time'>
								<FilterTime
									pricing={pricing}
									date={selectedDate}
									onTimeChange={onTimeChange}
									filteredTime={selectedTime}
									autoSelect={true}
								/>
							</div>
						</div>
					</div>
				</div>
				<div className='seatmap-all-elements-wrapper'>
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
						onDeleteSeatFromSelectedSeatsValidationDetails={
							onDeleteSeatFromSelectedSeatsValidationDetails
						}
						onFetchSelectedSeatsValidationDetails={
							onFetchSelectedSeatsValidationDetails
						}
						selectedSeatsValidationDetails={
							selectedSeatsValidationDetails
						}
					/>
				</div>
			</div>
		);
	}
}

const mapDispatchToProps = {
	onVariantChange: setBookingVariantId,
};

export default connect(null, mapDispatchToProps)(withCookies(SeatmapTour));
