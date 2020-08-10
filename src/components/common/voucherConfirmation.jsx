import React from 'react';
import PropTypes from 'prop-types';
import { List } from 'immutable';
import Link from 'next/link';
import {
	getSlotDescription as getSlotDescriptionfromBookingUtils,
	getTicketDescription as getTicketDescriptionfromBookingUtils,
	getPeopleDisplayDescription,
} from 'Utils/bookingUtils';
import { getBreakup, getPricePayable } from 'Utils/breakupUtils';
import { getFirstName } from 'Utils/stringUtils';
import { formatPriceValue } from 'Utils/gen';
import { getImgixImageUrl } from 'Utils/imageUtils';
import EmbedSvg from './embedSVG';
import LSpan from './localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import Conditional from './conditional';
import { getAddressAsString } from 'Utils/productUtils';
import { isSeatmap } from 'Utils/bookingFlowUtils';
import {
	getSlotDescription as getSlotDescriptionfromSeatmapUtils,
	getTicketDescription as getTicketDescriptionfromSeatmapUtils,
	getPeopleDescription,
} from 'Utils/seatmapUtils';

const VoucherConfirmation = ({
	product,
	pricing,
	booking,
	imageNumber,
	showViewBooking,
}) => {
	const productSvg = require('Static/svg/product.svg');
	const { name: productName, currency, imageUploads = new List() } = product;
	const { userFields, bookingId, bookingResponse } = booking;
	const {
		id: orderId,
		pricePayableClientCurrencyAmount,
		pricePayableClientCurrencyCode,
	} = bookingResponse;
	const isSeatmapProduct = isSeatmap(pricing);
	const imageIndex = imageUploads.size > 1 ? imageNumber : 0;
	const imageUrl = imageUploads.size
		? getImgixImageUrl(imageUploads.getIn([imageIndex, 'url']))
		: '';
	const nameIndex = userFields
		.get(0)
		.findIndex(field => field.get('name') === 'NAME');
	const name = userFields.getIn([0, nameIndex, 'value']);
	const userName = getFirstName(name);
	const slotDesc = isSeatmapProduct
		? getSlotDescriptionfromSeatmapUtils(booking, pricing)
		: getSlotDescriptionfromBookingUtils(booking, pricing, product);
	const ticketDesc = isSeatmapProduct
		? getTicketDescriptionfromSeatmapUtils(booking, pricing)
		: getTicketDescriptionfromBookingUtils(booking, pricing);
	const peopleDisplayDesc = isSeatmapProduct
		? getPeopleDescription(booking)
		: getPeopleDisplayDescription(booking);
	const address = getAddressAsString(product);
	const breakup = getBreakup(booking);
	const pricePayable =
		getPricePayable(breakup) || pricePayableClientCurrencyAmount;
	const { code } = getPricePayable(breakup)
		? currency
		: { code: pricePayableClientCurrencyCode };
	return (
		<div className='voucher-outer-wrapper'>
			<div className='voucher-wrapper'>
				<div className='product-image'>
					<img
						className='product-image-img'
						alt='product'
						src={imageUrl}
					/>
				</div>
				<div className='cut-left' />
				<div className='cut-right' />
				<div className='product-details'>
					<div className='order-id'>
						<LSpan className='light-text'>
							{strings.CNFCM_RESERVATION}&nbsp;
						</LSpan>
						<span className='bold-text'>{bookingId}</span>
					</div>
					<div className='product-name-price'>
						<div className='product-name'>{productName}</div>
						<div className='product-price'>
							<div className='price-currency'>{code}</div>
							<div className='price-value'>
								{formatPriceValue(pricePayable, currency)}
							</div>
						</div>
					</div>
					<div className='people-desc'>
						<div className='people-desc-svg'>
							<EmbedSvg path={productSvg} symbolID='pax' />
						</div>
						<div className='people-desc-text'>
							{`${userName}, ${peopleDisplayDesc}`}
						</div>
					</div>
					<Conditional if={address}>
						<div className='info-item'>
							<EmbedSvg path={productSvg} symbolID='location' />
							<span>{address}</span>
						</div>
					</Conditional>
					<Conditional if={slotDesc}>
						<div className='ticket-info'>
							<div className='ticket-info-svg'>
								<EmbedSvg
									path={productSvg}
									symbolID='calendar'
								/>
							</div>
							<div className='ticket-info-text'>{slotDesc}</div>
						</div>
					</Conditional>
					<Conditional if={ticketDesc}>
						{isSeatmapProduct ? (
							<div className='info-item'>
								<EmbedSvg path={productSvg} symbolID='ticket' />
								<span className='description'>
									{ticketDesc.split('\n').map((i, index) => (
										<div key={index}>{i}</div>
									))}
								</span>
							</div>
						) : (
							<div className='ticket-info'>
								<div className='ticket-info-svg'>
									<EmbedSvg
										path={productSvg}
										symbolID='schedule'
									/>
								</div>
								<div className='ticket-info-text'>
									{ticketDesc}
								</div>
							</div>
						)}
					</Conditional>
					<Conditional if={showViewBooking}>
						<div className='view-booking'>
							<Link
								href={`/profile/[profileTypePage]?nav=BOOKING&tab=UPCOMING&orderId=${orderId}`}
								as={`/profile/booking?nav=BOOKING&tab=UPCOMING&orderId=${orderId}`}
								prefetch={false}
							>
								<a>
									<LSpan>
										{strings.BPOC_VIEW_RESERVATION}
									</LSpan>
								</a>
							</Link>
						</div>
					</Conditional>
				</div>
			</div>
		</div>
	);
};

VoucherConfirmation.propTypes = {
	product: PropTypes.object.isRequired,
	pricing: PropTypes.object.isRequired,
	booking: PropTypes.object.isRequired,
	imageNumber: PropTypes.number,
	showViewBooking: PropTypes.bool,
};

export default VoucherConfirmation;
