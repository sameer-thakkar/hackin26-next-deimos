import React from 'react';
import PropTypes from 'prop-types';
import Rating from './rating';
import DateUtils from 'Utils/dateUtils';
import EmbedSVG from '../core/common/embedSVG';
import BestPriceGuaranteed from '../desktop/bestPriceGuaranteed';

const BookingCardBooking = ({
	name,
	address,
	cta,
	avgRating,
	selectedDate,
}) => {
	const productSvg = require('Static/svg/product.svg');
	const emptyDetail = '---';
	const date = selectedDate
		? DateUtils.format(
				DateUtils.localDateToJsDate(selectedDate),
				'dd mmm yyyy',
		  )
		: emptyDetail;
	return (
		<div className='booking-card booking-card-booking'>
			<div className='booking-card-pitch'>
				<BestPriceGuaranteed />
			</div>
			<div className='booking-card-main'>
				<div className='booking-card-product-info'>
					<h2 className='product-title'>{name}</h2>
					<div className='product-cta'>
						{avgRating ? <Rating value={avgRating} /> : null}
						<span className='cta'>{cta}</span>
					</div>
					<div className='info-item'>
						<EmbedSVG path={productSvg} symbolID='location' />
						<span>{address}</span>
					</div>
				</div>
				<div className='booking-card-selection'>
					<div className='selection-header'>
						<span>Booking Details</span>
					</div>
					<div className='selection-detail'>
						<div className='selection-detail-left'>
							<span>Date</span>
						</div>
						<div className='selection-detail-right'>
							<span>{date}</span>
						</div>
					</div>
					<div className='selection-detail'>
						<div className='selection-detail-left'>
							<span>Time</span>
						</div>
						<div className='selection-detail-right'>
							<span>{emptyDetail}</span>
						</div>
					</div>
					<div className='selection-detail'>
						<div className='selection-detail-left'>
							<span>Seats</span>
						</div>
						<div className='selection-detail-right'>
							<span>{emptyDetail}</span>
						</div>
					</div>
				</div>
			</div>
			<div className='booking-card-bottom'>
				<div className='bottom-cta'>
					<span>No extra taxes</span>
				</div>
			</div>
		</div>
	);
};

BookingCardBooking.propTypes = {
	name: PropTypes.string.isRequired,
	address: PropTypes.string.isRequired,
	cta: PropTypes.string,
	avgRating: PropTypes.number,
	selectedDate: PropTypes.string,
	selectedTime: PropTypes.string,
	totalSeats: PropTypes.number,
};

export default BookingCardBooking;
