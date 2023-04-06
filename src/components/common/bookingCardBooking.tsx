import React from 'react';

import { LocationSvg } from 'Assets/svg/product';

import { format, localDateToJsDate } from 'Utils/dateUtils';

import { strings } from 'Constants/strings';

import LSpan from './localizedTags/localizedSpan';
import BestPriceGuaranteed from './bestPriceGuaranteed';
import Rating from './rating';

type Props = {
    name?: string;
    address?: string;
    cta?: string;
    avgRating?: number;
    selectedDate?: string;
    selectedTime?: string;
    totalSeats?: number;
};

const BookingCardBooking = ({ name, address, cta, avgRating, selectedDate, selectedTime, }: Props) => {
	const emptyDetail = '---';
	const date = selectedDate
		? format(localDateToJsDate(selectedDate), 'dd mmm yyyy')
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
						<LocationSvg />
						<span>{address}</span>
					</div>
				</div>
				<div className='booking-card-selection'>
					<div className='selection-header'>
						<LSpan>
							{strings.CARD_BOOKING_TITLE.BOOKING_DETAILS}
						</LSpan>
					</div>
					<div className='selection-detail'>
						<div className='selection-detail-left'>
							<LSpan>{strings.CARD_BOOKING_TITLE.DATE}</LSpan>
						</div>
						<div className='selection-detail-right'>
							<span>{date ?? emptyDetail}</span>
						</div>
					</div>
					<div className='selection-detail'>
						<div className='selection-detail-left'>
							<LSpan>{strings.CARD_BOOKING_TITLE.TIME}</LSpan>
						</div>
						<div className='selection-detail-right'>
							<span>{selectedTime ?? emptyDetail}</span>
						</div>
					</div>
					<div className='selection-detail'>
						<div className='selection-detail-left'>
							<LSpan>{strings.CARD_BOOKING_TITLE.SEATS}</LSpan>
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

export default BookingCardBooking;
