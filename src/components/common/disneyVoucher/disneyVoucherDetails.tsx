/* eslint-disable @next/next/no-img-element */
import React from 'react';

import Conditional from 'Components/common/conditional';

import { strings } from 'Constants/strings';

import { StyleWrapper } from './style';

const DisneyVoucherDetails = ({
    bookingPurchaseDate,
    ticket
}: any) => (
	<StyleWrapper>
		<h2>{strings.VOUCHER.DISCLAIMER_HEADING}</h2>
		<p className='disclaimer-paragraph'>
			{strings.VOUCHER.DISCLAIMER_PARAGRAPH}
		</p>

		<Conditional if={bookingPurchaseDate}>
			<h4>{strings.VOUCHER.PURCHASE_DATE}</h4>
			<p className='date'>{bookingPurchaseDate}</p>
		</Conditional>
		<div className='image-container'>
			<div className='qr-container'>
				<img width='100%' height='100%' src={ticket.url} alt='qrCode' />
				<div className='qr-ticket-type'>{ticket.id}</div>

				<Conditional if={ticket.name}>
					<div className='ticket-name'>{ticket.name}</div>
				</Conditional>
			</div>
		</div>
	</StyleWrapper>
);

export default DisneyVoucherDetails;
