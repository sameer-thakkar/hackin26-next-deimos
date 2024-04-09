/* eslint-disable @next/next/no-img-element */
import React from 'react';

import Conditional from 'Components/common/conditional';

import { strings } from 'Constants/strings';

import LH2 from '../localizedTags/localizedHeading2';
import LH4 from '../localizedTags/localizedHeading4';
import TicketSection from '../ticketSection/ticketSection';

import { StyleWrapper } from './style';

const DisneyVoucherDetails = ({ bookingPurchaseDate, ticket }: any) => (
	<StyleWrapper>
		<LH2 testId='qaid-disclaimer-heading'>
			{strings.VOUCHER.DISCLAIMER_HEADING}
		</LH2>
		<p
			className='disclaimer-paragraph'
			data-testid='qaid-disclaimer-paragraph'
		>
			{strings.VOUCHER.DISCLAIMER_PARAGRAPH}
		</p>

		<Conditional if={bookingPurchaseDate}>
			<LH4 testId='qaid-purchase-date-heading'>
				{strings.VOUCHER.PURCHASE_DATE}
			</LH4>
			<p className='date' data-testid='qaid-purchase-date'>
				{bookingPurchaseDate}
			</p>
		</Conditional>
		<div className='ticket-container' data-testid='qaid-ticket-container'>
			<TicketSection
				ticketType={ticket}
				multipleTickets={false}
				isDummy={false}
				isDisneyVoucher={true}
			/>
		</div>
	</StyleWrapper>
);

export default DisneyVoucherDetails;
