import React from 'react';
import PropTypes from 'prop-types';
import Router from 'next/router';
import withCookies from 'HOC/withCookies';
import { fromJS } from 'immutable';
import SeatmapVariantBase from '../common/seatmapVariant';
import SeatmapTimeSelection from './seatmapTimeSelection';
import { notify } from '../common/notify';
import DatePickerSmall from '../common/datePickerSmall';
import DateUtils from 'Utils/dateUtils';
import EmbedSvg from '../common/embedSVG';
import FilterTime from './filterTime';
import Logo from 'Containers/common/logo';
import { bookingFlowPush } from 'Utils/bookingFlowUtils';
import { BOOKING_FLOW_STAGE } from 'Constants/constants';
import BookingSvg from 'Static/svg/booking-page.svg';

class SeatmapVariant extends SeatmapVariantBase {
	static propTypes = {
		cookies: PropTypes.object.isRequired,
	};

	onGoBackClicked = () => {
		Router.back();
	};

	removedSeatWithId = id => {
		notify.show('Seat Removed', 'success', 2000);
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
							<Logo clickUrl='/' />
							<div
								className='product-name-wrapper'
								onClick={this.onGoBackClicked}
							>
								<EmbedSvg
									className='go-back'
									path={BookingSvg}
									symbolID='long-right-arrow'
								/>
								<h1 className='product-name'>{name}</h1>
							</div>
							<div
								className='selected-date-wrapper'
								onClick={this.goToDateSelectionStage}
							>
								<span className='selected-date'>
									{DateUtils.format(
										DateUtils.localDateToJsDate(
											selectedDate,
										),
										'dddd, mmmm d',
									)}
								</span>
								<EmbedSvg
									className='booking-slot-date-edit'
									path={BookingSvg}
									symbolID='pencil-edit'
								/>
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

export default withCookies(SeatmapVariant);
